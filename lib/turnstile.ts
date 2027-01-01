// Cloudflare Turnstile (captcha) for the popup form. The token it makes is checked
// by the CRM API, which holds the matching secret key. Its origin must stay in
// script-src and frame-src in next.config.ts.
// The site key is public; NEXT_PUBLIC_TURNSTILE_SITE_KEY replaces it for local
// testing. The widget's action and hostname are checked by the API too.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAHMKWDfE7g_9KfEW';
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// Name of the hidden input Turnstile adds to the form it is rendered in.
export const TURNSTILE_FIELD = 'cf-turnstile-response';
export const turnstileEnabled = SITE_KEY !== '';

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let script: Promise<TurnstileApi> | null = null;
const widgets = new WeakMap<HTMLFormElement, string>();

function loadScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  script ??= new Promise<TurnstileApi>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = SCRIPT_URL;
    el.async = true;
    el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
    el.onerror = () => {
      el.remove();
      reject(new Error('turnstile blocked'));
    };
    document.head.appendChild(el);
  }).catch((e) => {
    script = null; // let the next opening of the popup try again
    throw e;
  });
  return script;
}

// Shows the widget in the form's [data-turnstile] element. Returns a cleanup.
export function mountTurnstile(form: HTMLFormElement): () => void {
  const container = form.querySelector<HTMLElement>('[data-turnstile]');
  if (!turnstileEnabled || !container) return () => {};
  let cancelled = false;
  let widgetId: string | undefined;
  loadScript()
    .then((api) => {
      if (cancelled) return;
      widgetId = api.render(container, {
        sitekey: SITE_KEY,
        action: 'website-lead',
        theme: 'light',
        // "flexible" needs 300px; narrower phones get the compact one.
        size: container.clientWidth >= 300 ? 'flexible' : 'compact',
      });
      if (widgetId) widgets.set(form, widgetId);
    })
    .catch(() => {
      // Blocked or offline: submitting then explains how else to reach us.
    });
  return () => {
    cancelled = true;
    if (widgetId) window.turnstile?.remove(widgetId);
    widgets.delete(form);
  };
}

// A token works once, so every attempt that used one needs a new one.
export function resetTurnstile(form: HTMLFormElement): void {
  const widgetId = widgets.get(form);
  if (widgetId) window.turnstile?.reset(widgetId);
}
