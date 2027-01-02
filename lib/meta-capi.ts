// Meta Conversions API: the server's copy of the Pixel's Lead event, for
// visitors whose browser blocks the Pixel. Both carry the lead ID as event ID,
// so Meta counts the pair once (same event name and ID within 48 hours).
// Server only: uses META_CAPI_ACCESS_TOKEN. Setup and testing: META_TRACKING.md.
import { createHash } from 'crypto';
import { META_PIXEL_ID } from '@/lib/meta-pixel';

const EVENTS_URL = `https://graph.facebook.com/v27.0/${META_PIXEL_ID}/events`;

export interface MetaLead {
  leadId: string;
  form: string;
  pageUrl: string;
  name?: string;
  phone?: string;
  email?: string;
}

// Contact details leave this server only as SHA-256 hashes.
const hash = (value: string) => (value ? createHash('sha256').update(value).digest('hex') : undefined);

// Digits with the country code, as Meta matches them. A plain 10-digit number
// is Indian, as in the CRM.
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  return !phone.trim().startsWith('+') && digits.length === 10 ? `91${digits}` : digits;
}

const normalizeName = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{M}]/gu, '');

function cookie(request: Request, name: string): string | undefined {
  const pair = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return pair?.slice(name.length + 1) || undefined;
}

// Call while the request is live; send the result later with sendMetaLead.
export function buildMetaLead(request: Request, lead: MetaLead) {
  const [firstName = '', ...rest] = (lead.name || '').trim().split(/\s+/);
  return {
    event_name: 'Lead',
    event_id: lead.leadId,
    event_time: Math.floor(Date.now() / 1000),
    action_source: 'website',
    event_source_url: lead.pageUrl,
    // JSON.stringify leaves out what is undefined.
    user_data: {
      em: hash((lead.email || '').trim().toLowerCase()),
      ph: hash(normalizePhone(lead.phone || '')),
      fn: hash(normalizeName(firstName)),
      ln: hash(normalizeName(rest.join(''))),
      client_ip_address: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || undefined,
      client_user_agent: request.headers.get('user-agent') || undefined,
      fbp: cookie(request, '_fbp'),
      fbc: cookie(request, '_fbc'),
    },
    custom_data: { content_name: lead.form },
  };
}

// Never throws and never logs personal data. Without a token it does nothing;
// outside production it only sends test events.
export async function sendMetaLead(event: ReturnType<typeof buildMetaLead>): Promise<void> {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const testCode = process.env.META_TEST_EVENT_CODE;
  if (!token || (process.env.VERCEL_ENV !== 'production' && !testCode)) return;
  const body = JSON.stringify({
    data: [event],
    access_token: token, // in the body, so it can't end up in a logged URL
    ...(testCode ? { test_event_code: testCode } : {}),
  });

  // A repeat is safe: Meta keeps one event per ID.
  for (let attempt = 1; attempt <= 2; attempt++) {
    let outcome: string;
    let retry = true;
    try {
      const res = await fetch(EVENTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      const json = (await res.json().catch(() => null)) as { error?: { code?: number; fbtrace_id?: string } } | null;
      outcome = res.ok ? 'sent' : `http_${res.status} code=${json?.error?.code ?? '-'} trace=${json?.error?.fbtrace_id ?? '-'}`;
      retry = res.status === 429 || res.status >= 500;
    } catch {
      outcome = 'network_error';
    }
    console.log(`[meta] id=${event.event_id} event=Lead attempt=${attempt} status=${outcome}`);
    if (!retry) return;
  }
}
