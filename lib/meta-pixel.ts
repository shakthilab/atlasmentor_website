// Meta Pixel ID, shared by the inline snippet in app/layout.tsx, the
// route-change tracker in components/MetaPixelRouteTracking.tsx and the
// Conversions API (lib/meta-capi.ts).
export const META_PIXEL_ID = '28048966214778141';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

// The browser's Lead event, for an enquiry that was saved. lib/meta-capi.ts
// sends the same event from the server with the same ID, and Meta counts the two
// once. Real site only: enquiries on localhost or a preview are not leads.
// trackSingle, as in MetaPixelRouteTracking: a second track() may be dropped.
export function trackMetaLead(leadId: string, form: string): void {
  if (!/(^|\.)atlasmentor\.com$/.test(window.location.hostname)) return;
  window.fbq?.('trackSingle', META_PIXEL_ID, 'Lead', { content_name: form }, { eventID: leadId });
}
