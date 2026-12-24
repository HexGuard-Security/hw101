/**
 * /sign-in: an emailed code, Google or GitHub (whichever the server offers), then two-step sign-in
 * when the account has it. Afterwards a Member goes back to where they were, and anyone else to /join.
 */
import { getJson, postJson, safeNext, signInError, signOut, whoIsHere } from './api.ts';
import { showStatus } from './status.ts';

const MESSAGES = {
  working: 'One moment…',
  codeSent: 'We sent a 6-digit code to {email}. It expires in 10 minutes.',
  code: 'That code didn’t work. Check it and try again, or ask for a new one.',
  turnstile: 'The spam check did not pass. Please try again.',
  tooMany: 'Too many codes asked for. Wait a few minutes and try again.',
  disabled: 'This account is disabled. Write to hello@hw101.me if you think this is a mistake.',
  oauth: 'Signing in that way didn’t work. Try again, or use an email code.',
  twoStep: 'That code didn’t work. Check the time on your phone and try the newest code, or use a backup code.',
  locked: 'Too many wrong codes. Wait 15 minutes, then try again.',
  generic: 'Something went wrong. Please try again.',
};

const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'));
const status = document.querySelector<HTMLElement>('[data-status]');
const emailForm = document.querySelector<HTMLFormElement>('form[data-step="email"]');
const codeForm = document.querySelector<HTMLFormElement>('form[data-step="code"]');
const twoStepForm = document.querySelector<HTMLFormElement>('form[data-step="two-step"]');
const emailInput = document.querySelector<HTMLInputElement>('#email');
const codeInput = document.querySelector<HTMLInputElement>('#code');
const twoStepInput = document.querySelector<HTMLInputElement>('#two-step-code');
const providers = document.querySelector<HTMLElement>('[data-providers]');
const widget = document.querySelector('.cf-turnstile') ?? undefined;
let email = '';

const say = (text: string | null) => showStatus(status, text, text !== MESSAGES.working);
function busy(form: HTMLFormElement, on: boolean) {
  for (const b of form.querySelectorAll('button')) b.disabled = on;
  form.setAttribute('aria-busy', String(on));
}
function show(step: 'email' | 'code' | 'two-step') {
  for (const form of [emailForm, codeForm, twoStepForm]) if (form) form.hidden = form.dataset.step !== step;
  if (providers) providers.hidden = step !== 'email' || !providers.querySelector('button:not([hidden])');
}

/** Signed in: a Member goes on, anyone else chooses a handle first. */
async function finish() {
  const here = await whoIsHere();
  if (here?.kind === 'signed-in') location.assign(here.member ? next : `/join?next=${encodeURIComponent(next)}`);
  else say(MESSAGES.generic);
}

async function twoStepPending(): Promise<boolean> {
  const res = await getJson<{ pending: boolean }>('/api/community/two-step');
  return res.ok && res.body.pending;
}

async function start() {
  const failed = signInError(location.search);
  if (failed) say(MESSAGES[failed]);
  const options = await getJson<{ providers: string[] }>('/api/community/sign-in-options');
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-provider]')) button.hidden = !(options.ok && options.body.providers.includes(button.dataset.provider ?? ''));
  if (await twoStepPending()) {
    show('two-step');
    return;
  }
  show('email');
  // Back from Google or GitHub, or already signed in: go on.
  const here = await whoIsHere();
  if (here?.kind === 'signed-in') await finish();
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-provider]')) {
  button.addEventListener('click', async () => {
    button.disabled = true;
    const back = `/sign-in?next=${encodeURIComponent(next)}`;
    const res = await postJson<{ url?: string }>('/api/auth/sign-in/social', { provider: button.dataset.provider, callbackURL: back, errorCallbackURL: `${back}&error=oauth` });
    if (res.ok && res.body.url) {
      location.assign(res.body.url);
      return;
    }
    button.disabled = false;
    say(MESSAGES.oauth);
  });
}

emailForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!emailInput?.checkValidity()) {
    emailInput?.reportValidity();
    return;
  }
  email = emailInput.value.trim();
  busy(emailForm, true);
  say(MESSAGES.working);
  const res = await postJson('/api/auth/email-otp/send-verification-otp', { email, type: 'sign-in' }, { 'x-turnstile-token': window.turnstile?.getResponse(widget) ?? '' });
  busy(emailForm, false);
  if (!res.ok) {
    const code = res.body.code;
    say(code === 'TURNSTILE_FAILED' ? MESSAGES.turnstile : code === 'TOO_MANY_CODES' || res.status === 429 ? MESSAGES.tooMany : MESSAGES.generic);
    if (widget) window.turnstile?.reset(widget);
    return;
  }
  say(null);
  show('code');
  const sent = codeForm?.querySelector('[data-code-sent]');
  if (sent) sent.textContent = MESSAGES.codeSent.replace('{email}', email);
  codeInput?.focus();
});

codeForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const otp = codeInput?.value.replace(/\D/g, '') ?? '';
  if (otp.length !== 6) {
    say(MESSAGES.code);
    return;
  }
  busy(codeForm, true);
  say(MESSAGES.working);
  const res = await postJson('/api/auth/sign-in/email-otp', { email, otp });
  busy(codeForm, false);
  if (!res.ok) {
    say(res.body.code === 'BANNED_USER' ? MESSAGES.disabled : MESSAGES.code);
    return;
  }
  if (await twoStepPending()) {
    say(null);
    show('two-step');
    twoStepInput?.focus();
    return;
  }
  await finish();
});

codeForm?.querySelector('[data-restart]')?.addEventListener('click', () => {
  if (codeInput) codeInput.value = '';
  say(null);
  show('email');
  emailInput?.focus();
});

twoStepForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const code = twoStepInput?.value.trim() ?? '';
  if (code.length < 6) {
    say(MESSAGES.twoStep);
    return;
  }
  busy(twoStepForm, true);
  say(MESSAGES.working);
  const res = await postJson('/api/community/two-step', { code });
  busy(twoStepForm, false);
  if (res.ok) {
    await finish();
    return;
  }
  say(res.status === 429 ? MESSAGES.locked : res.status > 0 && res.status < 500 ? MESSAGES.twoStep : MESSAGES.generic);
  twoStepInput?.select();
});

twoStepForm?.querySelector('[data-two-step-cancel]')?.addEventListener('click', async () => {
  await signOut();
  location.assign(`/sign-in?next=${encodeURIComponent(next)}`);
});

void start();
