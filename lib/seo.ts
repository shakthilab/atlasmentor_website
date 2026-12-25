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

export function organizationSchema(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: "Elitestudy Abroad Pvt. Ltd.",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/wp-content/uploads/2024/07/Atlas-Mentor-Pvt-Ltd.png`,
    description:
      "Atlas Mentor guides international students, with particular depth in Indian NEET/NMC requirements, through their MBBS study-abroad journey — university selection, admissions, visa assistance, and pre-departure support.",
    email: "info@atlasmentor.com",
    // Three lines are genuinely in active use (WhatsApp, office landline, and
    // an admissions-specific number) — each gets its own ContactPoint instead
    // of picking one and silently dropping the others. areaServed is
    // "Worldwide" rather than "IN": these numbers (WhatsApp especially) are
    // genuinely reachable by international students, and the business now
    // serves students beyond India. Do not narrow this back to a single
    // country without a real reason (e.g. a dedicated regional number).
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-7859033144",
        contactType: "customer service",
        areaServed: "Worldwide",
        email: "info@atlasmentor.com",
      },
      {
        "@type": "ContactPoint",
        telephone: "+91-8226888163",
        contactType: "customer service",
        areaServed: "Worldwide",
      },
      {
        "@type": "ContactPoint",
        telephone: "+91-9220582597",
        contactType: "sales",
        areaServed: "Worldwide",
      },
    ],
    sameAs: SOCIAL_PROFILES,
  });
}

export function localBusinessSchema(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    // Same @id as organizationSchema(): one business, described by two nodes
    // that search engines merge, rather than two separate organisations.
    "@id": ORG_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/wp-content/uploads/2024/07/Atlas-Mentor-Pvt-Ltd.png`,
    description: "Educational consultancy based in Noida, India, guiding international medical aspirants through MBBS abroad admissions at NMC-approved universities, with particular depth in requirements for Indian students (NEET, NMC gazette compliance).",
    telephone: "+91-7859033144",
    email: "info@atlasmentor.com",
    // Only what the site itself states. The previous streetAddress
    // ("Noida / Delhi NCR"), postcode and city-centre coordinates were
    // placeholders, not the office's real location. Add the full street
    // address and accurate geo once it is published on the site (footer or
    // Contact page) and matches the Google Business Profile exactly.
    address: {
      "@type": "PostalAddress",
      "addressLocality": "Noida",
      "addressRegion": "Uttar Pradesh",
      "addressCountry": "IN"
    },
    sameAs: SOCIAL_PROFILES,
    openingHours: "Mo-Sa 09:30-18:30",
    priceRange: "$$",
    // NOTE: no aggregateRating/review markup. Reviews a business publishes
    // about itself on its own site are "self-serving" under Google's review
    // snippet guidelines: never eligible for star rich results, and a
    // structured-data manual-action risk. (The homepage used to mark up its
    // 3 testimonials this way.) Only add ratings sourced from an independent
    // review platform.
  });
}

export function personSchema(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Dr. Jitesh Kumar",
    jobTitle: "Founder & Senior Medical Education Consultant",
    worksFor: { "@id": ORG_ID },
    description: "Medical Doctor and Lead Educational Counselor guiding Indian students for MBBS study abroad admissions in NMC gazette compliant universities.",
    url: `${SITE_URL}/dr-jitesh-kumar/`,
    // /dr-jitesh-kumar/ is a real, on-site bio page (see data/pages/dr-jitesh-kumar.json)
    // and legitimately belongs here. Still TODO: add a real, independently
    // verifiable *external* profile (LinkedIn, a registered medical/education
    // council listing, etc.) once one exists — an on-site bio alone still
    // carries less trust weight with search/AI systems than third-party
    // corroboration. Do not fill this with a guessed or unverified URL.
    sameAs: [`${SITE_URL}/dr-jitesh-kumar/`]
  });
}

export function courseSchema(opts: { universityName: string; country: string; url: string }): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Course",
    name: `Bachelor of Medicine and Bachelor of Surgery (MBBS / MD) at ${opts.universityName}`,
    description: `6-Year English medium MBBS program at ${opts.universityName}, ${opts.country}. Fully compliant with NMC 2021 Gazette rules for Indian medical students.`,
    provider: {
      "@type": "CollegeOrUniversity",
      name: opts.universityName,
      sameAs: opts.url
    },
    educationalCredentialAwarded: "MD / MBBS Degree",
    hasCourseInstance: {
      "@type": "CourseInstance",
      "courseMode": "Full-time Onsite",
      "duration": "P6Y",
      "inLanguage": "en"
    }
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
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  });
}

