/** /settings: the Member's profile (display name, bio, links), leaving HW101 and signing out. */
import { type Member, patchJson, postJson, signOut, whoIsHere } from './api.ts';

const MESSAGES = {
  saving: 'Saving…',
  saved: 'Saved. Your profile shows it now.',
  fields: 'Please check the highlighted fields. Links must start with https://.',
  tooMany: 'Too many changes for now. Please try again in an hour.',
  wrongHandle: 'That isn’t your handle. Type it exactly to leave.',
  generic: 'Something went wrong. Please try again.',
};

const status = document.querySelector<HTMLElement>('[data-status]');
const profile = document.querySelector<HTMLFormElement>('form[data-profile]');
const leave = document.querySelector<HTMLFormElement>('form[data-leave]');
const displayName = document.querySelector<HTMLInputElement>('#display-name');
const bio = document.querySelector<HTMLTextAreaElement>('#bio');
const count = document.querySelector('[data-bio-count]');
const links = [...document.querySelectorAll<HTMLInputElement>('input[name="link"]')];
const say = (text: string | null) => {
  if (status) status.textContent = text ?? '';
};
const enable = (form: HTMLFormElement | null, on: boolean) => {
  for (const b of form?.querySelectorAll('button') ?? []) b.disabled = !on;
};

function fill(member: Member) {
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
  enable(profile, true);
  enable(leave, true);
}

profile?.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const el of profile.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  enable(profile, false);
  say(MESSAGES.saving);
  const res = await patchJson<Member>('/api/community/me', {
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
