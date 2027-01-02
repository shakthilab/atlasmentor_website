import fs from 'fs';
import { preload } from 'react-dom';
import { findHeroBackground } from '@/lib/hero';
import path from 'path';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  buildPageMetadata,
  SITE_URL,
  COUNTRY_NAMES,
  COUNTRY_SLUGS,
  parseUniversityTitle,
  collegeSchema,
  courseSchema,
  extractAccordionFAQs,
  faqPageSchema,
  articleSchema,
  feeTableItemListSchema,
  ORG_ID,
  WEBSITE_ID,
  type BreadcrumbItem,
} from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CountryHero from '@/components/CountryHero';
import CountrySummarySection from '@/components/CountrySummarySection';
import CountryAdvantagesSection from '@/components/CountryAdvantagesSection';
import CountryLoanSection from '@/components/CountryLoanSection';
import CountryFaqSection from '@/components/CountryFaqSection';
import CountryEligibilitySection, {
  RUSSIA_ELIGIBILITY_CARDS,
  VIETNAM_ELIGIBILITY_CARDS,
} from '@/components/CountryEligibilitySection';
import CountryAboutSection from '@/components/CountryAboutSection';
import CountryAdmissionSection from '@/components/CountryAdmissionSection';
import CountrySyllabusSection from '@/components/CountrySyllabusSection';
import CountrySafetySection from '@/components/CountrySafetySection';
import RichHtml from '@/components/RichHtml';
import UniversityLinks from '@/components/UniversityLinks';
import GuideLinks from '@/components/GuideLinks';
import {
  COUNTRY_ABOUT_DATA,
  COUNTRY_SAFETY_DATA,
  extractCountryPageParts,
  getCountryHeroMeta,
  getCountryQuickFactsAndFees,
} from '@/lib/countries';

const GLOBAL_STYLES = [
  "/wp-content/plugins/metronet-profile-picture/dist/blocks.style.build.css",
  "/wp-content/plugins/menu-image/includes/css/menu-image.css",
  "/wp-includes/css/dashicons.min.css",
  "/wp-content/themes/hello-elementor/style.min.css",
  "/wp-content/themes/hello-elementor/theme.min.css",
  "/wp-content/plugins/elementor/assets/css/frontend.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-icon-list.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-social-icons.min.css",
  "/wp-content/plugins/elementor/assets/css/conditionals/apple-webkit.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-image.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-nav-menu.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-heading.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-form.min.css",
  "/wp-content/plugins/pro-elements/assets/css/conditionals/popup.min.css",
  "/wp-content/uploads/elementor/css/post-9.css",
  "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInUp.min.css",
  "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInLeft.min.css",
  "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInRight.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-divider.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-video.min.css",
  "/wp-content/plugins/elementor/assets/css/widget-icon-box.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-blockquote.min.css",
  "/wp-content/plugins/elementor/assets/lib/animations/styles/e-animation-float.min.css",
  "/wp-content/plugins/elementor/assets/lib/swiper/v8/css/swiper.min.css",
  "/wp-content/plugins/elementor/assets/css/conditionals/e-swiper.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-testimonial-carousel.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-carousel-module-base.min.css",
  "/wp-content/uploads/elementor/css/post-61.css",
  "/wp-content/uploads/elementor/css/post-64.css",
  "/wp-content/uploads/elementor/css/post-664.css",
  "/wp-content/plugins/elementskit-lite/widgets/init/assets/css/widget-styles.css",
  "/wp-content/plugins/elementskit-lite/widgets/init/assets/css/responsive.css",
  "/wp-content/uploads/elementor/google-fonts/css/montserrat.css",
  "/wp-content/uploads/elementor/google-fonts/css/raleway.css",
  "/wp-content/uploads/elementor/google-fonts/css/roboto.css",
  "/wp-content/plugins/elementskit-lite/modules/elementskit-icon-pack/assets/css/ekiticons.css",
  "/wp-content/plugins/elementor/assets/css/widget-image-box.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-post-info.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-share-buttons.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-author-box.min.css",
  "/wp-content/plugins/pro-elements/assets/css/widget-posts.min.css",
  "/wp-content/plugins/pro-elements/assets/css/modules/sticky.min.css",
  "/wp-content/uploads/elementor/css/post-370.css",
  "/wp-content/uploads/elementor/css/post-1585.css",
  "/wp-content/uploads/elementor/google-fonts/css/opensans.css"
];

