'use client';

import { useEffect } from 'react';
import { crmField } from '@/lib/crm-leads';
import { linkUniversityToCountry, loadCountryOptions } from '@/lib/website-options';
import { mountTurnstile } from '@/lib/turnstile';

// Fills the country and university lists in every enquiry form (page, footer and
// popup), and shows the captcha once the visitor starts filling one in. Done on the DOM because the forms are saved
// HTML, and only when a form comes near the screen: the footer form is on every
// page, and most visits never reach it.
// input: autofill without a tap. submit: nothing else started it.
const STARTS = ['focusin', 'pointerdown', 'input', 'submit'] as const;

function mountTurnstileOnStart(form: HTMLFormElement): () => void {
  let unmount: (() => void) | undefined;
  const stop = () => STARTS.forEach((type) => form.removeEventListener(type, start));
  const start = (e?: Event) => {
    // Pressing Submit must not show the captcha yet: it would push the button
    // from under the pointer, and the browser would drop the click.
    if (e && e.type !== 'submit' && (e.target as Element).closest('button')) return;
    stop();
    unmount = mountTurnstile(form);
  };
  STARTS.forEach((type) => form.addEventListener(type, start));
  // A field was already in use before the page's script was ready.
  const active = document.activeElement;
  if (active && form.contains(active) && !active.closest('button')) start();
  return () => {
    stop();
    unmount?.();
  };
}

function setUp(form: HTMLFormElement): () => void {
  const country = crmField<HTMLSelectElement>(form, 'country');
  const university = crmField<HTMLSelectElement>(form, 'university');
  let unlink: (() => void) | undefined;
  let removed = false;
  if (country) {
    // Linked first, so a country picked before the list arrives already works.
    if (university) unlink = linkUniversityToCountry(country, university);
    loadCountryOptions(country).then(() => {
      // The list may no longer hold the country picked meanwhile.
      if (!removed) country.dispatchEvent(new Event('change'));
    });
  }
  const unmountTurnstile = mountTurnstileOnStart(form);
  return () => {
    removed = true;
    unlink?.();
    unmountTurnstile();
  };
}

export default function EnquiryForms() {
  useEffect(() => {
    // Every form found so far; the cleanup once it is set up.
    const forms = new Map<HTMLFormElement, (() => void) | null>();

    const nearScreen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        nearScreen.unobserve(target);
        const form = target as HTMLFormElement;
        if (forms.get(form) === null) forms.set(form, setUp(form));
      }
    }, { rootMargin: '400px' });

    const scan = () => {
      for (const [form, cleanup] of forms) {
        if (form.isConnected) continue;
        nearScreen.unobserve(form);
        cleanup?.();
        forms.delete(form);
      }
      document.querySelectorAll<HTMLFormElement>('form.elementor-form').forEach((form) => {
        if (forms.has(form)) return;
        forms.set(form, null);
        nearScreen.observe(form);
      });
    };

    // Forms come and go with client-side navigation and the popup.
    let scheduled = 0;
    const changes = new MutationObserver(() => {
      if (!scheduled) scheduled = requestAnimationFrame(() => { scheduled = 0; scan(); });
    });
    changes.observe(document.body, { childList: true, subtree: true });
    scan();

    return () => {
      changes.disconnect();
      nearScreen.disconnect();
      cancelAnimationFrame(scheduled);
      for (const cleanup of forms.values()) cleanup?.();
    };
  }, []);

  return null;
}
