/** /join: a signed-in person chooses a handle and accepts the Code of Conduct. */
import { type Member, postJson, safeNext, whoIsHere } from './api.ts';
import { showStatus } from './status.ts';

const MESSAGES = {
  working: 'One moment…',
  handle: 'A handle is 3 to 24 letters, digits, _ or -.',
  reserved: 'That handle is kept for the site or the crew. Choose another.',
  taken: 'Someone already has that handle. Choose another.',
  adult: 'You must be 18 or over to join HW101.',
  coc: 'Please accept the Code of Conduct to join.',
  cocChanged: 'The Code of Conduct changed a moment ago. Reload the page to read it, then join.',
  turnstile: 'The spam check did not pass. Please try again.',
  tooMany: 'Too many tries for now. Please wait a while and try again.',
  notReady: 'Joining is closed for a moment. Please try again later.',
  generic: 'Something went wrong. Please try again.',
};

const params = new URLSearchParams(location.search);
const form = document.querySelector<HTMLFormElement>('form[data-join]');
const status = document.querySelector<HTMLElement>('[data-status]');
const button = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const handle = document.querySelector<HTMLInputElement>('#handle');
const displayName = document.querySelector<HTMLInputElement>('#display-name');
const adult = form?.querySelector<HTMLInputElement>('[name="adult"]');
const coc = form?.querySelector<HTMLInputElement>('[name="coc"]');
const preview = document.querySelector('[data-handle-preview]');
const widget = document.querySelector('.cf-turnstile') ?? undefined;
const say = (text: string | null) => showStatus(status, text, text !== MESSAGES.working);
const goTo = (member: Member) => location.assign(params.has('next') ? safeNext(params.get('next')) : `/u/${member.handle}`);

handle?.addEventListener('input', () => {
  if (preview) preview.textContent = handle.value.trim().toLowerCase() || 'handle';
});

async function start() {
  const here = await whoIsHere();
  if (here?.kind === 'signed-out') {
    location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    return;
  }
  if (here?.kind === 'signed-in' && here.member) {
    goTo(here.member);
    return;
  }
  if (button) button.disabled = false;
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  handle?.removeAttribute('aria-invalid');
  if (!handle?.checkValidity()) {
    handle?.setAttribute('aria-invalid', 'true');
    handle?.focus();
    say(MESSAGES.handle);
    return;
  }
  if (!adult?.checked) return say(MESSAGES.adult);
  if (!coc?.checked) return say(MESSAGES.coc);
  if (button) button.disabled = true;
  say(MESSAGES.working);
  const name = displayName?.value.trim() ?? '';
  const res = await postJson<Member>(
    '/api/community/join',
    { handle: handle.value.trim(), ...(name ? { displayName: name } : {}), cocVersion: form.dataset.cocVersion, adult: true },
    { 'x-turnstile-token': window.turnstile?.getResponse(widget) ?? '' },
  );
  if (button) button.disabled = false;
  if (widget) window.turnstile?.reset(widget);
  if (res.status === 201) {
    goTo(res.body);
    return;
  }
  const { code, reason } = res.body;
  if (code === 'HANDLE_INVALID' || code === 'HANDLE_TAKEN') {
    handle.setAttribute('aria-invalid', 'true');
    handle.focus();
  }
  say(
    code === 'HANDLE_TAKEN' ? MESSAGES.taken
    : code === 'HANDLE_INVALID' ? (reason === 'RESERVED' ? MESSAGES.reserved : MESSAGES.handle)
    : code === 'NOT_ADULT' ? MESSAGES.adult
    : code === 'COC_CHANGED' ? MESSAGES.cocChanged
    : code === 'TURNSTILE_FAILED' ? MESSAGES.turnstile
    : code === 'TOO_MANY' ? MESSAGES.tooMany
    : code === 'NOT_READY' ? MESSAGES.notReady
    : code === 'ALREADY_MEMBER' ? null
    : MESSAGES.generic,
  );
  if (code === 'ALREADY_MEMBER') void start();
});

void start();
