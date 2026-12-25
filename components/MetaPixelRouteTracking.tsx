'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { META_PIXEL_ID } from '@/lib/meta-pixel';

// Sends a Meta Pixel PageView for each client-side route change.
//
// The Pixel's own history tracking is turned off in the layout snippet
// (fbq.disablePushState) because it fires on pushState, before Next has
// applied the new page's <title>, so every route-change PageView carried the
// previous page's title. Here we wait for the title to change (or give up
// after MAX_WAIT_MS, for pages that share a title) and then track.
// The first PageView of a visit comes from the inline snippet, not from here.
// trackSingle, not track: the Pixel silently drops a second
// fbq('track', 'PageView') within one page load.

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const POLL_MS = 50;
const MAX_WAIT_MS = 1000;

export default function MetaPixelRouteTracking() {
  const pathname = usePathname();
  const lastTracked = useRef(pathname);
  const lastTitle = useRef<string | null>(null);

  useEffect(() => {
    if (lastTitle.current === null) lastTitle.current = document.title;
    if (pathname === lastTracked.current) return;
    lastTracked.current = pathname;

    const previousTitle = lastTitle.current;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const titleChanged = document.title !== previousTitle;
      if (!titleChanged && Date.now() - started < MAX_WAIT_MS) return;
      window.clearInterval(timer);
      lastTitle.current = document.title;
      if (typeof window.fbq === 'function') window.fbq('trackSingle', META_PIXEL_ID, 'PageView');
    }, POLL_MS);

    return () => window.clearInterval(timer);
  }, [pathname]);

  return null;
}
