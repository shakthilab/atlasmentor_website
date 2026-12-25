// Content health check for data/pages/*.json: `npm run audit:content`.
//
// Catches the problems that were found by hand in the December 2026 audit, so
// they are caught before they ship instead of months later:
//   - the same fee table copied onto several universities
//   - a page quoting different tuition figures in different places
//   - years in titles/descriptions that are out of date for the next intake
//   - duplicate or over-length titles and descriptions
//   - university titles the site can't parse ("Name, Country: ...")
//   - thin pages and fee tables showing "Contact for current fees"
// Exits 1 when a blocking problem is found (duplicate descriptions, unparsable
// university titles), so it can run in CI. Everything else is a warning.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const PAGES = path.join(ROOT, "data/pages");
const COUNTRIES = ["Georgia", "Russia", "Uzbekistan", "Kazakhstan", "Kyrgyzstan", "Moldova", "Vietnam"];
const UNIVERSITY_TITLE = new RegExp(`^(.*?),\\s*(${COUNTRIES.join("|")})(?:\\s*:.*)?$`);
const NON_UNIVERSITY = /^(index|contact-us|privacy-policy|terms-of-service|cookie-policy|dr-jitesh-kumar|mbbs-abroad|study-mbbs-in-.*)$/;

// Admissions run for the intake starting next autumn, so from October a
// title still saying this year is already stale for students searching now.
const now = new Date();
const intakeYear = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();

function text(html) {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function load() {
  const out = [];
  const walk = (dir, prefix) => {
    for (const f of fs.readdirSync(dir).sort()) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) walk(p, `${prefix}${f}/`);
      else if (f.endsWith(".json")) {
        const data = JSON.parse(fs.readFileSync(p, "utf8"));
        if (/noindex/i.test(data.robots || "")) continue;
        const slug = `${prefix}${f.replace(/\.json$/, "")}`;
        out.push({ slug, data, body: text(data.body || "") });
      }
    }
  };
  walk(PAGES, "");
  return out;
}

const pages = load();
const blocking = [];
const warnings = [];
const add = (list, slug, msg) => list.push({ slug, msg });

// 1. Titles and descriptions
const seenDesc = new Map();
const seenTitle = new Map();
const staleYear = [];
for (const { slug, data } of pages) {
  const t = data.title || "";
  const d = data.description || "";
  if (!t) add(blocking, slug, "missing title");
  if (!d) add(blocking, slug, "missing description");
  if (t.length > 65) add(warnings, slug, `title is ${t.length} characters (Google shows about 60)`);
  if (d.length > 165) add(warnings, slug, `description is ${d.length} characters (Google shows about 155-160)`);
  if (d && d.length < 70) add(warnings, slug, `description is only ${d.length} characters`);
  if (d) seenDesc.set(d, [...(seenDesc.get(d) || []), slug]);
  if (t) seenTitle.set(t, [...(seenTitle.get(t) || []), slug]);
  // Only recent years: older ones are founding dates ("est. 2001").
  const stale = [...new Set(`${t} ${d}`.match(/\b20[2-9]\d\b/g) || [])].filter((y) => Number(y) < intakeYear);
  if (stale.length) staleYear.push(slug);
  const isUniversityPage = !slug.includes("/") && !NON_UNIVERSITY.test(slug);
  if (isUniversityPage && !UNIVERSITY_TITLE.test(t.split(" – Atlas Mentor")[0])) {
    add(blocking, slug, `title "${t}" is not "University Name, Country: ..." (breadcrumbs, schema and sibling links rely on it)`);
  }
}
if (staleYear.length) {
  add(warnings, `${staleYear.length} pages`, `title or description names a year before the ${intakeYear} intake: update when fees are refreshed (${staleYear.slice(0, 5).join(", ")}${staleYear.length > 5 ? ", ..." : ""})`);
}
for (const [d, slugs] of seenDesc) if (slugs.length > 1) add(blocking, slugs.join(", "), `share one description: "${d.slice(0, 70)}..."`);
for (const [t, slugs] of seenTitle) if (slugs.length > 1) add(blocking, slugs.join(", "), `share one title: "${t}"`);

// 2. Fee tables: the "Tuition Fee <amount> <amount> ..." row of each page
const feeRows = new Map();
const AMOUNT = /(?:[$€₹]|USD|EUR|INR|Rs\.?)\s?\d[\d,.]*|\d[\d,.]*\s?(?:USD|EUR|\$|₽)/g;
for (const { slug, body } of pages) {
  const row = body.match(/Tuition Fees?\s+((?:(?:[$€₹]|USD|EUR|INR|Rs\.?)?\s?\d[\d,.]*\s?(?:USD|EUR|\$|₽|Lakhs)?\s*){3,})/);
  if (row) {
    const key = row[1].replace(/\s+/g, " ").trim();
    feeRows.set(key, [...(feeRows.get(key) || []), slug]);
  }
}
for (const [row, slugs] of feeRows) {
  if (slugs.length > 2) add(warnings, `${slugs.length} pages`, `identical fee table "${row.slice(0, 50)}": ${slugs.join(", ")}`);
}

// 3. Fee sanity on each page
for (const { slug, body } of pages) {
  if (/Rs\.?\s?\d{1,3}(,\d{3})+\s*Lakhs/i.test(body)) add(warnings, slug, 'garbled amount like "Rs 67,800 Lakhs"');
  if (/Contact for current fees/i.test(body)) add(warnings, slug, 'fee table shows "Contact for current fees"');
  const usd = new Set();
  for (const m of body.matchAll(/(?:tuition|annual fee|per year|a year|\/year)[^.]{0,80}/gi)) {
    for (const a of m[0].match(AMOUNT) || []) {
      if (!/\$|USD/.test(a)) continue;
      const n = Number(a.replace(/[^\d]/g, ""));
      if (!a.includes(",") && n >= 1800 && n <= 2035) continue; // a year ("1918 $3,850" table cells)
      if (n >= 1500 && n <= 15000) usd.add(n);
    }
  }
  const vals = [...usd].sort((a, b) => a - b);
  // Guides and hubs compare many universities, so several fees are expected there.
  const isUniversityPage = !slug.includes("/") && !NON_UNIVERSITY.test(slug);
  if (isUniversityPage && vals.length > 1 && vals[vals.length - 1] > vals[0] * 1.25) {
    add(warnings, slug, `annual tuition differs within the page: ${vals.map((v) => "$" + v.toLocaleString("en-US")).join(", ")}`);
  }
  const words = body.split(" ").length;
  if (words < 400 && !/^(contact-us|privacy-policy|terms-of-service|cookie-policy)$/.test(slug)) add(warnings, slug, `thin page: ${words} words`);
}

// Report
const group = (list) => {
  const by = new Map();
  for (const { slug, msg } of list) by.set(slug, [...(by.get(slug) || []), msg]);
  return by;
};
console.log(`Content audit: ${pages.length} indexable pages (next intake ${intakeYear})\n`);
for (const [label, list] of [["BLOCKING", blocking], ["WARNINGS", warnings]]) {
  console.log(`${label} (${list.length})`);
  for (const [slug, msgs] of group(list)) {
    console.log(`  ${slug}`);
    for (const m of msgs) console.log(`    - ${m}`);
  }
  console.log("");
}
process.exit(blocking.length ? 1 : 0);
