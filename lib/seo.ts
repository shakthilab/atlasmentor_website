import type { Metadata } from "next";

export const SITE_URL = "https://atlasmentor.com";
export const SITE_NAME = "Atlas Mentor";
// Stable @id anchors so every page's Organization / EducationalOrganization /
// Person nodes describe one entity each instead of several unlinked duplicates.
export const ORG_ID = "https://atlasmentor.com/#organization";
export const PERSON_ID = "https://atlasmentor.com/dr-jitesh-kumar/#person";
// Atlas Mentor's own official profiles (schema.org sameAs). Search engines and
// AI assistants use these to tie the site to one known business. List only
// profiles the business controls; add the Google Business Profile, Facebook
// and LinkedIn page URLs here once confirmed by the client.
export const SOCIAL_PROFILES = [
  "https://www.instagram.com/atlasmentors/",
  "https://www.youtube.com/@Atlasmentor",
  "https://www.facebook.com/atlasmentors/",
];
export const DEFAULT_OG_IMAGE = "/wp-content/uploads/2024/07/MBBS-Dream-With-Atlas-Mentor.jpg";

interface ScrapedPageData {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
}

// Robots directive for every indexable page. Next renders this as:
// "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
export const DEFAULT_ROBOTS = {
  index: true,
  follow: true,
  "max-video-preview": -1,
  "max-image-preview": "large",
  "max-snippet": -1,
} satisfies NonNullable<Metadata["robots"]>;

// Maps the scraped WordPress "robots" meta string onto Next's typed
// Metadata.robots shape. Pages are indexable with the full DEFAULT_ROBOTS
// directive unless the scraped string explicitly says noindex/nofollow.
function parseRobots(robots: string | undefined): Metadata["robots"] {
  const noindex = robots?.includes("noindex") ?? false;
  const nofollow = robots?.includes("nofollow") ?? false;
  if (noindex) return { index: false, follow: !nofollow };
  return { ...DEFAULT_ROBOTS, follow: !nofollow };
}

export function buildPageMetadata(data: ScrapedPageData | null, pathname: string): Metadata {
  if (!data) return {};

  const canonical = data.canonical || `${SITE_URL}${pathname.endsWith("/") ? pathname : pathname + "/"}`;
  const description = data.description || undefined;

  return {
    title: data.title,
    description,
    alternates: { canonical },
    robots: parseRobots(data.robots),
    openGraph: {
      title: data.title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
      // Each route's opengraph-image.tsx / twitter-image.tsx generates a
      // page-specific share card (previously overridden by one generic image
      // on all 70 pages). Point at them explicitly with the trailing slash:
      // the auto-generated URL lacks it, so trailingSlash: true answered
      // every social crawler with a 308 redirect first.
      images: [{ url: `${canonical}opengraph-image/`, width: 1200, height: 630, alt: data.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: data.title,
      description,
      images: [`${canonical}twitter-image/`],
    },
  };
}

// --- Structured data (schema.org) helpers -------------------------------
// Countries the site covers, keyed both ways since callers sometimes have
// the URL slug (route param) and sometimes the display name (parsed title).
export const COUNTRY_NAMES: Record<string, string> = {
  russia: "Russia",
  georgia: "Georgia",
  kazakhstan: "Kazakhstan",
  kyrgyzstan: "Kyrgyzstan",
  moldova: "Moldova",
  uzbekistan: "Uzbekistan",
  vietnam: "Vietnam",
};

export const COUNTRY_SLUGS: Record<string, string> = Object.fromEntries(
  Object.entries(COUNTRY_NAMES).map(([slug, name]) => [name, slug])
);

// Individual university pages carry a scraped title shaped like
// "University Name, Country – Atlas Mentor", sometimes with a trailing
// ": Fees 2027, Admission & Ranking" suffix that introduces its own comma.
// Matching against the known country list (rather than the *last* comma)
// keeps this correct regardless of how many commas follow the country name.
const UNIVERSITY_TITLE_PATTERN = new RegExp(
  `^(.*?),\\s*(${Object.values(COUNTRY_NAMES).join("|")})(?:\\s*:.*)?$`
);

export function parseUniversityTitle(title: string): { name: string; country: string } | null {
  const core = title.split(" – Atlas Mentor")[0].split(" - Atlas Mentor")[0];
  const match = core.match(UNIVERSITY_TITLE_PATTERN);
  if (!match) return null;

  // A handful of scraped titles carry a stray trailing "Ranking" that isn't
  // part of the university's actual name (e.g. "Caucasus University Ranking,
  // Georgia") — strip it so schema.org output and breadcrumbs show the real name.
  const name = match[1].trim().replace(/\s+Ranking$/i, "");

  return { name, country: match[2] };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  });
}

