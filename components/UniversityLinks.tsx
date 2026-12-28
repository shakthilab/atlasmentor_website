import fs from "fs";
import path from "path";
import { COUNTRY_SLUGS, parseUniversityTitle } from "@/lib/seo";

interface UniversityEntry {
  slug: string;
  name: string;
  country: string;
}

let cached: UniversityEntry[] | null = null;

// Every university page under data/pages, derived from its title, so newly
// added universities are linked automatically. Previously the only links
// between university pages came from frozen, scraped WordPress "recent posts"
// lists, so universities added later (Siberian, Tver, Ural) had just one
// inbound internal link each.
export function getAllUniversities(): UniversityEntry[] {
  if (cached) return cached;
  const dir = path.join(process.cwd(), "data/pages");
  cached = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      if (data?.robots?.includes("noindex")) return [];
      const parsed = parseUniversityTitle(data.title || "");
      return parsed ? [{ slug: f.replace(/\.json$/, ""), ...parsed }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  return cached;
}

export default function UniversityLinks({
  country,
  excludeSlug,
  heading,
}: {
  country: string;
  excludeSlug?: string;
  heading?: string;
}) {
  const items = getAllUniversities().filter((u) => u.country === country && u.slug !== excludeSlug);
  const countrySlug = COUNTRY_SLUGS[country];
  const showGuideLinks = Boolean(excludeSlug && countrySlug);
  if (items.length === 0 && !showGuideLinks) return null;

  const headingText = heading || `Similar Medical Universities in ${country}`;

  // A content section, not <nav>: these are editorial "compare with" links
  // for the reader, part of the page's main content, not site navigation.
  return (
    <section
      aria-label={headingText}
      style={{ maxWidth: 1140, margin: "40px auto", padding: "0 20px", fontFamily: "Roboto, sans-serif" }}
    >
      {items.length > 0 && (
        <>
          <h2 style={{ fontSize: 24, marginBottom: 12 }}>{headingText}</h2>
          {excludeSlug && (
            <p style={{ margin: "0 0 16px", fontSize: 16, lineHeight: 1.6 }}>
              Comparing options in {country}? Each of these pages covers fees, eligibility and the
              admission process, so you can weigh them side by side.
            </p>
          )}
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: "10px 24px",
            }}
          >
            {items.map((u) => (
              <li key={u.slug}>
                <a href={`/${u.slug}/`} style={{ color: "#DE8017", fontWeight: 600, textDecoration: "none" }}>
                  {u.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      {showGuideLinks && (
        // University pages otherwise reach their country guide only through a
        // "# Russia" tag button. A descriptive in-text link tells search
        // engines which page answers "MBBS in <country>" (the guide) and which
        // lists the universities (the hub), so the two stop competing.
        <p style={{ marginTop: 20, fontSize: 16, lineHeight: 1.6 }}>
          New to studying medicine in {country}? Read our complete guide to{" "}
          <a href={`/study-mbbs-in-${countrySlug}-for-indian-students/`} style={{ color: "#DE8017", fontWeight: 600 }}>
            MBBS in {country} for Indian students
          </a>{" "}
          or see the{" "}
          <a href={`/mbbs-university/${countrySlug}/`} style={{ color: "#DE8017", fontWeight: 600 }}>
            full list of MBBS universities in {country}
          </a>
          .
        </p>
      )}
    </section>
  );
}
