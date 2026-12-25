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
  return { formVariant, countryInterest: countryInterest || undefined };
}

export default function FormHandlerClient() {
  useEffect(() => {
    const handleFormSubmit = async (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!form.classList.contains('elementor-form')) return;

      e.preventDefault();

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

          // GA4 recommended lead event — mark `generate_lead` as a key event
          // in GA4 Admin → Events so it counts as a conversion.
          const formName = form.name || 'Generic Form';
          const { formVariant, countryInterest } = describeLead(formName, data);
          trackEvent('generate_lead', {
            form_name: formName,
            form_variant: formVariant,
            country_interest: countryInterest,
          });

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
      }
    };

    document.addEventListener('submit', handleFormSubmit);
    return () => {
      document.removeEventListener('submit', handleFormSubmit);
    };
  }, []);

  return null;
}
