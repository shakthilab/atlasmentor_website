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
  extractAccordionFAQs,
  faqPageSchema,
  feeTableItemListSchema,
  type BreadcrumbItem,
} from '@/lib/seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CountryHero from '@/components/CountryHero';
import CountrySummarySection from '@/components/CountrySummarySection';
import RichHtml from '@/components/RichHtml';
import GuideLinks from '@/components/GuideLinks';
import UniversityLinks, { getAllUniversities } from '@/components/UniversityLinks';
import {
  getCountryHeroMeta,
  getCountryQuickFactsAndFees,
  splitLegacyCountryHero,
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

function getCountryData(country: string | undefined) {
  if (!country) return null;
  const safeCountry = country.replace(/\.\./g, '');
  const filePath = path.join(process.cwd(), 'data/pages/mbbs-university', `${safeCountry}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const fileContent = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContent);
}

export async function generateStaticParams() {
  const categoryDir = path.join(process.cwd(), 'data/pages/mbbs-university');
  if (!fs.existsSync(categoryDir)) return [];

  const files = fs.readdirSync(categoryDir);
  const params = [];

  for (const file of files) {
    if (file.endsWith('.json')) {
      const country = file.replace('.json', '');
      params.push({ country });
    }
  }

  return params;
}

interface CountryProps {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: CountryProps): Promise<Metadata> {
  const { country } = await params;
  const data = getCountryData(country);
  return buildPageMetadata(data, `/mbbs-university/${country}`);
}

export default async function CountryPage({ params }: CountryProps) {
  const { country } = await params;
  if (!country) {
    notFound();
  }

  const data = getCountryData(country);

  if (!data) {
    notFound();
  }

  // Filter page-specific stylesheets
  const pageStyles = (data.stylesheets || []).filter(
    (href: string) => !GLOBAL_STYLES.includes(href)
  );
  const countryHeroMeta = getCountryHeroMeta(country);

  // Preload the legacy hero's CSS background only on pages that don't use
  // the new CountryHero <Image preload /> (avoids double-preloading LCP images).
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

  const processedBody = countryHeroMeta
    ? splitLegacyCountryHero(rawProcessedBody, 'hub').bodyHtml
    : rawProcessedBody;

  const canonical = data.canonical || `${SITE_URL}/mbbs-university/${country}/`;
  const countryName = COUNTRY_NAMES[country] || country;
  const universityCount = getAllUniversities().filter((u) => u.country === countryName).length;
  const breadcrumbItems: BreadcrumbItem[] = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'MBBS Abroad', url: `${SITE_URL}/mbbs-abroad/` },
    { name: `MBBS Universities in ${countryName}`, url: canonical },
  ];

  const faqSchema = faqPageSchema(extractAccordionFAQs(data.body));
  const countrySummary = countryHeroMeta ? getCountryQuickFactsAndFees(country) : null;
  const feeListSchema = countrySummary
    ? feeTableItemListSchema(
        countrySummary.feeRows.map((r) => ({
          name: r.name,
          url: `${SITE_URL}${r.url}`,
          fee: r.fee,
        })),
        `MBBS Universities in ${countryName} by Fee`
      )
    : null;

  return (
    <main>
      {countryHeroMeta ? (
        <CountryHero
          meta={countryHeroMeta}
          variant="hub"
          breadcrumbs={breadcrumbItems}
          universityCount={universityCount}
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
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
      )}
      {feeListSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: feeListSchema }} />
      )}

      {/* Professional Quick Facts & standardized 2027 Fee Comparison */}
      {countryHeroMeta && countrySummary && (
        <CountrySummarySection
          country={countryName}
          countrySlug={country}
          variant="hub"
          facts={countrySummary.facts}
          feesHeading={countrySummary.feesHeading}
          feeRows={countrySummary.feeRows}
        />
      )}

      {/* Page Content */}
      <div className={countryHeroMeta ? "am-country-body" : undefined}>
        <RichHtml html={processedBody} prioritizeFirstImage={!countryHeroMeta} />
      </div>

      {/* Complete, generated list — the hub's own cards predate several
          university pages (e.g. Siberian, Tver, Ural in Russia). */}
      <UniversityLinks country={countryName} heading={`All MBBS Universities in ${countryName} on Atlas Mentor`} />
      <GuideLinks country={countryName} />
    </main>
  );
}
