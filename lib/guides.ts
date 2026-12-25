import fs from "fs";
import path from "path";

// Long-form guides (served at /blog/<slug>/). Unlike data/pages, these are
// written for the new site, not scraped from WordPress, so the body is clean
// HTML styled by the .am-guide rules in app/globals.css.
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
