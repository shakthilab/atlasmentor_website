// Delivery of a lead to the Google Sheets Apps Script web app, with bounded
// retries, a per-attempt timeout, an idempotency key and in-flight
// de-duplication. Nothing in this file logs or returns personal data: callers
// get a status, an attempt count and a short machine-readable reason.
//
// Durable secondary storage: none is configured for this project (no
// database). When every attempt fails, the API tells the visitor the enquiry
// was NOT received and gives them WhatsApp/phone instead of pretending it was.
// See seo/reports/FINAL_PRODUCTION_READINESS.md for the database needed to add
// a fallback store.

export type DeliveryStatus = "delivered" | "duplicate" | "failed";

export interface DeliveryResult {
  status: DeliveryStatus;
  attempts: number;
  // Short code only (e.g. "timeout", "http_503", "script_error"). Never the
  // script's error text, which can echo payload values.
  reason?: string;
}

export interface DeliveryOptions {
  maxAttempts?: number; // total attempts, including the first
  attemptTimeoutMs?: number; // per attempt
  backoffMs?: number[]; // wait before attempt 2, 3, …
  totalBudgetMs?: number; // never start an attempt that could exceed this
  fetchImpl?: typeof fetch;
}

const DEFAULTS: Required<Omit<DeliveryOptions, "fetchImpl">> = {
  maxAttempts: 3,
  attemptTimeoutMs: 7000,
  backoffMs: [600, 1800],
  totalBudgetMs: 25000,
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type AttemptOutcome =
  | { kind: "ok"; duplicate: boolean }
  | { kind: "retryable"; reason: string }
  | { kind: "permanent"; reason: string };

async function attemptOnce(
  scriptUrl: string,
  body: string,
  timeoutMs: number,
  fetchImpl: typeof fetch
): Promise<AttemptOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: controller.signal,
      redirect: "follow", // Apps Script answers via a 302 to googleusercontent.com
      cache: "no-store",
    });
    if (res.status === 429 || res.status >= 500) return { kind: "retryable", reason: `http_${res.status}` };
    if (!res.ok) return { kind: "permanent", reason: `http_${res.status}` };

    let json: { success?: unknown; duplicate?: unknown } | null = null;
    try {
      json = await res.json();
    } catch {
      // Apps Script returns an HTML error page when the script itself crashes
      // or the deployment is not public: transient or misconfigured.
      return { kind: "retryable", reason: "invalid_response" };
    }
    if (json && json.success === true) return { kind: "ok", duplicate: json.duplicate === true };
    // {success:false}: the script ran and refused (e.g. unknown sheet tab), or
    // the current script failed *after* appending the row (its email step is
    // inside the same try). Retrying the old script could duplicate the row,
    // so this is not retried. The updated script in GOOGLE_SHEETS.md separates
    // the email step and de-duplicates on the lead ID.
    return { kind: "permanent", reason: "script_error" };
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return { kind: "retryable", reason: aborted ? "timeout" : "network_error" };
  } finally {
    clearTimeout(timer);
  }
}

export async function deliverToSheet(
  scriptUrl: string,
  request: { leadId: string; targetSheet: string; payload: Record<string, string> },
  options: DeliveryOptions = {}
): Promise<DeliveryResult> {
  const opts = { ...DEFAULTS, ...options };
  const fetchImpl = options.fetchImpl ?? fetch;
  // leadId travels both top-level (for the script's de-duplication) and as a
  // "Lead ID" payload column (written only if the sheet has that header).
  const body = JSON.stringify({
    // Optional shared secret: set GOOGLE_SCRIPT_SECRET here and SCRIPT_SECRET
    // in the Apps Script (see GOOGLE_SHEETS.md) so only this site can write rows.
    ...(process.env.GOOGLE_SCRIPT_SECRET ? { secret: process.env.GOOGLE_SCRIPT_SECRET } : {}),
    idempotencyKey: request.leadId,
    targetSheet: request.targetSheet,
    payload: { ...request.payload, "Lead ID": request.leadId },
  });

  const started = Date.now();
  let attempts = 0;
  let lastReason = "not_attempted";

  while (attempts < opts.maxAttempts) {
    if (attempts > 0) {
      const wait = opts.backoffMs[Math.min(attempts - 1, opts.backoffMs.length - 1)] ?? 0;
      if (Date.now() - started + wait + opts.attemptTimeoutMs > opts.totalBudgetMs) break;
      await sleep(wait);
    }
    attempts++;
    const outcome = await attemptOnce(scriptUrl, body, opts.attemptTimeoutMs, fetchImpl);
    if (outcome.kind === "ok") return { status: outcome.duplicate ? "duplicate" : "delivered", attempts };
    lastReason = outcome.reason;
    if (outcome.kind === "permanent") break;
  }
  return { status: "failed", attempts, reason: lastReason };
}

// --- Idempotency -----------------------------------------------------------
// The browser sends one lead ID per form submission and reuses it if the
// visitor retries after an error. Within one server instance, a second request
// with the same ID shares the first request's delivery (or its stored result
// for 15 minutes) instead of writing the lead again. Across instances, the
// updated Apps Script de-duplicates on the same ID; a database unique key
// would make this fully durable.

const RESULT_TTL_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 1000;
const inFlight = new Map<string, Promise<DeliveryResult>>();
const recent = new Map<string, { result: DeliveryResult; at: number }>();

export function isValidLeadId(id: unknown): id is string {
  return typeof id === "string" && /^[A-Za-z0-9-]{16,64}$/.test(id);
}

export async function deliverOnce(
  leadId: string,
  run: () => Promise<DeliveryResult>
): Promise<{ result: DeliveryResult; replayed: boolean }> {
  const now = Date.now();
  const cached = recent.get(leadId);
  // Only successful outcomes are replayed; a failed lead may be retried.
  if (cached && now - cached.at < RESULT_TTL_MS && cached.result.status !== "failed") {
    return { result: { ...cached.result, status: "duplicate" }, replayed: true };
  }
  const pending = inFlight.get(leadId);
  if (pending) {
    const result = await pending;
    return { result: result.status === "failed" ? result : { ...result, status: "duplicate" }, replayed: true };
  }

  const promise = run();
  inFlight.set(leadId, promise);
  try {
    const result = await promise;
    recent.set(leadId, { result, at: Date.now() });
    if (recent.size > MAX_ENTRIES) {
      for (const [k, v] of recent) {
        if (Date.now() - v.at > RESULT_TTL_MS || recent.size > MAX_ENTRIES) recent.delete(k);
        else break;
      }
    }
    return { result, replayed: false };
  } finally {
    inFlight.delete(leadId);
  }
}

// --- Alerting ----------------------------------------------------------------
// Optional: set LEAD_ALERT_WEBHOOK_URL (n8n, Slack or any webhook that accepts
// JSON) to be told when a lead could not be delivered. The alert carries no
// personal data, only enough to find the event.
export async function sendDeliveryAlert(
  alert: { leadId: string; formName: string; targetSheet: string; reason: string; attempts: number; pagePath: string },
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  const url = process.env.LEAD_ALERT_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "lead_delivery_failed",
        site: "atlasmentor.com",
        at: new Date().toISOString(),
        ...alert,
        text: `Atlas Mentor: a ${alert.formName} enquiry was NOT saved to Google Sheets (${alert.reason}, ${alert.attempts} attempt(s)). Lead ID ${alert.leadId}. The visitor was asked to contact you on WhatsApp/phone.`,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    console.error(`[lead] alert webhook failed lead=${alert.leadId}`);
  }
}