export function collegeSchema(opts: {
  name: string;
  country: string;
  url: string;
  description?: string;
}): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: opts.name,
    url: opts.url,
    description: opts.description || undefined,
    address: { "@type": "PostalAddress", addressCountry: opts.country },
  });
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/&#8217;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

// Pulls real Q&A pairs out of the existing ElementsKit accordion markup so
// FAQPage schema always matches what's actually visible on the page.
export function extractAccordionFAQs(body: string): { question: string; answer: string }[] {
  const titles = [...body.matchAll(/<span class="ekit-accordion-title">([\s\S]*?)<\/span>/g)].map((m) =>
    stripTags(m[1])
  );
  const answers = [
    ...body.matchAll(/<div class="elementskit-card-body ekit-accordion--content">\s*<p>([\s\S]*?)<\/p>/g),
  ].map((m) => stripTags(m[1]));

  const count = Math.min(titles.length, answers.length);
  const faqs = [];
  for (let i = 0; i < count; i++) {
    faqs.push({ question: titles[i], answer: answers[i] });
  }
  return faqs;
}

// Pulls the university/fee rows out of the fee-comparison tables added to
// each country guide page, so ItemList schema always matches the table a
// visitor actually sees rather than being maintained as separate data.
export function extractFeeTableItems(
  body: string
): { name: string; url: string; fee: string }[] {
  const tableMatch = body.match(/<h2>MBBS Fees in[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/);
  if (!tableMatch) return [];

  const rowRegex = /<tr><td[^>]*><a href="([^"]+)">([^<]+)<\/a><\/td><td[^>]*>[^<]*<\/td><td[^>]*>([^<]+)<\/td><\/tr>/g;
  const items: { name: string; url: string; fee: string }[] = [];
  let m;
  while ((m = rowRegex.exec(tableMatch[1])) !== null) {
    items.push({ url: `${SITE_URL}${m[1]}`, name: stripTags(m[2]), fee: stripTags(m[3]) });
  }
  return items;
}

export function feeTableItemListSchema(
  items: { name: string; url: string; fee: string }[],
  listName: string
): string | null {
  if (items.length === 0) return null;

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: it.url,
      name: it.fee && it.fee !== "Contact for current fees" ? `${it.name} - ${it.fee}` : it.name,
    })),
  });
}

export function faqPageSchema(faqs: { question: string; answer: string }[]): string | null {
  if (faqs.length === 0) return null;

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  });
}

// --- Site-wide entity graph ---------------------------------------------
// One JSON-LD block with an @graph of the three site-wide entities, each
// declared exactly once:
//   Organization  #organization  (Atlas Mentor, operated by Elitestudy Abroad Pvt. Ltd.)
//   WebSite       #website       (publisher -> #organization)
//   Person        #person        (Dr. Jitesh Kumar, worksFor -> #organization)
// Previously the layout emitted two separate blocks that both claimed
// "#organization" with different @types (Organization vs EducationalOrganization)
// and different descriptions, which validators report as a conflicting entity.
// Typed as plain Organization: Atlas Mentor is an admissions consultancy, not
// an institution that teaches, so EducationalOrganization was not accurate,
// and LocalBusiness needs a published street address the site does not show.
// Page-level nodes (Article, CollegeOrUniversity, BreadcrumbList…) refer to
// these by @id only.
export const WEBSITE_ID = `${SITE_URL}/#website`;

