import fs from "fs";
import path from "path";

// Long-form guides (served at /blog/<slug>/). Unlike data/pages, these are
// written for the new site, not scraped from WordPress, so the body is clean
// HTML. The article template (app/blog/[slug]/page.tsx) splits the body at
// each <h2> into sections, which drive the table of contents, and styles it
// with the .ae-prose rules in components/article/article.css.
export interface GuideImage {
  src: string; // path under /public
  width: number;
  height: number;
  alt: string; // describe what is in the picture, not what the article says
  caption?: string;
}

export interface GuideStat {
  value: string;
  label: string;
}

export interface Guide {
  slug: string;
  title: string; // <title> and og:title, keep under ~60 characters
  h1: string;
  description: string;
  datePublished: string; // YYYY-MM-DD
  dateModified: string; // YYYY-MM-DD
  lede: string;
  body: string; // HTML
  faqs: { question: string; answer: string }[];
  related: { label: string; href: string }[];

  // Optional editorial furniture. Every value must restate something the
  // guide itself says (or a fact checked for it): never invent figures.
  category?: string;
  image?: GuideImage;
  keyTakeaways?: string[];
  // Shown as a statistics band after the section with this index (0-based).
  stats?: { afterSection: number; title?: string; items: GuideStat[] };
  // A pull quote repeats a line from the article; it is not a testimonial.
  pullQuote?: { afterSection: number; text: string };
  figure?: GuideImage & { afterSection: number };
}

export interface GuideSection {
  id: string;
  heading: string; // plain text
  html: string; // section body, without its <h2>
}

const GUIDES_DIR = path.join(process.cwd(), "data/guides");

export function getGuide(slug: string): Guide | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(GUIDES_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  return { slug, ...JSON.parse(fs.readFileSync(file, "utf8")) };
}

export function getAllGuides(): Guide[] {
  if (!fs.existsSync(GUIDES_DIR)) return [];
  return fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => getGuide(f.replace(/\.json$/, "")))
    .filter((g): g is Guide => g !== null)
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "’")
    .replace(/&nbsp;/g, " ");
}

export function htmlToText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64);
}

// Splits the guide body at every <h2>. Content before the first <h2> (if any)
// becomes an untitled intro section with an empty heading.
export function getGuideSections(body: string): GuideSection[] {
  const parts = body.split(/(?=<h2[\s>])/i);
  const used = new Set<string>();
  const sections: GuideSection[] = [];
  for (const part of parts) {
    const m = part.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i);
    if (!m) {
      if (part.trim()) sections.push({ id: "", heading: "", html: part });
      continue;
    }
    const heading = htmlToText(m[1]);
    let id = slugify(heading) || "section";
    for (let n = 2; used.has(id); n++) id = `${slugify(heading)}-${n}`;
    used.add(id);
    sections.push({ id, heading, html: part.slice(m[0].length) });
  }
  return sections;
}

// ~220 words a minute: a typical adult reading speed for non-fiction on screen.
export function readingMinutes(...parts: string[]): number {
  const words = parts.map(htmlToText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function guideReadingMinutes(g: Guide): number {
  return readingMinutes(
    g.lede,
    g.body,
    ...(g.keyTakeaways ?? []),
    ...g.faqs.flatMap((f) => [f.question, f.answer])
  );
}
