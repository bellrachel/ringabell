// Progressive enhancement for the contact form (handled by worker/index.ts). Without JavaScript the
// form posts normally and lands on /thanks/. With it, the message is sent in
// place and the result is shown in the current voice.

import { track } from './analytics';

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

// A link with data-form-topic (e.g. the lab CTA) preselects that topic. The
// link still scrolls to #contact on its own, with or without JavaScript.
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLElement>('[data-form-topic]');
  const select = form?.querySelector<HTMLSelectElement>('select[name="topic"]');
  const topic = link?.dataset.formTopic;
  if (!select || !topic) return;
  if ([...select.options].some((option) => option.value === topic)) select.value = topic;
});

// Same pattern as the Worker (worker/index.ts). Stricter than the browser's
// own check, which accepts addresses like "dana@company".
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (form) {
  const success = form.querySelector<HTMLElement>('[data-form-success]');
  const error = form.querySelector<HTMLElement>('[data-form-error]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const email = form.querySelector<HTMLInputElement>('input[name="email"]');
  const emailError = form.querySelector<HTMLElement>('[data-email-error]');

  // With JavaScript, the email error is shown inline under the field instead
  // of the browser's bubble. Without it, the browser's own check still runs.
  form.noValidate = true;

  const setEmailError = (show: boolean) => {
    if (emailError) emailError.hidden = !show;
    email?.setAttribute('aria-invalid', String(show));
  };
  email?.addEventListener('input', () => {
    if (emailError && !emailError.hidden && EMAIL_PATTERN.test(email.value.trim())) setEmailError(false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (success) success.hidden = true;
    if (error) error.hidden = true;

    if (email && !EMAIL_PATTERN.test(email.value.trim())) {
      setEmailError(true);
      email.focus();
      return;
    }
    setEmailError(false);
    // Any other required field (the name) uses the browser's own message.
    if (!form.reportValidity()) return;

    if (submit) submit.disabled = true;

    try {
      const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: body.toString(),
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        if (result?.error === 'invalid-email') {
          setEmailError(true);
          email?.focus();
          return;
        }
        throw new Error(`Form responded ${response.status}`);
      }
      form.reset();
      if (success) success.hidden = false;
      track('contact_sent');
    } catch {
      if (error) error.hidden = false;
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
