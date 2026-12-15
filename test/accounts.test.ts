import { describe, expect, it } from 'vitest';
import { page, visibleText } from './dist.ts';

// Accounts on hw101.me (plan 2): sign-in, joining and settings are pages for one person, kept out of search.
export const ACCOUNT_ROUTES = ['/sign-in'];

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

  it('says who can join and that reading needs no account', () => {
    const text = visibleText(html());
    expect(text).toContain('You must be 18 or over to join HW101');
    expect(text).toContain('Anyone can read without an account');
  });

  it('links the Code of Conduct and the privacy notice', () => {
    expect(html()).toContain('href="/code-of-conduct"');
    expect(html()).toContain('href="/privacy"');
  });

  it('renders the Turnstile box', () => {
    expect(html()).toContain('class="cf-turnstile"');
  });
});
