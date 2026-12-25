// Thin wrapper around gtag for GA4 custom events. Safe to call anywhere on
// the client: it no-ops during SSR and when GA isn't configured (no
// NEXT_PUBLIC_GA_MEASUREMENT_ID, so <GoogleAnalytics> never defines gtag).
//
// Never pass personal data (names, emails, phone numbers typed by the user,
// NEET marks) as event parameters — GA4's terms forbid PII.

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: 'event', eventName: string, params?: GtagParams) => void;
  }
}

export function trackEvent(eventName: string, params: GtagParams = {}): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, {
    page_path: window.location.pathname,
    ...params,
  });
}