function getPageData(slug: string | undefined) {
  if (!slug) return null;
  const safeSlug = slug.replace(/\.\./g, '');
  const filePath = path.join(process.cwd(), 'data/pages', `${safeSlug}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const fileContent = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContent);
}

export async function generateStaticParams() {
  const pagesDir = path.join(process.cwd(), 'data/pages');
  if (!fs.existsSync(pagesDir)) return [];

  const files = fs.readdirSync(pagesDir);
  const params = [];

  for (const file of files) {
    if (file.endsWith('.json') && file !== 'index.json') {
      const slug = file.replace('.json', '');
      params.push({ slug });
    }
  }

  return params;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = getPageData(slug);
  return buildPageMetadata(data, `/${slug}`);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  if (!slug) {
    notFound();
  }

  const data = getPageData(slug);

  if (!data) {
    notFound();
  }

  // Filter page-specific stylesheets
  const pageStyles = (data.stylesheets || []).filter(
    (href: string) => !GLOBAL_STYLES.includes(href)
  );
  const canonical = data.canonical || `${SITE_URL}/${slug}/`;
  const university = parseUniversityTitle(data.title || '');
  const studyMatch = slug.match(/^study-mbbs-in-(.+)-for-indian-students$/);
  const studyCountrySlug = studyMatch ? studyMatch[1] : undefined;
  const studyCountry = studyCountrySlug ? COUNTRY_NAMES[studyCountrySlug] : undefined;
  const countryHeroMeta = studyCountrySlug ? getCountryHeroMeta(studyCountrySlug) : null;

  // Preload the hero's CSS background only on pages not using CountryHero's
  // <Image preload />, to avoid double-preloading the old baked-text banner.
  if (!countryHeroMeta) {
    const heroBg = findHeroBackground(data.body, data.stylesheets || []);
    if (heroBg) preload(heroBg, { as: 'image', fetchPriority: 'high' });
  }

  // Process paths in body content
  const rawProcessedBody = data.body
    .replace(/(?:\.\.\/)+wp-content\//g, '/wp-content/')
    .replace(/(?:\.\.\/)+wp-includes\//g, '/wp-includes/')
    .replace(/https:\/\/atlasmentor\.com\/wp-content\//g, '/wp-content/')
    .replace(/https:\/\/atlasmentor\.com\/wp-includes\//g, '/wp-includes/');

  const countryParts = countryHeroMeta && studyCountrySlug
    ? extractCountryPageParts(rawProcessedBody, studyCountrySlug)
    : null;
  const aboutData = studyCountrySlug ? COUNTRY_ABOUT_DATA[studyCountrySlug] : undefined;
  const safetyData = studyCountrySlug ? COUNTRY_SAFETY_DATA[studyCountrySlug] : undefined;

  const breadcrumbItems: BreadcrumbItem[] = (() => {
    const home: BreadcrumbItem = { name: 'Home', url: `${SITE_URL}/` };

    if (slug === 'contact-us') {
      return [home, { name: 'Contact Us', url: canonical }];
    }

    if (slug === 'about') {
      return [home, { name: 'About Atlas Mentor', url: canonical }];
    }

    if (slug === 'mbbs-abroad') {
      return [home, { name: 'MBBS Abroad', url: canonical }];
    }

    const studyMatch = slug.match(/^study-mbbs-in-(.+)-for-indian-students$/);
    const studyCountry = studyMatch ? COUNTRY_NAMES[studyMatch[1]] : undefined;
    if (studyCountry) {
      return [
        home,
        { name: 'MBBS Abroad', url: `${SITE_URL}/mbbs-abroad/` },
        { name: `MBBS in ${studyCountry}`, url: canonical },
      ];
    }

    if (university) {
      const countrySlug = COUNTRY_SLUGS[university.country];
      return [
        home,
        { name: 'MBBS Abroad', url: `${SITE_URL}/mbbs-abroad/` },
        { name: `MBBS Universities in ${university.country}`, url: `${SITE_URL}/mbbs-university/${countrySlug}/` },
        { name: university.name, url: canonical },
      ];
    }

    return [home];
  })();

  const universitySchema = university
    ? collegeSchema({ name: university.name, country: university.country, url: canonical, description: data.description })
    : null;
  const mbbsCourseSchema = university
    ? courseSchema({ universityName: university.name, country: university.country, url: canonical })
    : null;
  const faqs = extractAccordionFAQs(data.body);
  const faqSchema = faqPageSchema(faqs);
  // /about/ describes the organisation itself: mark it as an AboutPage whose
  // subject is the site-wide #organization entity (see siteGraphSchema()).
  const aboutPageSchema = slug === 'about'
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: data.title,
        description: data.description,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        mainEntity: { '@id': ORG_ID },
      })
    : null;
  const guideArticleSchema = (studyCountry || university)
    ? articleSchema({ headline: data.title || `MBBS in ${studyCountry}`, url: canonical })
    : null;
  const countrySummary = studyCountrySlug
    ? getCountryQuickFactsAndFees(studyCountrySlug)
    : null;

  const feeListSchema = countrySummary
    ? feeTableItemListSchema(
        countrySummary.feeRows.map((r) => ({
          name: r.name,
          url: `${SITE_URL}${r.url}`,
          fee: r.fee,
        })),
        `MBBS Universities in ${studyCountry} by Fee`
      )
    : null;

  return (
    <main className="single-post">
      {countryHeroMeta ? (
        <CountryHero
          meta={countryHeroMeta}
          variant="guide"
          breadcrumbs={breadcrumbItems}
        />
      ) : (
        <Breadcrumbs items={breadcrumbItems} />
      )}

      {/* Page specific stylesheets hoisted to head with precedence for React resource management */}
      {pageStyles.map((href: string) => (
        <link rel="stylesheet" href={href} key={href} precedence="default" />
      ))}

      {/* Structured Schemas */}
      {data.schemas && data.schemas.map((schemaStr: string, idx: number) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaStr }}
        />
      ))}
      {universitySchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: universitySchema }} />
      )}
      {mbbsCourseSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: mbbsCourseSchema }} />
      )}
      {guideArticleSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideArticleSchema }} />
      )}
      {feeListSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: feeListSchema }} />
      )}
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
      )}
      {aboutPageSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: aboutPageSchema }} />
      )}

      {/* Uniform 12-part country guide order across all 7 countries:
          1. About  2. Advantages  3. Quick Facts  4. Fee Structure
          5. Eligibility  6. Universities  7. Student Safety
          8. Validity / NEET / Scholarships & Challenges
          9. Loan  10. FAQ  11. University Directory  12. Essential Reading */}
      {countryHeroMeta && studyCountry && studyCountrySlug && countrySummary && countryParts ? (
        <>
          {aboutData && <CountryAboutSection country={studyCountry} data={aboutData} />}

          <CountryAdvantagesSection country={studyCountry} countrySlug={studyCountrySlug} />

          <CountrySummarySection
            country={studyCountry}
            countrySlug={studyCountrySlug}
            variant="guide"
            facts={countrySummary.facts}
            feesHeading={countrySummary.feesHeading}
            feeRows={countrySummary.feeRows}
            showFacts
            showFees={false}
            showFooterCta={false}
          />

          <CountrySummarySection
            country={studyCountry}
            countrySlug={studyCountrySlug}
            variant="guide"
            facts={countrySummary.facts}
            feesHeading={countrySummary.feesHeading}
            feeRows={countrySummary.feeRows}
            showFacts={false}
            showFees
            showFooterCta
          />

          {studyCountrySlug === 'russia' ? (
            <CountryEligibilitySection
              country={studyCountry}
              cards={RUSSIA_ELIGIBILITY_CARDS}
            />
          ) : studyCountrySlug === 'vietnam' ? (
            <CountryEligibilitySection
              country={studyCountry}
              cards={VIETNAM_ELIGIBILITY_CARDS}
            />
          ) : (
            countryParts.eligibilityHtml && (
              <div className="am-country-body">
                <RichHtml html={countryParts.eligibilityHtml} prioritizeFirstImage={false} />
              </div>
            )
          )}

          {countryParts.universitiesHtml && (
            <div className="am-country-body">
              <RichHtml html={countryParts.universitiesHtml} prioritizeFirstImage={false} />
            </div>
          )}

          <CountryAdmissionSection country={studyCountry} countrySlug={studyCountrySlug} />

          <CountrySyllabusSection country={studyCountry} countrySlug={studyCountrySlug} />

          {safetyData && <CountrySafetySection country={studyCountry} data={safetyData} />}

          {countryParts.validityHtml && (
            <div className="am-country-body">
              <RichHtml html={countryParts.validityHtml} prioritizeFirstImage={false} />
            </div>
          )}

          <CountryLoanSection
            country={studyCountry}
            scholarshipNote={countryHeroMeta.scholarshipNote}
          />

          <CountryFaqSection
            country={studyCountry}
            countrySlug={studyCountrySlug}
            faqs={faqs}
          />
        </>
      ) : (
        <RichHtml html={rawProcessedBody} prioritizeFirstImage />
      )}

      {/* Generated sibling links, so every university (including ones added
          after the scraped "related posts" lists were frozen) is reachable. */}
      {university && <UniversityLinks country={university.country} excludeSlug={slug} />}
      {!university && studyCountry && (
        <UniversityLinks country={studyCountry} heading={`MBBS Universities in ${studyCountry}`} />
      )}
      {(university || studyCountry || slug === 'mbbs-abroad') && (
        <GuideLinks country={university?.country || studyCountry} />
      )}
    </main>
  );
}
