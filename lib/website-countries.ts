// "Preferred Country" options for the popup form, managed in the CRM.
// Public endpoint, readable from any origin.
import { CRM_API_URL } from '@/lib/crm-api';

const COUNTRIES_URL = `${CRM_API_URL}/api/v1/website/countries`;

interface WebsiteCountryOption {
  // "GE", or NOT_DECIDED / NEED_ASSISTANCE: what the CRM expects back.
  code: string;
  name: string;
  // Null for answers that are not a country ("Not Decided Yet"…).
  countryId?: number | null;
}

function isOption(o: unknown): o is WebsiteCountryOption {
  const { code, name } = (o || {}) as Partial<WebsiteCountryOption>;
  return typeof code === 'string' && code !== '' && typeof name === 'string' && name.trim() !== '';
}

// Replaces the select's built-in options with the API's list. On any failure
// the options already in data/globals/popup.html stay, so the form always works.
export async function loadCountryOptions(select: HTMLSelectElement, signal: AbortSignal): Promise<void> {
  try {
    const res = await fetch(COUNTRIES_URL, {
      credentials: 'omit',
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    });
    if (!res.ok) return;
    const body: unknown = await res.json();
    const countries = Array.isArray(body) ? body.filter(isOption) : [];
    if (signal.aborted || !countries.some((c) => c.countryId != null)) return;

    const chosen = select.value;
    const placeholder = select.querySelector('option[value=""]');
    const options = countries.map(({ code, name, countryId }) => {
      // Same "MBBS In …" values as the other admission forms.
      const option = new Option(name, countryId != null ? `MBBS In ${name}` : name);
      option.dataset.code = code;
      return option;
    });
    select.replaceChildren(...(placeholder ? [placeholder] : []), ...options);
    // Keep an answer picked before the list arrived.
    select.value = options.some((o) => o.value === chosen) ? chosen : '';
  } catch {
    // Offline, blocked, timed out or closed: keep the built-in options.
  }
}
