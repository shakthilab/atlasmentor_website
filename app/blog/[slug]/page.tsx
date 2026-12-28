import fs from "fs";
import path from "path";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllGuides,
  getGuide,
  getGuideSections,
  guideReadingMinutes,
  readingMinutes,
  type Guide,
} from "@/lib/guides";
import {
  SITE_URL,
  SITE_NAME,
  ORG_ID,
  WEBSITE_ID,
  PERSON_ID,
  CONTENT_REVIEWER,
  faqPageSchema,
  type BreadcrumbItem,
} from "@/lib/seo";
import {
  ArticleBreadcrumbs,
  AuthorCard,
  CtaBanner,
  FaqAccordion,
  Figure,
  KeyTakeaways,
  PullQuote,
  RelatedArticles,
  ResourceLinks,
  SectionHeading,
  StatGrid,
  type ArticleCardData,
} from "@/components/article/Editorial";
import TableOfContents, { type TocItem } from "@/components/article/TableOfContents";
import ReadingProgress from "@/components/article/ReadingProgress";
import ShareButtons from "@/components/article/ShareButtons";
import "@/components/article/article.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const canonical = `${SITE_URL}/blog/${slug}/`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical },
    authors: [{ name: CONTENT_REVIEWER.name, url: CONTENT_REVIEWER.bioUrl }],
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "article",
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
      authors: [CONTENT_REVIEWER.bioUrl],
      section: guide.category,
      images: [{ url: `${canonical}opengraph-image/`, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: [`${canonical}twitter-image/`],
    },
  };
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// The guide body is trusted, hand-written HTML. Add the accessibility hooks
// the JSON doesn't carry: scrollable tables become focusable labelled regions
// (so keyboard users can scroll them) and notes become role="note".
function enhanceBodyHtml(html: string): string {
  return html
    .replace(/<div class="am-table-scroll">/g, '<div class="am-table-scroll" role="region" aria-label="Table (scrolls sideways on small screens)" tabindex="0">')
    .replace(/<div class="am-guide-note">/g, '<div class="am-guide-note" role="note">');
}

// Site pages (not guides) that make good "keep reading" cards when there are
// fewer than three other guides. Text comes from the page's own metadata.
const PILLAR_PAGES = [
  {
    slug: "mbbs-abroad",
    title: "MBBS Abroad: Countries, Fees and Admission",
    category: "Overview",
    image: { src: "/wp-content/uploads/2024/07/MBBS-Dream-With-Atlas-Mentor.jpg", width: 775, height: 525, alt: "" },
  },
];

