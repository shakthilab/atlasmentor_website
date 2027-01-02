// Cloudflare Turnstile (captcha) for the enquiry forms. The token it makes is checked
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
// Forms whose widget could not load (blocked or offline): no token will come.
const failed = new WeakSet<HTMLFormElement>();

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
    script = null; // let the next form try again
    throw e;
  });
  return script;
}

// Shows the widget in the form's [data-turnstile] element. Returns a cleanup.
export function mountTurnstile(form: HTMLFormElement): () => void {
  const container = form.querySelector<HTMLElement>('[data-turnstile]');
  if (!turnstileEnabled || !container) return () => {};
  // Shown, with its height reserved, straight away: a shift right after the
  // visitor's own tap or key doesn't count as layout shift (CLS), one when the
  // widget has loaded would.
  const row = container.closest('[data-turnstile-row]');
  row?.setAttribute('data-shown', '');
  // "flexible" needs 300px; narrower phones get the compact one.
  const wide = container.clientWidth >= 300;
  container.style.minHeight = wide ? '65px' : '140px';
  failed.delete(form);
  let cancelled = false;
  let widgetId: string | undefined;
  loadScript()
    .then((api) => {
      if (cancelled) return;
      widgetId = api.render(container, {
        sitekey: SITE_KEY,
        action: 'website-lead',
        theme: 'light',
        size: wide ? 'flexible' : 'compact',
      });
      if (widgetId) widgets.set(form, widgetId);
    })
    .catch(() => {
      // Submitting then explains how else to reach us.
      failed.add(form);
    });
  return () => {
    cancelled = true;
    if (widgetId) window.turnstile?.remove(widgetId);
    widgets.delete(form);
    row?.removeAttribute('data-shown');
  };
}

// The form's token. The widget only starts when the visitor does, so a quick
// (autofilled) submit waits for it a little. Empty if none comes.
export async function turnstileToken(form: HTMLFormElement): Promise<string> {
  const read = () => form.querySelector<HTMLInputElement>(`[name="${TURNSTILE_FIELD}"]`)?.value || '';
  const deadline = Date.now() + 8000;
  while (!read() && !failed.has(form) && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return read();
}

// A token works once, so every attempt that used one needs a new one.
export function resetTurnstile(form: HTMLFormElement): void {
  const widgetId = widgets.get(form);
  if (widgetId) window.turnstile?.reset(widgetId);
}
