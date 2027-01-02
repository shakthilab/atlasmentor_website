'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

// Sends GA4 events for enquiry-intent link clicks anywhere on the site
// (header, footer, floating buttons and links inside CMS/RichHtml content).
// One delegated listener covers links rendered after hydration too.
//   whatsapp_click — wa.me, api.whatsapp.com, web.whatsapp.com, whatsapp://
//   phone_click    — tel:
//   email_click    — mailto:
// Mark these as key events in GA4 Admin → Events.

function classify(href: string): 'whatsapp_click' | 'phone_click' | 'email_click' | null {
  const h = href.trim().toLowerCase();
  if (h.startsWith('tel:')) return 'phone_click';
  if (h.startsWith('mailto:')) return 'email_click';
  if (
    h.startsWith('whatsapp:') ||
    /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\//.test(h)
  ) {
    return 'whatsapp_click';
  }
  return null;
}

function linkLocation(el: Element): string {
  if (el.closest('[data-floating-whatsapp]')) return 'floating';
  if (el.closest('header, #masthead, .site-header, .elementor-location-header')) return 'header';
  if (el.closest('footer, #colophon, .site-footer, .elementor-location-footer')) return 'footer';
  if (el.closest('[role="dialog"], .elementor-popup-modal, .dialog-widget')) return 'popup';
  return 'content';
}

export default function EnquiryClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const eventName = classify(href);
      if (!eventName) return;

      trackEvent(eventName, {
        // The destination is Atlas Mentor's own published number/address,
        // so it is not visitor PII; query strings (prefilled WhatsApp text)
        // are dropped.
        link_url: href.split('?')[0],
        link_text: (anchor.textContent || anchor.getAttribute('aria-label') || '').trim().slice(0, 100),
        link_location: linkLocation(anchor),
      });
    };

    // Capture phase so the event fires even if another handler stops
    // propagation or the link navigates the page away immediately.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
