'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

// Mirrors the form-variant detection in app/api/leads/route.ts so GA4 lead
// events can be segmented the same way as the Google Sheet tabs. Only
// non-personal fields are read here.
function describeLead(formName: string, fields: Record<string, string>) {
  let formVariant = formName;
  let countryInterest: string | undefined;
  if (formName === 'Admission Form') {
    if ('form_fields[field_6b7cd2c][]' in fields) {
      formVariant = 'Admission Form (Homepage)';
      countryInterest = fields['form_fields[field_e023343]'];
    } else if ('form_fields[field_d3c26c0]' in fields) {
      // Popup: field_e023343 holds NEET marks here, so don't send it.
      formVariant = 'Admission Form (Popup)';
    } else {
      formVariant = 'Admission Form (Inner Country)';
      countryInterest = fields['form_fields[field_e023343]'];
    }
  }
  // Defensive allow-list: the field is a fixed <select> ("MBBS In Georgia"…),
  // so anything else is dropped rather than risk sending free text to GA4.
  const safeCountry = countryInterest && /^MBBS In [A-Za-z ]{2,30}$/.test(countryInterest) ? countryInterest : undefined;
  return { formVariant, countryInterest: safeCountry };
}

// Non-personal description of where a form sits, for GA4 segmentation.
function formLocation(form: HTMLFormElement): string {
  if (form.closest('[role="dialog"], .elementor-popup-modal, .dialog-widget')) return 'popup';
  if (form.closest('footer, #colophon, .site-footer, .elementor-location-footer')) return 'footer';
  return 'content';
}

function formParams(form: HTMLFormElement, fields?: Record<string, string>) {
  const formName = form.name || 'Generic Form';
  const { formVariant, countryInterest } = describeLead(formName, fields || {});
  return {
    form_name: formName,
    form_variant: formVariant,
    form_location: formLocation(form),
    country_interest: countryInterest,
  };
}

// Forms that have already sent form_start on this page view.
const startedForms = new WeakSet<HTMLFormElement>();
// Forms with a submission in flight (guards double clicks / double Enter).
const submittingForms = new WeakSet<HTMLFormElement>();
// Idempotency: one lead ID per submission. If the visitor retries the SAME
// answers after an error, the same ID is sent, so the server/Sheet can tell
// it is the same lead rather than a new one. Changed answers get a new ID.
const pendingLeadIds = new WeakMap<HTMLFormElement, { id: string; fingerprint: string }>();

function newLeadId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function leadIdFor(form: HTMLFormElement, fields: Record<string, string>): string {
  const fingerprint = JSON.stringify(Object.entries(fields).sort(([a], [b]) => a.localeCompare(b)));
  const existing = pendingLeadIds.get(form);
  if (existing && existing.fingerprint === fingerprint) return existing.id;
  const id = newLeadId();
  pendingLeadIds.set(form, { id, fingerprint });
  return id;
}

const NETWORK_ERROR_MESSAGE =
  'We could not reach our server, so your enquiry was not sent. Please check your connection and try again, or WhatsApp +91 7859033144 / call +91 8226888163.';

export default function FormHandlerClient() {
  useEffect(() => {
    // form_start: first interaction with an enquiry form on this page view.
    const handleFocusIn = (e: FocusEvent) => {
      const form = (e.target as Element | null)?.closest?.('form.elementor-form') as HTMLFormElement | null;
      if (!form || startedForms.has(form)) return;
      startedForms.add(form);
      const { form_name, form_location } = formParams(form);
      trackEvent('form_start', { form_name, form_location });
    };

    const handleFormSubmit = async (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!form.classList.contains('elementor-form')) return;

      e.preventDefault();
      if (submittingForms.has(form)) return;
      submittingForms.add(form);

      // Find or create the message container inside the form
      let messageContainer = form.querySelector('.elementor-message') as HTMLElement;
      if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.className = 'elementor-message';
        messageContainer.setAttribute('role', 'alert');
        form.appendChild(messageContainer);
      }

      // Hide message container initially and reset state
      messageContainer.style.display = 'none';
      messageContainer.className = 'elementor-message';
      messageContainer.innerText = '';

      // Find submit button to show loading state
      const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;
      let originalButtonText = '';
      if (submitButton) {
        const textSpan = submitButton.querySelector('.elementor-button-text');
        originalButtonText = textSpan ? textSpan.textContent || '' : submitButton.innerText;
        if (textSpan) {
          textSpan.textContent = 'Sending...';
        } else {
          submitButton.innerText = 'Sending...';
        }
        submitButton.disabled = true;
      }

      // Collect form data
      const formData = new FormData(form);
      const data: Record<string, string> = {};
      formData.forEach((value, key) => {
        data[key] = value.toString();
      });

      // form_submit: a submission attempt that passed browser validation.
      // Compare with generate_lead to see how many attempts fail.
      trackEvent('form_submit', formParams(form, data));
      const leadId = leadIdFor(form, data);

      try {
        const response = await fetch('/api/leads/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            formName: form.name || 'Generic Form',
            fields: data,
            url: window.location.href,
            leadId,
          }),
        });

        let result: { success?: boolean; delivered?: boolean | null; message?: string } = {};
        try {
          result = await response.json();
        } catch {
          // Non-JSON reply (e.g. a platform error page): treat as not received.
        }

        const params = formParams(form, data);
        if (response.ok && result.success === true) {
          // The server confirmed the lead is stored (Google Sheet accepted it,
          // or it was already stored under this lead ID).
          messageContainer.classList.add('elementor-message-success');
          messageContainer.innerText = result.message || 'Your submission was successful. Thank you!';
          messageContainer.style.display = 'block';
          form.reset();
          pendingLeadIds.delete(form);

          // GA4 recommended lead event: mark `generate_lead` as a key event in
          // GA4 Admin → Events. Only ever sent for a stored lead.
          trackEvent('generate_lead', params);

          window.dispatchEvent(new CustomEvent('elementor-form-success', { detail: { form } }));
        } else {
          // Not stored: show the server's honest message (it includes WhatsApp
          // and phone). The answers stay in the form so the visitor can retry.
          messageContainer.classList.add('elementor-message-danger');
          messageContainer.innerText = result.message || NETWORK_ERROR_MESSAGE;
          messageContainer.style.display = 'block';
          // Non-conversion diagnostic event when the server tried the Sheet
          // and could not store the lead.
          if (result.delivered === false) trackEvent('lead_delivery_failed', params);
        }
      } catch {
        // Error state
        messageContainer.classList.add('elementor-message-danger');
        messageContainer.innerText = NETWORK_ERROR_MESSAGE;
        messageContainer.style.display = 'block';
      } finally {
        // Restore submit button state
        if (submitButton) {
          const textSpan = submitButton.querySelector('.elementor-button-text');
          if (textSpan) {
            textSpan.textContent = originalButtonText;
          } else {
            submitButton.innerText = originalButtonText;
          }
          submitButton.disabled = false;
        }
        submittingForms.delete(form);
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('submit', handleFormSubmit);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('submit', handleFormSubmit);
    };
  }, []);

  return null;
}
