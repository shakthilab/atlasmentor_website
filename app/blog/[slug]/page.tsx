import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllGuides, getGuide } from "@/lib/guides";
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
import Breadcrumbs from "@/components/Breadcrumbs";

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
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: canonical,
      siteName: SITE_NAME,
      type: "article",
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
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
  const article = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    url: canonical,
    mainEntityOfPage: canonical,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author,
    reviewedBy: author,
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  });
  const faqSchema = faqPageSchema(guide.faqs);
  const others = getAllGuides().filter((g) => g.slug !== slug);

  return (
    <main className="single-post">
      <Breadcrumbs items={breadcrumbs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: article }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />}

      <article className="am-guide">
        <h1>{guide.h1}</h1>
        <p className="am-guide-byline">
          Reviewed by <a href={CONTENT_REVIEWER.bioUrl}>{CONTENT_REVIEWER.name}</a>, {CONTENT_REVIEWER.jobTitle}
          {" · "}Updated <time dateTime={guide.dateModified}>{guide.dateModified}</time>
        </p>
        <p className="am-guide-lede">{guide.lede}</p>

        <div dangerouslySetInnerHTML={{ __html: guide.body }} />

        {guide.faqs.length > 0 && (
          <section>
            <h2>Frequently Asked Questions</h2>
            {guide.faqs.map((f) => (
              <div className="am-guide-faq" key={f.question}>
                <h3>{f.question}</h3>
                <p>{f.answer}</p>
              </div>
            ))}
          </section>
        )}

        {guide.related.length > 0 && (
          <section>
            <h2>Related Pages</h2>
            <ul className="am-guide-links">
              {guide.related.map((r) => (
                <li key={r.href}><a href={r.href}>{r.label}</a></li>
              ))}
            </ul>
          </section>
        )}

        {others.length > 0 && (
          <section>
            <h2>More Guides</h2>
            <ul className="am-guide-links">
              {others.map((g) => (
                <li key={g.slug}><a href={`/blog/${g.slug}/`}>{g.h1}</a></li>
              ))}
            </ul>
          </section>
        )}

        <div className="am-guide-cta">
          <h2>Talk to an Atlas Mentor counsellor</h2>
          <p>Free one-to-one guidance on country, university, budget and NMC eligibility.</p>
          <Link href="/contact-us/">Book a free counselling call</Link>
        </div>
      </article>
    </main>
  );
}
