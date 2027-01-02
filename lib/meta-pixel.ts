// Meta Pixel ID, shared by the inline snippet in app/layout.tsx, the
// route-change tracker in components/MetaPixelRouteTracking.tsx and the
// Conversions API (lib/meta-capi.ts).
export const META_PIXEL_ID = '28048966214778141';

// The Pixel runs on the real site only, so that localhost and preview visits
// don't count as visitors or leads. Also inlined in the layout's snippet.
export const META_PIXEL_HOSTS = /(^|\.)atlasmentor\.com$/;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

// The browser's Lead event, for an enquiry that was saved. lib/meta-capi.ts
// sends the same event from the server with the same ID, and Meta counts the two
// once.
// trackSingle, as in MetaPixelRouteTracking: a second track() may be dropped.
export function trackMetaLead(leadId: string, form: string): void {
  if (!META_PIXEL_HOSTS.test(window.location.hostname)) return;
  window.fbq?.('trackSingle', META_PIXEL_ID, 'Lead', { content_name: form }, { eventID: leadId });
}
