import fs from "fs";
import path from "path";
import { parseUniversityTitle } from "@/lib/seo";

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
  if (items.length === 0) return null;

  return (
    <nav
      aria-label={heading || `MBBS universities in ${country}`}
      style={{ maxWidth: 1140, margin: "40px auto", padding: "0 20px", fontFamily: "Roboto, sans-serif" }}
    >
      <h2 style={{ fontSize: 24, marginBottom: 16 }}>{heading || `More MBBS Universities in ${country}`}</h2>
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
    </nav>
  );
}
