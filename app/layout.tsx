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
import WhatsAppButton from "@/components/WhatsAppButton";
import BodyClassManager from "@/components/BodyClassManager";
import ClarityAnalytics from "@/components/ClarityAnalytics";
import FormHandlerClient from "@/components/FormHandlerClient";
import EnquiryForms from "@/components/EnquiryForms";
import EnquiryClickTracking from "@/components/EnquiryClickTracking";
import MetaPixelRouteTracking from "@/components/MetaPixelRouteTracking";
import { META_PIXEL_HOSTS, META_PIXEL_ID } from "@/lib/meta-pixel";
import ElementorInteractions from "@/components/ElementorInteractions";
import HeroTransition from "@/components/HeroTransition";
import { siteGraphSchema, SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, DEFAULT_ROBOTS } from "@/lib/seo";

const SITE_DESCRIPTION = "Guiding students through their MBBS study abroad journey";

// The bundle's filename is content-hashed (see scripts/combine_global_css.py)
// so it can carry a 1-year immutable Cache-Control header (next.config.ts) —
// look up the current hash instead of hardcoding it.
function getCombinedGlobalCssHref(): string {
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
        {/* Site-wide entities (Organization, WebSite, Person) as one @graph,
            each declared once. See siteGraphSchema() in lib/seo.ts. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: siteGraphSchema() }}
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
        {/* Ahrefs Web Analytics is loaded only by its tag in the GTM container
            (GTM-KCZLFLZX). Do not add a second copy here: analytics.js refuses
            to run twice, and the copy that runs first wins. */}
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `if(${META_PIXEL_HOSTS}.test(location.hostname)){!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq.disablePushState = true;
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');}`,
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
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <BodyClassManager />
        <ElementorInteractions />
        <FormHandlerClient />
        <EnquiryForms />
        <EnquiryClickTracking />
        {/* Route-change PageViews; the Pixel's own pushState tracking is off (see snippet). */}
        <MetaPixelRouteTracking />
        <div id="page" className="hfeed site">
          <Header />
          <HeroTransition>
            {children}
          </HeroTransition>
          <Footer />
        </div>
        <WhatsAppButton />
        <Popup html={popupHtml} />

        {/* Load Swiper.js dynamically on the client side */}
        <Script
          src="/wp-content/plugins/elementor/assets/lib/swiper/v8/swiper.min.js"
          strategy="lazyOnload"
        />
        <Analytics />
        <SpeedInsights />
        <ClarityAnalytics />
        {/* The only GA4 install: gtag.js via @next/third-parties. The GTM
            container (NEXT_PUBLIC_GTM_ID) holds no GA4 tag, so page views are
            not double-counted. Client-side route changes are counted by GA4
            enhanced measurement ("page changes based on browser history
            events"), so no manual page_view is sent here. Rendered inside
            <body>; it previously sat after </body>, which is invalid HTML. */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
      </body>
    </html>
  );
}
