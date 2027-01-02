import type { NextConfig } from "next";
import { CRM_API_URL } from "./lib/crm-api";

const nextConfig: NextConfig = {
  trailingSlash: true,
  experimental: {
    webpackMemoryOptimizations: true,
  },
  async redirects() {
    return [
      // Canonical host is the apex domain (lib/seo.ts SITE_URL, every
      // canonical tag and the sitemap). Send www traffic there with a single
      // 301 so the two hostnames don't split indexing signals. (A Vercel
      // domain-level redirect, if configured, runs before this and wins.)
      // (trailingSlash is on, so emit the slash here to avoid a second hop.)
      {
        source: "/",
        has: [{ type: "host", value: "www.atlasmentor.com" }],
        destination: "https://atlasmentor.com/",
        statusCode: 301,
      },
      {
        // Files (robots.txt, sitemap.xml, images…) take no trailing slash.
        source: "/:file(.*\\.[A-Za-z0-9]+)",
        has: [{ type: "host", value: "www.atlasmentor.com" }],
        destination: "https://atlasmentor.com/:file",
        statusCode: 301,
      },
      {
        source: "/:path+",
        has: [{ type: "host", value: "www.atlasmentor.com" }],
        destination: "https://atlasmentor.com/:path+/",
        statusCode: 301,
      },
      // Old WordPress static front page — content now lives at the homepage.
      { source: "/atlas-mentor", destination: "/", permanent: true },
      // Old WordPress placeholder/event pages with no new-site equivalent.
      { source: "/sample-page", destination: "/", permanent: true },
      { source: "/seminar", destination: "/", permanent: true },
      // University no longer offered.
      { source: "/international-medical-university", destination: "/mbbs-university/kyrgyzstan/", permanent: true },
      // Old WordPress author archive pages.
      { source: "/author/:author", destination: "/", permanent: true },
    ];
  },
  async headers() {
    // Content-Security-Policy: allowlists only the third-party origins this
    // site actually loads (GTM, GA4, Microsoft Clarity, Ahrefs analytics,
    // Vercel Analytics/Speed Insights — the last two call same-origin
    // /_vercel/* paths so they need no extra entry here). 'unsafe-inline' on
    // script-src is required because Google Tag Manager's own snippet is an
    // inline <script>, and GTM can inject further inline tags configured in
    // its container at runtime; adopting a stricter nonce-based policy would
    // need those inline scripts wired through Next's nonce mechanism. If a
    // new analytics/marketing tag is added later, its domain needs adding
    // to connect-src/script-src here or the browser will silently block it.
    const isDev = process.env.NODE_ENV === "development";
    const csp = [
      "default-src 'self'",
      // Razorpay's payment-button script is embedded on the homepage; GTM,
      // Clarity, Ahrefs and the Meta Pixel are the analytics/tag scripts.
      // React's development build needs eval(); production never gets it.
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://analytics.ahrefs.com https://www.clarity.ms https://*.clarity.ms https://connect.facebook.net https://checkout.razorpay.com https://*.razorpay.com https://challenges.cloudflare.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      // GA4 beacons go to analytics.google.com and www.google.com (/g/collect)
      // as well as *.google-analytics.com. Note `*.analytics.google.com` does
      // NOT match the bare analytics.google.com host, and Google signals also
      // uses *.g.doubleclick.net and the regional Google domain (.co.in for
      // Indian visitors). Missing these silently dropped every GA4 hit from
      // 28 Sep 2026 until this fix. See Google's GA4 CSP guidance.
      `connect-src 'self' ${CRM_API_URL} https://*.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.google.com https://*.google.com https://*.google.co.in https://analytics.ahrefs.com https://www.clarity.ms https://*.clarity.ms https://connect.facebook.net https://www.facebook.com https://*.razorpay.com`,
      // YouTube testimonial videos (homepage), Razorpay's checkout frame and
      // the enquiry forms' Turnstile captcha.
      "frame-src https://www.googletagmanager.com https://www.youtube.com https://www.youtube-nocookie.com https://api.razorpay.com https://checkout.razorpay.com https://challenges.cloudflare.com",
      "media-src 'self' https:",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ');

    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      {
        // Content-hashed filename (scripts/combine_global_css.py) — safe to
        // cache forever since a content change always ships under a new hash.
        source: "/wp-content/combined-global-:hash([a-f0-9]+).css",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
