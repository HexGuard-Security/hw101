/** /settings: the Member's profile (display name, bio, links), which emails they get, leaving HW101 and signing out. */
import { type OwnMember, patchJson, postJson, signOut, whoIsHere } from './api.ts';
import { showStatus } from './status.ts';

const MESSAGES = {
  saving: 'Saving…',
  saved: 'Saved. Your profile shows it now.',
  emailsSaved: 'Saved.',
  fields: 'Please check the highlighted fields. Links must start with https://.',
  tooMany: 'Too many changes for now. Please try again in an hour.',
  wrongHandle: 'That isn’t your handle. Type it exactly to leave.',
  generic: 'Something went wrong. Please try again.',
};

const status = document.querySelector<HTMLElement>('[data-status]');
const profile = document.querySelector<HTMLFormElement>('form[data-profile]');
const emails = document.querySelector<HTMLFormElement>('form[data-emails]');
const emailsStatus = document.querySelector<HTMLElement>('[data-emails-status]');
const leave = document.querySelector<HTMLFormElement>('form[data-leave]');
const displayName = document.querySelector<HTMLInputElement>('#display-name');
const bio = document.querySelector<HTMLTextAreaElement>('#bio');
const count = document.querySelector('[data-bio-count]');
const links = [...document.querySelectorAll<HTMLInputElement>('input[name="link"]')];
const say = (text: string | null) => showStatus(status, text, text !== MESSAGES.saving && text !== MESSAGES.saved);
const enable = (form: HTMLFormElement | null, on: boolean) => {
  for (const b of form?.querySelectorAll('button') ?? []) b.disabled = !on;
};

const emailBox = (name: 'notifyReplies' | 'digest') => emails?.querySelector<HTMLInputElement>(`[name="${name}"]`);

function fillEmails(member: OwnMember) {
  for (const name of ['notifyReplies', 'digest'] as const) {
    const box = emailBox(name);
    if (box) box.checked = member[name];
  }
}

function fill(member: OwnMember) {
  if (displayName) displayName.value = member.displayName;
  if (bio) bio.value = member.bio;
  if (count) count.textContent = String(member.bio.length);
  links.forEach((input, i) => (input.value = member.links[i] ?? ''));
  const link = document.querySelector<HTMLAnchorElement>('[data-profile-link]');
  if (link) link.href = `/u/${member.handle}`;
}

bio?.addEventListener('input', () => {
  if (count) count.textContent = String(bio.value.length);
});

async function start() {
  const here = await whoIsHere();
  if (!here) return say(MESSAGES.generic);
  if (here.kind === 'signed-out') return location.replace('/sign-in?next=%2Fsettings');
  if (!here.member) return location.replace('/join?next=%2Fsettings');
  fill(here.member);
  fillEmails(here.member);
  enable(profile, true);
  enable(emails, true);
  enable(leave, true);
}

profile?.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const el of profile.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  enable(profile, false);
  say(MESSAGES.saving);
  const res = await patchJson<OwnMember>('/api/community/me', {
    displayName: displayName?.value ?? '',
    bio: bio?.value ?? '',
    links: links.map((l) => l.value.trim()).filter(Boolean),
  });
  enable(profile, true);
  if (res.ok) {
    fill(res.body);
    return say(MESSAGES.saved);
  }
  if (res.body.code === 'INVALID') {
    const bad = res.body.fields ?? [];
    if (bad.includes('displayName')) displayName?.setAttribute('aria-invalid', 'true');
    if (bad.includes('bio')) bio?.setAttribute('aria-invalid', 'true');
    if (bad.includes('links')) for (const l of links) if (l.value.trim() && !/^https:\/\/[^\s]+\.[^\s]+$/.test(l.value.trim())) l.setAttribute('aria-invalid', 'true');
    return say(MESSAGES.fields);
  }
  say(res.status === 429 ? MESSAGES.tooMany : MESSAGES.generic);
});

emails?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const tell = (text: string) => showStatus(emailsStatus, text, text !== MESSAGES.saving && text !== MESSAGES.emailsSaved);
  enable(emails, false);
  tell(MESSAGES.saving);
  const res = await patchJson<OwnMember>('/api/community/me', { notifyReplies: emailBox('notifyReplies')?.checked ?? true, digest: emailBox('digest')?.checked ?? false });
  enable(emails, true);
  if (res.ok) fillEmails(res.body);
  tell(res.ok ? MESSAGES.emailsSaved : res.status === 429 ? MESSAGES.tooMany : MESSAGES.generic);
});

leave?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const handle = leave.querySelector<HTMLInputElement>('[name="handle"]')?.value.trim() ?? '';
  enable(leave, false);
  const res = await postJson('/api/community/leave', { handle });
  enable(leave, true);
  if (res.ok) return location.assign('/');
  say(res.body.code === 'WRONG_HANDLE' ? MESSAGES.wrongHandle : res.status === 429 ? MESSAGES.tooMany : MESSAGES.generic);
});

document.querySelector('[data-sign-out]')?.addEventListener('click', async () => {
  await signOut();
  location.assign('/');
});

void start();
