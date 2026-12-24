import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, page, SEASIDES_YEARS, visibleText } from './dist.ts';

// Accounts on hw101.me (plan 2): sign-in, joining and settings are pages for one person, kept out of search.
export const ACCOUNT_ROUTES = ['/sign-in', '/join', '/settings', '/email-preferences'];

describe('account pages', () => {
  it('are kept out of search, with one h1 and a title ending "· HW101"', () => {
    for (const path of ACCOUNT_ROUTES) {
      const html = page(path);
      expect(html, path).toContain('<meta name="robots" content="noindex"');
      expect(html, path).not.toContain('rel="canonical"');
      expect(html.match(/<h1\b/g), path).toHaveLength(1);
      expect(html, path).toMatch(/<title>[^<]+· HW101<\/title>/);
    }
  });
});

describe('/sign-in', () => {
  const html = () => page('/sign-in');

  it('has the email, code and two-step steps, and the buttons for providers come from the server', () => {
    for (const step of ['email', 'code', 'two-step']) expect(html()).toMatch(new RegExp(`<form[^>]*data-step="${step}"`));
    expect(html()).toMatch(/data-providers[^>]*hidden/);
    expect(html()).toContain('data-provider="google"');
    expect(html()).toContain('data-provider="github"');
  });

  it('says who can join and that reading the forum needs no account', () => {
    const text = visibleText(html());
    expect(text).toContain('You must be 18 or over to join HW101');
    expect(text).toContain('Anyone can read the forum without an account');
  });

  it('links the Code of Conduct and the privacy notice', () => {
    expect(html()).toContain('href="/code-of-conduct"');
    expect(html()).toContain('href="/privacy"');
  });

  it('renders the Turnstile box', () => {
    expect(html()).toContain('class="cf-turnstile"');
  });
});

describe('/join', () => {
  const html = () => page('/join');

  it('asks for a handle, the 18+ confirmation and the Code of Conduct', () => {
    expect(html()).toMatch(/<input[^>]*id="handle"[^>]*pattern="\[a-zA-Z0-9_-\]\{3,24\}"/);
    expect(html()).toMatch(/<input[^>]*type="checkbox"[^>]*name="adult"[^>]*required/);
    expect(html()).toMatch(/<input[^>]*type="checkbox"[^>]*name="coc"[^>]*required/);
    expect(html()).toContain('href="/code-of-conduct"');
    expect(visibleText(html())).toContain("I'm 18 or over");
    expect(html()).toContain('class="cf-turnstile"');
  });

  it('sends the Code of Conduct version the page was built with', () => {
    const { cocVersion } = JSON.parse(readFileSync(join(DIST, 'community.json'), 'utf8')) as { cocVersion: string };
    expect(html()).toContain(`data-coc-version="${cocVersion}"`);
  });
});

describe('/settings', () => {
  const html = () => page('/settings');

  it('edits the profile: display name, bio and four links', () => {
    expect(html()).toMatch(/<input[^>]*id="display-name"[^>]*maxlength="50"/);
    expect(html()).toMatch(/<textarea[^>]*id="bio"[^>]*maxlength="280"/);
    expect(html().match(/name="link"/g)).toHaveLength(4);
  });

  it('leaves HW101 by typing the handle, and points to hwdojo.com to delete the whole account', () => {
    expect(html()).toContain('data-leave');
    expect(visibleText(html())).toContain('Leave HW101');
    expect(html()).toContain('href="https://hwdojo.com/account"');
  });
});

describe('emails', () => {
  it('/settings has a switch for emails about replies and one for the weekly digest, saying what each is', () => {
    const html = page('/settings');
    expect(html).toMatch(/<form[^>]*data-emails/);
    for (const name of ['notifyReplies', 'digest']) expect(html).toMatch(new RegExp(`<input[^>]*type="checkbox"[^>]*name="${name}"`));
    const text = visibleText(html);
    expect(text).toContain('at most one an hour for each thread');
    expect(text).toContain('every Monday');
  });

  it('/email-preferences changes nothing until its button is pressed', () => {
    const html = page('/email-preferences');
    expect(html).toMatch(/<button[^>]*data-turn-off[^>]*hidden/);
    expect(html).toContain('href="/settings"');
  });
});

describe('what the server needs from the build (ADR 0010 in hwdojo)', () => {
  it('a page shell with each marker exactly once, in the site\'s own frame', () => {
    const file = join(DIST, '_shell.html');
    expect(existsSync(file)).toBe(true);
    expect(existsSync(join(DIST, 'shell'))).toBe(false);
    const shell = readFileSync(file, 'utf8');
    for (const marker of ['<!--hw101:title-->', '<!--hw101:description-->', '<!--hw101:canonical-->', '<!--hw101:main-->']) {
      expect(shell.split(marker), marker).toHaveLength(2);
    }
    expect(shell).toMatch(/<title><!--hw101:title--><\/title>/);
    expect(shell).toContain('<meta name="description" content="<!--hw101:description-->"');
    expect(shell).toContain('<link rel="canonical" href="<!--hw101:canonical-->"');
    expect(shell).toMatch(/<main id="main" data-colour="green"><!--hw101:main--><\/main>/);
    expect(shell).toContain('<meta name="color-scheme" content="dark"');
    expect(shell).toContain('class="site-header"');
  });

  it('community.json names the Code of Conduct in force, as shown on its page', () => {
    const { cocVersion } = JSON.parse(readFileSync(join(DIST, 'community.json'), 'utf8')) as { cocVersion: string };
    expect(cocVersion).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(visibleText(page('/code-of-conduct'))).toContain(`Version ${cocVersion}`);
  });

  it('community.json names every village, for badges, as its page is addressed', () => {
    const { villages } = JSON.parse(readFileSync(join(DIST, 'community.json'), 'utf8')) as { villages: { slug: string; name: string }[] };
    expect(villages).toEqual(SEASIDES_YEARS.map((year) => ({ slug: `seasides-${year}`, name: `Seasides ${year}` })));
    for (const v of villages) expect(page(`/villages/${v.slug}`)).toContain('<h1');
  });
});

describe('who is signed in, in the header', () => {
  it('every page has the account slot, a plain sign-in link until the script knows better', () => {
    for (const path of ['/', '/villages', '/news', '/invite', '/privacy', '/404', '/sign-in', '/join', '/settings']) {
      expect(page(path), path).toMatch(/<div[^>]*data-account[^>]*>\s*<a[^>]*href="\/sign-in"/);
    }
    const shell = readFileSync(join(DIST, '_shell.html'), 'utf8');
    expect(shell).toMatch(/data-account/);
  });
});

describe('/privacy', () => {
  it('says what an account keeps, how to leave and how to delete everything', () => {
    const text = visibleText(page('/privacy'));
    for (const words of ['handle', '18 or over', 'Code of Conduct', 'Leave HW101', 'hwdojo.com/account', 'email address']) expect(text, words).toContain(words);
    expect(text).toContain('never shown');
    for (const words of ['weekly digest', 'without signing in', 'village badges', 'where a photo was taken', 'within 30 days']) expect(text, words).toContain(words);
  });
});