const ORGANIZATION_NODE = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  // The operating company named in public/llms.txt and the site's legal pages.
  legalName: "Elitestudy Abroad Pvt. Ltd.",
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/wp-content/uploads/2024/07/Atlas-Mentor-Pvt-Ltd.png`,
  },
  description:
    "Atlas Mentor is an MBBS-abroad admissions consultancy in Noida, India. It guides Indian students on country and university selection, NMC eligibility, applications, visas and pre-departure. Admission and visa decisions are made by universities and governments, not by Atlas Mentor.",
  email: "info@atlasmentor.com",
  // Only what the site itself publishes. Add streetAddress / postalCode once
  // the office address is shown on the Contact page and matches the Google
  // Business Profile exactly.
  address: {
    "@type": "PostalAddress",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
  },
  // The numbers published in the header and footer, in the footer's order:
  // WhatsApp, Call, Admissions (WhatsApp and Admissions share one number).
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+91-9220582597",
      contactType: "customer service",
      email: "info@atlasmentor.com",
      availableLanguage: ["English", "Hindi"],
    },
    {
      "@type": "ContactPoint",
      telephone: "+91-8226888163",
      contactType: "customer service",
    },
    {
      "@type": "ContactPoint",
      telephone: "+91-9220582597",
      contactType: "admissions",
    },
  ],
  areaServed: { "@type": "Country", name: "India" },
  founder: { "@id": PERSON_ID },
  sameAs: SOCIAL_PROFILES,
  // NOTE: no aggregateRating/review markup. Reviews a business publishes about
  // itself are "self-serving" under Google's review snippet guidelines. Only
  // add ratings sourced from an independent review platform.
};

const WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: "en-IN",
  publisher: { "@id": ORG_ID },
};

const PERSON_NODE = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Dr. Jitesh Kumar",
  jobTitle: "Founder & Senior Medical Education Consultant",
  worksFor: { "@id": ORG_ID },
  description:
    "Founder of Atlas Mentor. Leads admissions counselling for Indian students applying for MBBS abroad and reviews the site's country and university guides.",
  url: `${SITE_URL}/dr-jitesh-kumar/`,
  // TODO (client): add independently verifiable external profiles (LinkedIn,
  // a medical-council registration listing) once confirmed. Do not add a
  // guessed URL. An on-site bio alone carries little weight on its own.
};

export function siteGraphSchema(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [ORGANIZATION_NODE, WEBSITE_NODE, PERSON_NODE],
  });
}

export function courseSchema(opts: { universityName: string; country: string; url: string }): string {
  // Describes the MBBS programme the page is about. Deliberately makes no
  // NMC-compliance or duration claim: those differ by university and intake,
  // and the visible page text (not the markup) is where they are explained
  // and kept up to date.
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Course",
    name: `MBBS (MD) programme at ${opts.universityName}`,
    description: `English-medium MBBS (MD) programme for international students at ${opts.universityName}, ${opts.country}: fees, eligibility and admission steps for Indian students.`,
    url: opts.url,
    inLanguage: "en",
    provider: {
      "@type": "CollegeOrUniversity",
      name: opts.universityName,
      address: { "@type": "PostalAddress", addressCountry: opts.country },
    },
    educationalCredentialAwarded: "MD / MBBS degree",
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Onsite" },
  });
}

// The reviewer/author identity shown in the visible byline on guide and
// university pages, and reused in articleSchema()'s author/reviewedBy
// fields so the visible byline and the structured data always agree. Kept
// in one place deliberately: if this ever changes, both the schema and the
// on-page text update together instead of drifting apart the way the old
// aggregateRating did.
export const CONTENT_REVIEWER = {
  name: "Dr. Jitesh Kumar",
  jobTitle: "Founder & Senior Medical Education Consultant",
  bioUrl: `${SITE_URL}/dr-jitesh-kumar/`,
  // Same photo the site already uses for him; shown in the guide author card.
  image: "/wp-content/uploads/2024/07/Jitesh-Kumar-Advisor.png",
  // Condensed from the on-site profile (data/pages/dr-jitesh-kumar.json).
  // Keep it to what that page says.
  bio: "Dr. Jitesh Kumar founded Atlas Mentor to guide Indian students through MBBS admissions abroad, with a focus on the NMC rules that decide whether a foreign degree is valid in India. He leads the counselling team that reviews and signs off on the country, university and fee guides published on this site.",
};

// Last time the guide/university content itself was substantively reviewed,
// not a build timestamp. Update this string when the underlying content
// (fees, eligibility, NMC status) is actually re-checked, so the visible
// date and the dateModified schema stay honest rather than auto-incrementing
// on every deploy.
export const CONTENT_LAST_REVIEWED = "2026-09-05";

export function articleSchema(opts: { headline: string; url: string; datePublished?: string }): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    url: opts.url,
    dateModified: CONTENT_LAST_REVIEWED,
    datePublished: opts.datePublished || CONTENT_LAST_REVIEWED,
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: CONTENT_REVIEWER.name,
      jobTitle: CONTENT_REVIEWER.jobTitle,
      url: CONTENT_REVIEWER.bioUrl,
    },
    reviewedBy: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: CONTENT_REVIEWER.name,
      jobTitle: CONTENT_REVIEWER.jobTitle,
      url: CONTENT_REVIEWER.bioUrl,
    },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  });
}

