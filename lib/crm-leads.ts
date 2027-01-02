// Sends the enquiry forms to the CRM, where each becomes a new lead with the source
// "Website form". Called from the browser, not our server, so the CRM's
// per-visitor rate limit sees the visitor's own address.
import { CRM_API_URL } from '@/lib/crm-api';
import { selectedCode } from '@/lib/website-options';

const CONTACT = 'or reach us directly on WhatsApp +91 7859033144 or call +91 8226888163.';

export type CrmResult =
  | { status: 'saved' }
  // The visitor can fix it: wrong answer, failed security check, too many tries.
  | { status: 'rejected'; message: string }
  // The CRM could not take it (down, unreachable): the Google Sheet still can.
  | { status: 'unavailable' };

const FIELD_MESSAGES: Record<string, string> = {
  phone: 'Please enter a valid 10-digit mobile number (or start with + and your country code).',
  email: 'Please enter a valid email address, or leave it empty.',
  fullName: 'Please enter your full name (at most 100 characters).',
  state: 'Please enter your state (at most 100 characters).',
  country: 'Please choose your preferred country again.',
  university: 'Please choose your preferred university again.',
};

// The forms name their fields differently; data-crm says which CRM answer each one is.
export function crmField<T extends HTMLInputElement | HTMLSelectElement>(form: HTMLFormElement, answer: string): T | null {
  return form.querySelector<T>(`[data-crm="${answer}"]`);
}

export function isCrmForm(form: HTMLFormElement): boolean {
  return crmField(form, 'phone') !== null;
}

export async function sendToCrm(
  form: HTMLFormElement,
  turnstileToken: string
): Promise<CrmResult> {
  const text = (answer: string) => crmField<HTMLInputElement>(form, answer)?.value || '';
  let response: Response;
  try {
    response = await fetch(`${CRM_API_URL}/api/v1/website/leads`, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        fullName: text('fullName'),
        phone: text('phone'),
        email: text('email') || null,
        // Left out by the forms that don't ask for them.
        state: text('state') || undefined,
        country: selectedCode(crmField(form, 'country')) || undefined,
        university: selectedCode(crmField(form, 'university')) || undefined,
        turnstileToken,
      }),
    });
  } catch {
    return { status: 'unavailable' };
  }
  if (response.ok) return { status: 'saved' };
  if (response.status === 403) {
    return { status: 'rejected', message: `The security check failed or expired. Please try again, ${CONTACT}` };
  }
  if (response.status === 429) {
    return { status: 'rejected', message: `Too many enquiries were sent from your network. Please try again in a minute, ${CONTACT}` };
  }
  if (response.status === 400) {
    const problem = (await response.json().catch(() => null)) as { errors?: Record<string, string> } | null;
    const field = Object.keys(problem?.errors || {}).find((name) => name in FIELD_MESSAGES);
    return { status: 'rejected', message: field ? FIELD_MESSAGES[field] : `Please check your answers and try again, ${CONTACT}` };
  }
  return { status: 'unavailable' };
}
