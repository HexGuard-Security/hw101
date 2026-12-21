import { januaryEnabled, publicationPath } from './magazine';

/** One place for HW101's links: every page reads them from here. */
export const SITE = {
  name: 'HW101',
  url: 'https://hw101.me',
  email: 'hello@hw101.me',
  discord: 'https://discord.gg/uA3yCAJTCn',
} as const;

/** The community's accounts. Their handles say h101; the community's name is HW101. */
export const SOCIALS = [
  { label: 'Discord', href: SITE.discord, handle: 'HW101 server' },
  { label: 'X', href: 'https://x.com/h101_me', handle: '@h101_me' },
  { label: 'Instagram', href: 'https://www.instagram.com/h101.me/', handle: '@h101.me' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hardwarehackingvillage101/', handle: 'Hardware Hacking Village 101' },
] as const;

export const NAV = [
  { href: '/forum', label: 'Forum' },
  ...(januaryEnabled ? [{ href: publicationPath, label: 'Silicon Breach' }] : []),
  { href: '/villages', label: 'Villages' },
  { href: '/talks', label: 'Talks' },
  { href: '/news', label: 'News' },
  { href: '/crew', label: 'Crew' },
  { href: '/invite', label: 'Invite us' },
] as const;

/** The Code of Conduct in force: its date. Joining accepts this version (the server reads it from dist/community.json). */
export const COC_VERSION = '2026-12-15';
