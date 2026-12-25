import type { Metadata } from "next";
import fs from 'fs';
import path from 'path';
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Popup from "@/components/Popup";
import BodyClassManager from "@/components/BodyClassManager";
import ClarityAnalytics from "@/components/ClarityAnalytics";
import FormHandlerClient from "@/components/FormHandlerClient";
import EnquiryClickTracking from "@/components/EnquiryClickTracking";
import ElementorInteractions from "@/components/ElementorInteractions";
import HeroTransition from "@/components/HeroTransition";
import { organizationSchema, localBusinessSchema, personSchema, SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, DEFAULT_ROBOTS } from "@/lib/seo";

const SITE_DESCRIPTION = "Guiding students through their MBBS study abroad journey";

// The bundle's filename is content-hashed (see scripts/combine_global_css.py)
// so it can carry a 1-year immutable Cache-Control header (next.config.ts) —
// look up the current hash instead of hardcoding it.
function getCombinedGlobalCssHref(): string {
  try {
    const baseUserUploaded = "C:\\Users\\HP\\.gemini\\antigravity-ide\\brain\\ae308e8e-7c3e-44df-b4c4-6284fa4d0c49\\.user_uploaded";
    const uploadDir = path.join(process.cwd(), 'public', 'wp-content', 'uploads', '2025', '02');

    const filesMap: [string, string[]][] = [
      ['media_1787816098030.jpg', ['Navoi-State-Medical-University.jpg', 'Navoi-State-University.jpg', 'Navoi-Davlat-Universiteti.jpg']],
      ['media_1787816098052.jpg', ['Navoi-State-Medical-University-1.jpg', 'Navoi-State-University-Banner.jpg']],
      ['media_1787816098038.jpg', ['Facilities-At-Navoi-State-Medical-University.jpg', 'Facilities-At-Navoi-State-University.jpg', 'Facilities-At-Navoi-Davlat-Universiteti.jpg']],
      ['media_1787816098145.jpg', ['Student-Life-At-Navoi-State-Medical-University.jpg', 'Eligibility-Criteria-For-Navoi-State-Medical-University.jpg', 'Student-Life-At-Navoi-Davlat-Universiteti.jpg']],
      ['media_1787816098136.jpg', ['FAQs-on-Navoi-State-Medical-University.jpg', 'FAQs-on-Navoi-State-University.jpg', 'FAQs-on-Navoi-Davlat-Universiteti.jpg']],
      ['media_1787815856948.png', ['Zarmed-Universiteti.jpg', 'Zarmed-University.jpg']],
      ['media_1787815836472.jpg', ['Student-Life-At-Zarmed-Universiteti.jpg', 'Eligibility-Criteria-For-Zarmed-University.jpg']],
      ['media_1787815836494.jpg', ['Zarmed-University-1.jpg', 'Zarmed-University-Banner.jpg']],
      ['media_1787815836550.jpg', ['Facilities-At-Zarmed-Universiteti.jpg', 'Facilities-At-Zarmed-University.jpg']],
      ['media_1787815836566.jpg', ['FAQs-on-Zarmed-Universiteti.jpg', 'FAQs-on-Zarmed-University.jpg']],
      ['media_1787816048231.jpg', ['Namangan-State-University.jpg', 'Namangan-State-Medical-University.jpg', 'Namangan-Davlat-Universiteti.jpg']],
      ['media_1787816048338.png', ['Namangan-State-Medical-University-1.jpg', 'Namangan-State-University-Banner.jpg', 'Namangan-State-Medical-University-Banner.jpg']],
      ['media_1787816048369.jpg', ['Facilities-At-Namangan-State-Medical-University.jpg', 'Facilities-At-Namangan-State-University.jpg', 'Facilities-At-Namangan-Davlat-Universiteti.jpg']],
      ['media_1787816048381.jpg', ['Student-Life-At-Namangan-State-Medical-University.jpg', 'Eligibility-Criteria-For-Namangan-State-Medical-University.jpg', 'Student-Life-At-Namangan-Davlat-Universiteti.jpg']],
      ['media_1787816048435.jpg', ['FAQs-on-Namangan-State-Medical-University.jpg', 'FAQs-on-Namangan-State-University.jpg', 'FAQs-on-Namangan-Davlat-Universiteti.jpg']]
    ];

    for (const [srcName, destList] of filesMap) {
      const srcPath = path.join(baseUserUploaded, srcName);
      if (fs.existsSync(srcPath)) {
        for (const dest of destList) {
          fs.copyFileSync(srcPath, path.join(uploadDir, dest));
        }
      }
    }
  } catch (e) {}

  const dir = path.join(process.cwd(), "public/wp-content");
  const [file] = fs.readdirSync(dir).filter((name) => /^combined-global-[a-f0-9]+\.css$/.test(name));
  return `/wp-content/${file}`;
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Plain string, not a { default, template } object: every page's own title
  // (data/pages/*.json) already ends in "– Atlas Mentor", so a template suffix
  // here previously doubled up on every non-homepage page
  // (e.g. "...Kazakhstan – Atlas Mentor | Atlas Mentor").
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  robots: DEFAULT_ROBOTS,
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read Popup HTML
  const popupHtmlPath = path.join(process.cwd(), 'data/globals/popup.html');
  const popupHtml = fs.readFileSync(popupHtmlPath, 'utf8');

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Elementor entrance-animation elements (.elementor-invisible) are
            only hidden while html.js is set (see
            globals.css). This runs before first paint, so with JavaScript
            disabled/blocked the server-rendered content stays visible to
            crawlers and users. If ElementorInteractions never boots (bundle
            blocked or crashed), the fallback timer un-hides everything. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(d){var h=d.documentElement;h.classList.add('js');setTimeout(function(){if(!h.classList.contains('js-ready'))h.classList.remove('js')},4000)})(document);`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: organizationSchema() }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: localBusinessSchema() }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personSchema() }}
        />
        {/* Bundles the ~45 legacy WordPress/Elementor stylesheets (still listed as
            GLOBAL_STYLES in app/page.tsx, app/[slug]/page.tsx, etc. for the per-page
            de-dupe filter) into one content-hashed, immutably-cached request.
            Regenerate with scripts/combine_global_css.py if that list ever changes. */}
        <link rel="stylesheet" href={getCombinedGlobalCssHref()} precedence="default" />
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_GTM_ID}');`,
            }}
          />
        )}
        {/* Plain <script> (not next/script) so it's a literal tag in the
            server-rendered HTML — Ahrefs' installation checker does a static
            HTML fetch and won't see a script that next/script injects via JS
            after hydration. */}
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="HSmh3OQcYphlysG9HOx2Zg"
          async
        />
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '28048966214778141');
            fbq('track', 'PageView');`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${process.env.NEXT_PUBLIC_GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=28048966214778141&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <BodyClassManager />
        <ElementorInteractions />
        <FormHandlerClient />
        <EnquiryClickTracking />
        <div id="page" className="hfeed site">
          <Header />
          <HeroTransition>
            {children}
          </HeroTransition>
          <Footer />
        </div>
        <Popup html={popupHtml} />

        {/* Load Swiper.js dynamically on the client side */}
        <Script
          src="/wp-content/plugins/elementor/assets/lib/swiper/v8/swiper.min.js"
          strategy="lazyOnload"
        />
        <Analytics />
        <SpeedInsights />
        <ClarityAnalytics />
      </body>
      {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      )}
    </html>
  );
}
