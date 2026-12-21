/**
 * The header's account slot. The page ships a plain "Sign in" link, so it works without JavaScript and
 * the HTML is the same for everyone (ADR 0010 in hwdojo). Once the server says who is here, it becomes
 * "Join" for someone signed in who hasn't joined, or the Member's @handle and Settings.
 */
import { isCurrent } from './api.ts';
import { initialVisitor } from './initial-visitor.ts';

const slot = document.querySelector<HTMLElement>('[data-account]');
const link = (href: string, text: string) => Object.assign(document.createElement('a'), { href, textContent: text });

// Pages the server renders share one shell, whose navigation can't know where it is.
for (const a of document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Main"] a')) {
  if (isCurrent(a.pathname, location.pathname)) a.setAttribute('aria-current', 'page');
}

if (slot) {
  const here = await initialVisitor;
  const back = encodeURIComponent(location.pathname + location.search);
  if (here?.kind === 'signed-in' && here.member) slot.replaceChildren(link(`/u/${here.member.handle}`, `@${here.member.handle}`), link('/settings', 'Settings'));
  else if (here?.kind === 'signed-in') slot.replaceChildren(link(`/join?next=${back}`, 'Join'));
  else if (here?.kind === 'signed-out' && !location.pathname.startsWith('/sign-in')) slot.querySelector('a')?.setAttribute('href', `/sign-in?next=${back}`);
}
