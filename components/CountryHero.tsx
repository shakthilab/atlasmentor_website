import Image from "next/image";
import { breadcrumbSchema, type BreadcrumbItem } from "@/lib/seo";
import type { CountryHeroMeta } from "@/lib/countries";

interface CountryHeroProps {
  meta: CountryHeroMeta;
  variant: "hub" | "guide";
  breadcrumbs: BreadcrumbItem[];
  universityCount?: number;
}

/**
 * Unified, SEO- and GEO-friendly hero banner for all 7 country hub pages
 * (/mbbs-university/<country>/) and country guide pages
 * (/study-mbbs-in-<country>-for-indian-students/).
 *
 * - Real <Image preload fill /> LCP image with descriptive alt text and zero
 *   baked-in colliding text.
 * - Single semantic <h1> with high contrast over a left-side royal-blue scrim.
 * - Single visible bordered breadcrumb pill with real canonical URLs and
 *   matching BreadcrumbList JSON-LD schema.
 * - Concise, verifiable fact chips for both Indian students and AI/answer engines.
 */
export default function CountryHero({
  meta,
  variant,
  breadcrumbs,
}: CountryHeroProps) {
  const heading =
    variant === "hub"
      ? `MBBS Universities in ${meta.name} for Indian Students`
      : `MBBS in ${meta.name} for Indian Students`;

  const summary = variant === "hub" ? meta.hubSummary : meta.guideSummary;

  return (
    <>
      {breadcrumbs.length >= 2 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: breadcrumbSchema(breadcrumbs) }}
        />
      )}
      <section className="am-country-hero" aria-labelledby="am-country-hero-title">
        <Image
          src={meta.heroImage}
          alt={meta.heroAlt}
          fill
          preload
          sizes="100vw"
          className="am-country-hero__bg"
        />
        <div className="am-country-hero__scrim" aria-hidden="true" />
        <div className="am-country-hero__inner">
          <div className="am-country-hero__content">
            <h1 id="am-country-hero-title" className="am-country-hero__title">
              {heading}
            </h1>
            <p className="am-country-hero__summary">{summary}</p>
            {breadcrumbs.length >= 2 && (
              <nav aria-label="Breadcrumb" className="am-country-hero__breadcrumb">
                <ol>
                  {breadcrumbs.map((item, i) => {
                    const isLast = i === breadcrumbs.length - 1;
                    return (
                      <li key={item.url}>
                        {i > 0 && (
                          <span className="am-country-hero__sep" aria-hidden="true">
                            ›
                          </span>
                        )}
                        {isLast ? (
                          <span aria-current="page">{item.name}</span>
                        ) : (
                          <a href={item.url}>{item.name}</a>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}