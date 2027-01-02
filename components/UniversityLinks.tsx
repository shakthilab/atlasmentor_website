import fs from "fs";
import path from "path";
import Link from "next/link";
import { COUNTRY_SLUGS, parseUniversityTitle } from "@/lib/seo";

interface UniversityEntry {
  slug: string;
  name: string;
  country: string;
}

let cached: UniversityEntry[] | null = null;

// Every university page under data/pages, derived from its title, so newly
// added universities are linked automatically.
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

  return (
    <section className="am-dir" aria-label={headingText}>
      <div className="am-dir__inner">
        {items.length > 0 && (
          <>
            <div className="am-dir__header">
              <div>
                <p className="am-dir__eyebrow">University Directory</p>
                <h2 className="am-dir__title">{headingText}</h2>
              </div>
              <span className="am-dir__count">
                {items.length} {items.length === 1 ? "institution" : "institutions"}
              </span>
            </div>

            {excludeSlug && (
              <p className="am-dir__lead">
                Comparing options in {country}? Each university page outlines
                fees, eligibility, and admission steps so you can evaluate them
                side by side.
              </p>
            )}

            <ul className="am-dir__grid">
              {items.map((u) => (
                <li key={u.slug} className="am-dir__item">
                  <Link href={`/${u.slug}/`} className="am-dir__link">
                    <span>{u.name}</span>
                    <span className="am-dir__arrow" aria-hidden="true">
                      &rarr;
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {showGuideLinks && (
          <p className="am-dir__note">
            New to studying medicine in {country}? Read our complete guide to{" "}
            <Link href={`/study-mbbs-in-${countrySlug}-for-indian-students/`}>
              MBBS in {country} for Indian students
            </Link>{" "}
            or browse the{" "}
            <Link href={`/mbbs-university/${countrySlug}/`}>
              full list of MBBS universities in {country}
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
