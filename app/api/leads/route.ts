import { NextResponse, after } from 'next/server';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { deliverToSheet, deliverOnce, isValidLeadId, sendDeliveryAlert, type DeliveryResult } from '@/lib/lead-delivery';
import { buildMetaLead, sendMetaLead } from '@/lib/meta-capi';

// Up to 3 Sheets attempts (7 s each, with backoff) fit inside this budget.
export const maxDuration = 30;

// Shown to the visitor whenever a lead could not be stored, so nobody is told
// "success" for an enquiry the team never receives.
const FALLBACK_CONTACT =
  'Please try again in a minute, or reach us directly on WhatsApp +91 7859033144 or call +91 8226888163.';

// Helper to map raw form fields to clean Google Sheet headers
function getMappedPayload(formName: string, fields: Record<string, string>, url: string, timestamp: string) {
  let targetSheet = '';
  const payload: Record<string, string> = {
    'Timestamp': timestamp,
    'Page URL': url
  };

  // Safe checks for fields dictionary
  const safeFields = fields || {};

  if (formName === 'University Form') {
    targetSheet = 'University Form';
    payload['Name'] = safeFields['form_fields[name]'] || '';
    payload['Email'] = safeFields['form_fields[email]'] || '';
    payload['Mobile Number'] = safeFields['form_fields[field_f4cabbb]'] || '';
    payload['State'] = safeFields['form_fields[state]'] || '';
    payload['Preferred Country'] = safeFields['form_fields[country]'] || '';
  } else if (formName === 'Admission Form') {
    // Detect popup vs homepage vs inner country pages
    if (safeFields['form_id'] === '95802be' || 'form_fields[field_6b7cd2c][]' in safeFields) {
      // Homepage version. The second check is its removed file upload, still
      // sent by pages that were open or cached before the field went away.
      targetSheet = 'Admission Form (Homepage)';
      payload['Full Name'] = safeFields['form_fields[email]'] || ''; // Name is submitted under "email" key
      payload['Mobile Number'] = safeFields['form_fields[field_d414596]'] || '';
      payload['Email Address'] = safeFields['form_fields[field_171c35b]'] || '';
      payload['State'] = safeFields['form_fields[state]'] || '';
      payload['Preferred Country'] = safeFields['form_fields[field_e023343]'] || '';
      payload['Preferred University'] = safeFields['form_fields[field_55f4d96]'] || '';
    } else if ('form_fields[popup_country]' in safeFields) {
      // Popup version
      targetSheet = 'Admission Form (Popup)';
      payload['Full Name'] = safeFields['form_fields[email]'] || '';
      payload['Mobile Number'] = safeFields['form_fields[field_d414596]'] || '';
      payload['Email Address'] = safeFields['form_fields[field_171c35b]'] || '';
      payload['State'] = safeFields['form_fields[field_55f4d96]'] || '';
      payload['Preferred Country'] = safeFields['form_fields[popup_country]'] || '';
    } else if ('form_fields[field_d3c26c0]' in safeFields) {
      // Previous popup version (NEET marks and city), still sent by pages
      // that were open or cached before the fields changed.
      targetSheet = 'Admission Form (Popup)';
      payload['Full Name'] = safeFields['form_fields[email]'] || '';
      payload['Mobile Number'] = safeFields['form_fields[field_d414596]'] || '';
      payload['Email Address'] = safeFields['form_fields[field_171c35b]'] || '';
      payload['NEET Marks'] = safeFields['form_fields[field_e023343]'] || '';
      payload['State'] = safeFields['form_fields[field_55f4d96]'] || '';
      payload['City'] = safeFields['form_fields[field_d3c26c0]'] || '';
    } else {
      // Inner Country Pages version
      targetSheet = 'Admission Form (Inner Country)';
      payload['Full Name'] = safeFields['form_fields[email]'] || '';
      payload['Mobile Number'] = safeFields['form_fields[field_d414596]'] || '';
      payload['Email Address'] = safeFields['form_fields[field_171c35b]'] || '';
      payload['State'] = safeFields['form_fields[state]'] || '';
      payload['Preferred Country'] = safeFields['form_fields[field_e023343]'] || '';
      payload['Preferred University'] = safeFields['form_fields[field_55f4d96]'] || '';
    }
  } else if (formName === 'Contact Form') {
    targetSheet = 'Contact Form';
    payload['Name'] = safeFields['form_fields[name]'] || '';
    payload['Phone'] = safeFields['form_fields[field_f77c348]'] || '';
    payload['Email'] = safeFields['form_fields[email]'] || '';
    payload['State'] = safeFields['form_fields[state]'] || '';
    payload['Preferred Country'] = safeFields['form_fields[country]'] || '';
  } else if (formName === 'Footer Admission') {
    targetSheet = 'Footer Admission';
    payload['Full Name'] = safeFields['form_fields[email]'] || '';
    payload['Mobile Number'] = safeFields['form_fields[field_d414596]'] || '';
  }

  return { targetSheet, payload };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, delivered: false, message: `We could not read your enquiry. ${FALLBACK_CONTACT}` }, { status: 400 });
  }

  const { formName, fields, url, leadId: clientLeadId, savedInCrm } = (body || {}) as {
    formName?: unknown; fields?: unknown; url?: unknown; leadId?: unknown; savedInCrm?: unknown;
  };
  if (typeof formName !== 'string' || !fields || typeof fields !== 'object' || Array.isArray(fields)) {
    return NextResponse.json({ success: false, delivered: false, message: `We could not read your enquiry. ${FALLBACK_CONTACT}` }, { status: 400 });
  }
  const safeFields: Record<string, string> = {};
  for (const [k, v] of Object.entries(fields as Record<string, unknown>)) {
    if (typeof v === 'string') safeFields[k] = v.slice(0, 2000);
  }
  const pageUrl = typeof url === 'string' ? url.slice(0, 500) : '';
  let pagePath = '';
  try { pagePath = new URL(pageUrl).pathname; } catch { /* leave empty */ }

  // One ID per submission, created by the browser and reused if the visitor
  // retries after an error, so a retry never creates a second lead.
  const leadId = isValidLeadId(clientLeadId) ? clientLeadId : randomUUID();
  const timestamp = new Date().toISOString();
  const { targetSheet, payload } = getMappedPayload(formName, safeFields, pageUrl, timestamp);

  // Logs carry no personal data: form, tab, lead ID and outcome only.
  const logForm = formName.replace(/[^\w .:-]/g, '').slice(0, 80);
  const log = (status: string, extra = '') =>
    console.log(`[lead] id=${leadId} form="${logForm}" sheet="${targetSheet || '-'}" status=${status}${extra}`);

  if (!targetSheet) {
    log('unmapped_form');
    after(() => sendDeliveryAlert({ leadId, formName, targetSheet: '-', reason: 'unmapped_form', attempts: 0, pagePath }));
    return NextResponse.json({ success: false, delivered: false, leadId, message: `We could not submit this form. ${FALLBACK_CONTACT}` }, { status: 422 });
  }

  // Once the enquiry is saved, after the visitor has their answer.
  const reportMetaLead = () => {
    const event = buildMetaLead(request, {
      leadId,
      form: targetSheet,
      pageUrl,
      name: payload['Full Name'] || payload['Name'],
      phone: payload['Mobile Number'] || payload['Phone'],
      email: payload['Email Address'] || payload['Email'],
    });
    after(() => sendMetaLead(event));
  };
  if (savedInCrm === true) reportMetaLead();

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const isProduction = process.env.VERCEL_ENV === 'production' || (process.env.NODE_ENV === 'production' && !!process.env.VERCEL);

  if (!scriptUrl) {
    if (isProduction) {
      // No destination at all: never report success.
      log('not_configured');
      after(() => sendDeliveryAlert({ leadId, formName, targetSheet, reason: 'not_configured', attempts: 0, pagePath }));
      return NextResponse.json({ success: false, delivered: false, leadId, message: `We could not submit your enquiry. ${FALLBACK_CONTACT}` }, { status: 503 });
    }
    // Local development only: keep a JSON copy (data/leads is git-ignored).
    try {
      const leadsDir = path.join(process.cwd(), 'data/leads');
      fs.mkdirSync(leadsDir, { recursive: true });
      fs.writeFileSync(path.join(leadsDir, `lead_${leadId}.json`), JSON.stringify({ leadId, timestamp, formName, targetSheet, payload }, null, 2), 'utf8');
      log('saved_locally_dev');
      return NextResponse.json({ success: true, delivered: null, leadId, message: 'Saved locally (development: GOOGLE_SCRIPT_URL is not set).' });
    } catch {
      log('dev_save_failed');
      return NextResponse.json({ success: false, delivered: false, leadId, message: `We could not submit your enquiry. ${FALLBACK_CONTACT}` }, { status: 503 });
    }
  }

  let outcome: { result: DeliveryResult; replayed: boolean };
  try {
    outcome = await deliverOnce(leadId, () => deliverToSheet(scriptUrl, { leadId, targetSheet, payload }));
  } catch {
    outcome = { result: { status: 'failed', attempts: 0, reason: 'internal_error' }, replayed: false };
  }
  const { result, replayed } = outcome;
  log(result.status, ` attempts=${result.attempts}${result.reason ? ` reason=${result.reason}` : ''}${replayed ? ' replayed=1' : ''}`);

  if (result.status === 'failed') {
    if (!replayed) {
      after(() => sendDeliveryAlert({ leadId, formName, targetSheet, reason: result.reason || 'unknown', attempts: result.attempts, pagePath }));
    }
    return NextResponse.json(
      { success: false, delivered: false, leadId, message: `Sorry, we could not submit your enquiry. ${FALLBACK_CONTACT}` },
      { status: 503 }
    );
  }

  if (savedInCrm !== true) reportMetaLead();

  return NextResponse.json({
    success: true,
    delivered: true,
    duplicate: result.status === 'duplicate',
    leadId,
    message: 'Your submission was successful. Thank you!',
  });
}
