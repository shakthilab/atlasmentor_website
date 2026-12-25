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

      try {
        const response = await fetch('/api/leads', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            formName: form.name || 'Generic Form',
            fields: data,
            url: window.location.href,
          }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Success state
          messageContainer.classList.add('elementor-message-success');
          messageContainer.innerText = 'Your submission was successful. Thank you!';
          messageContainer.style.display = 'block';
          form.reset();

          // GA4 recommended lead event (mark `generate_lead` as a key event in
          // GA4 Admin → Events). Sent only once the server has confirmed the
          // lead: `delivered` is false when the Google Sheet did not accept
          // it, which is reported as a separate, non-conversion event so the
          // failure is visible without inflating conversions.
          const params = formParams(form, data);
          if (result.delivered === false) {
            trackEvent('lead_delivery_failed', params);
          } else {
            trackEvent('generate_lead', params);
          }

          window.dispatchEvent(new CustomEvent('elementor-form-success', { detail: { form } }));
        } else {
          // Failure state
          messageContainer.classList.add('elementor-message-danger');
          messageContainer.innerText = result.message || 'An error occurred. Please try again.';
          messageContainer.style.display = 'block';
        }
      } catch {
        // Error state
        messageContainer.classList.add('elementor-message-danger');
        messageContainer.innerText = 'Server error. Please check your internet connection and try again.';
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
