import { statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { issueActions } from '../src/lib/issue-actions';
import { safeNext } from '../src/scripts/api';
import { DIST, files, mainOf, page, ROUTES, visibleText } from './dist';

const magazine = '/silicon-breach';
const path = '/magazine/2027-01';
const enabled = process.env.HW101_JANUARY_2027_ENABLED === 'true';
const member = { handle: 'ada', displayName: 'Ada', bio: '', links: [], joinedAt: '2027-01-01', notifyReplies: false, digest: false };

describe('January magazine publication', () => {
  it('ships neither member file in the static build', () => {
    expect(files().filter((f) => /\.(pdf|zip)$/i.test(f))).toEqual(['files/lockpicking-flipbook.pdf']);
  });

  it.skipIf(enabled)('omits the issue, cover and promotion by default', () => {
    expect(files().filter((f) => f.startsWith('magazine/'))).toEqual([]);
    expect(files().filter((f) => /2027-0[2-5].*\.webp$/.test(f))).toEqual([]);
    expect(files()).not.toContain('silicon-breach/index.html');
    expect(mainOf(page('/'))).not.toContain(path);
    for (const route of ROUTES) expect(page(route)).not.toContain(magazine);
  });

  it.runIf(enabled)('links the magazine home throughout the site and highlights the current section', () => {
    const nav = (url: string) => page(url).match(/<nav aria-label="Main"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
    for (const url of ROUTES) {
      expect(nav(url), url).toMatch(/<a [^>]*href="\/silicon-breach"[^>]*>Silicon Breach<\/a>/);
      const footer = page(url).match(/<nav aria-label="Footer"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(footer, url).toContain('href="/silicon-breach"');
    }
    expect(nav(magazine)).toMatch(/href="\/silicon-breach"[^>]*aria-current="page"/);
    expect(nav(path)).toMatch(/href="\/silicon-breach"[^>]*aria-current="location"/);
    const home = mainOf(page(magazine));
    expect(home).toContain(`href="${path}"`);
    const introduction = visibleText(home.split('id="latest"')[0]);
    expect(introduction).toContain('Hardware Security Monthly');
    expect(introduction).toContain('By HW101');
    expect(introduction).toContain('Silicon Breach is HW101’s monthly magazine');
    expect(page(magazine)).toContain('description" content="Silicon Breach is HW101’s monthly hardware security magazine.');
    expect(introduction).toContain('Reader challenge');
    expect(introduction).not.toContain('January 2027');
    expect(home).toContain('href="#latest"');
    expect(home).toContain('id="latest"');
    expect(visibleText(home)).toContain('What travels with a photo?');
    expect(visibleText(home)).not.toContain('Previous issues');
  });

  it.runIf(enabled)('previews five covers and keeps concept months out of the issue catalogue', () => {
    const home = mainOf(page(magazine));
    const stack = home.match(/<figure\b[\s\S]*?<\/figure>/)?.[0] ?? '';
    expect(stack).toContain(`src="${path}/cover.webp"`);
    expect(stack.match(/type="radio"/g)).toHaveLength(5);
    expect(stack).toMatch(/<input\b[^>]+value="January"[^>]+checked/);
    expect(visibleText(stack)).toContain('February–May 2027 are cover concepts.');
    const built = files();
    for (const month of ['02', '03', '04', '05']) {
      const file = `magazine/cover-concepts/2027-${month}.webp`;
      expect(stack).toContain(`src="/${file}"`);
      expect(statSync(join(DIST, file)).size).toBeLessThan(150 * 1024);
      expect(home).not.toContain(`href="/magazine/2027-${month}`);
      expect(built).not.toContain(`magazine/2027-${month}/index.html`);
    }
  });

  it.runIf(enabled)('publishes a public teaser and cover with one path back from registration', () => {
    expect(statSync(join(DIST, path, 'cover.webp')).size).toBeLessThan(400 * 1024);
    expect(mainOf(page('/'))).toContain(`href="${path}"`);
    for (const url of ['/', magazine, path]) {
      const html = mainOf(page(url));
      expect(visibleText(html)).not.toMatch(/HexGuard’s (monthly|hardware security) magazine/i);
      expect(html).toContain(`src="${path}/cover.webp"`);
      expect(html).toContain('href="/sign-in?next=%2Fmagazine%2F2027-01"');
      expect(html).not.toContain('/api/community/magazine');
      expect(visibleText(html)).toContain('Register free to read');
    }
    expect(visibleText(page(path))).toContain('HW101’s hardware security magazine is free for every HW101 member');
    expect(visibleText(page(path))).toContain('The 499 ms puzzle');
    expect(visibleText(page(path))).toContain('Three photos finish saving after the camera light goes dark');
  });
});

describe('magazine links', () => {
  it('asks guests to sign in and account holders to finish joining, returning both to the issue', () => {
    for (const landing of [false, true]) {
      const guest = issueActions({ kind: 'signed-out' }, path, landing);
      expect(issueActions(null, path, landing)).toEqual(guest);
      const account = issueActions({ kind: 'signed-in', member: null }, path, landing);
      for (const [links, route] of [[guest, '/sign-in'], [account, '/join']] as const) {
        const url = new URL(links.primary.href, 'https://hw101.me');
        expect(url.pathname).toBe(route);
        expect(safeNext(url.searchParams.get('next'))).toBe(path);
        expect(JSON.stringify(links)).not.toContain('/api/');
      }
    }
  });

  it('takes members from the home page to the reader and protected PDF without another signup', () => {
    const reader = { kind: 'signed-in', member } as const;
    expect(issueActions(reader, path, false).primary.href).toBe(path);
    const actions = issueActions(reader, path, true);
    expect(actions.primary.href).toBe('#reader');
    expect(actions.secondary?.href).toBe('/api/community/magazine/2027-01/issue.pdf');
  });
});