function getRelatedArticles(current: Guide, all: Guide[]): ArticleCardData[] {
  const cards: ArticleCardData[] = all
    .filter((g) => g.slug !== current.slug)
    .map((g) => ({
      href: `/blog/${g.slug}/`,
      title: g.h1,
      description: g.description,
      category: g.category ?? "Guide",
      minutes: guideReadingMinutes(g),
      image: g.image && { ...g.image, alt: "" },
    }));

  for (const p of PILLAR_PAGES) {
    if (cards.length >= 3) break;
    const file = path.join(process.cwd(), "data/pages", `${p.slug}.json`);
    if (!fs.existsSync(file)) continue;
    const page = JSON.parse(fs.readFileSync(file, "utf8")) as { description?: string; body?: string };
    cards.push({
      href: `/${p.slug}/`,
      title: p.title,
      description: page.description ?? "",
      category: p.category,
      minutes: readingMinutes(page.body ?? ""),
      image: p.image,
    });
  }
  return cards.slice(0, 3);
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const canonical = `${SITE_URL}/blog/${slug}/`;
  const breadcrumbs: BreadcrumbItem[] = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: "Guides", url: `${SITE_URL}/blog/` },
    { name: guide.h1, url: canonical },
  ];
  const author = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: CONTENT_REVIEWER.name,
    jobTitle: CONTENT_REVIEWER.jobTitle,
    url: CONTENT_REVIEWER.bioUrl,
  };
  const minutes = guideReadingMinutes(guide);
  const sections = getGuideSections(enhanceBodyHtml(guide.body));
  const article = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    url: canonical,
    mainEntityOfPage: canonical,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    inLanguage: "en-IN",
    ...(guide.category && { articleSection: guide.category }),
    ...(guide.image && { image: `${SITE_URL}${guide.image.src}` }),
    timeRequired: `PT${minutes}M`,
    author,
    reviewedBy: author,
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  });
  const faqSchema = faqPageSchema(guide.faqs);
  const related = getRelatedArticles(guide, getAllGuides());

  const toc: TocItem[] = [
    ...(guide.keyTakeaways?.length ? [{ id: "key-takeaways", label: "Key takeaways" }] : []),
    ...sections.filter((s) => s.id).map((s) => ({ id: s.id, label: s.heading })),
    ...(guide.faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ];
  const updated = guide.dateModified !== guide.datePublished;
  const profilePath = CONTENT_REVIEWER.bioUrl.replace(SITE_URL, "");

  return (
    <main className="ae">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: article }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />}
      <ReadingProgress targetId="ae-article" />

      <article id="ae-article" className="ae-article">
        {/* B. Article header */}
        <header className="ae-hero ae-wrap">
          <ArticleBreadcrumbs items={breadcrumbs} />
          {guide.category && (
            <p className="ae-hero-kicker">
              <span className="ae-badge">{guide.category}</span>
              <span className="ae-hero-kicker-sep" aria-hidden="true" />
              <span>{minutes} min read</span>
            </p>
          )}
          <h1 className="ae-title" tabIndex={-1}>{guide.h1}</h1>
          <p className="ae-lede">{guide.lede}</p>

          <div className="ae-meta">
            <div className="ae-byline">
              <Image
                className="ae-byline-photo"
                src={CONTENT_REVIEWER.image}
                width={48}
                height={48}
                alt=""
                sizes="48px"
                loading="eager"
              />
              <div className="ae-byline-text">
                <p className="ae-byline-name">
                  Reviewed by <Link href={profilePath}>{CONTENT_REVIEWER.name}</Link>
                </p>
                <p className="ae-byline-sub">
                  <span>{CONTENT_REVIEWER.jobTitle}</span>
                </p>
              </div>
            </div>
            <dl className="ae-facts">
              <div>
                <dt>Published</dt>
                <dd><time dateTime={guide.datePublished}>{formatDate(guide.datePublished)}</time></dd>
              </div>
              {updated && (
                <div>
                  <dt>Updated</dt>
                  <dd><time dateTime={guide.dateModified}>{formatDate(guide.dateModified)}</time></dd>
                </div>
              )}
              <div>
                <dt>Reading time</dt>
                <dd>{minutes} min</dd>
              </div>
            </dl>
          </div>
          <ShareButtons url={canonical} title={guide.h1} />
        </header>

        {/* C. Featured image */}
        {guide.image && (
          <div className="ae-wrap ae-wrap--wide">
            <Figure {...guide.image} variant="feature" priority />
          </div>
        )}

        {/* D. Two-column body: sticky contents + article */}
        <div className="ae-wrap ae-layout">
          <div className="ae-layout-toc">
            <TableOfContents items={toc} />
          </div>

          <div className="ae-layout-main">
            {guide.keyTakeaways && <KeyTakeaways id="key-takeaways" items={guide.keyTakeaways} />}

            <div className="ae-prose">
              {sections.map((s, i) => (
                <Fragment key={s.id || `intro-${i}`}>
                  <section aria-labelledby={s.id || undefined} className="ae-section">
                    {s.id && <SectionHeading id={s.id}>{s.heading}</SectionHeading>}
                    <div dangerouslySetInnerHTML={{ __html: s.html }} />
                  </section>
                  {guide.stats?.afterSection === i && <StatGrid title={guide.stats.title} items={guide.stats.items} />}
                  {guide.figure?.afterSection === i && <Figure {...guide.figure} />}
                  {guide.pullQuote?.afterSection === i && <PullQuote>{guide.pullQuote.text}</PullQuote>}
                </Fragment>
              ))}
            </div>

            <FaqAccordion id="faqs" faqs={guide.faqs} />

            <ResourceLinks title="Related pages" links={guide.related} />

            {/* F. Conclusion + CTA */}
            <CtaBanner
              eyebrow="Next step"
              title="Check your shortlist with a counsellor before you pay any fees"
              primary={{ label: "Book a free counselling call", href: "/contact-us/" }}
              secondary={{ label: "Call +91 82268 88163", href: "tel:+918226888163" }}
            >
              <p>
                Free one-to-one guidance on country, university, budget and NMC eligibility from the Atlas Mentor
                team. Admission and visa decisions are made by universities and governments.
              </p>
            </CtaBanner>

            <div className="ae-endshare">
              <ShareButtons url={canonical} title={guide.h1} label="Share this guide" />
            </div>

            {/* G. Author */}
            <AuthorCard
              heading="About the reviewer"
              name={CONTENT_REVIEWER.name}
              jobTitle={CONTENT_REVIEWER.jobTitle}
              bio={CONTENT_REVIEWER.bio}
              image={CONTENT_REVIEWER.image}
              profileUrl={CONTENT_REVIEWER.bioUrl}
            />
          </div>
        </div>
      </article>

      {/* H. Related */}
      <div className="ae-wrap ae-wrap--wide">
        <RelatedArticles items={related} />
      </div>
    </main>
  );
}
