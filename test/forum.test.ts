import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST, files, page, visibleText } from './dist.ts';

// The forum's side of the build (plan 3a): its look and script in the shell, /forum/new, the home strip.
const shell = () => readFileSync(join(DIST, '_shell.html'), 'utf8');
const css = () => files().filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, f), 'utf8')).join('\n');

describe('the shell the server renders forum pages into', () => {
  it('loads the forum\'s styles and script, from this site only', () => {
    expect(css()).toContain('.forum-thread');
    expect(css()).toContain('.post-body');
    expect(css()).toMatch(/\.post-body img\s*\{[^}]*max-width:\s*100%/);
    expect(css()).toContain('.badge-winner');
    const scripts = shell().match(/<script\b[^>]*src="([^"]+)"/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    for (const tag of scripts) expect(tag).toMatch(/src="\/_astro\//);
  });
});

describe('/forum/new', () => {
  const html = () => page('/forum/new');
  it('is a form for one person, kept out of search', () => {
    expect(html()).toContain('<meta name="robots" content="noindex"');
    expect(html()).toMatch(/<form[^>]*data-new-thread/);
    expect(html().match(/<option value="[a-z-]+"/g)).toHaveLength(6);
    expect(html()).toMatch(/<input[^>]*id="thread-title"[^>]*minlength="8"[^>]*maxlength="140"/);
    expect(html()).toMatch(/<textarea[^>]*id="thread-body"[^>]*maxlength="20000"/);
    expect(visibleText(html())).toContain('Markdown');
  });
});

describe('the rest of the site', () => {
  it('has Forum in the navigation', () => {
    expect(page('/')).toMatch(/<nav aria-label="Main"[^>]*>[\s\S]*?href="\/forum"[\s\S]*?<\/nav>/);
  });

  it('has "Latest on the forum" on the home page, a plain link until the script fills it', () => {
    const home = page('/');
    expect(home).toMatch(/data-forum-recent[\s\S]*href="\/forum"/);
    expect(visibleText(home)).toContain('Latest on the forum');
  });

  it('names the report button in the Code of Conduct, and the forum in the privacy notice', () => {
    expect(visibleText(page('/code-of-conduct'))).toContain('Report');
    const privacy = visibleText(page('/privacy'));
    for (const words of ['forum', 'report', 'moderator']) expect(privacy.toLowerCase(), words).toContain(words);
    expect(privacy).toContain('titles of threads you started stay');
    expect(page('/privacy')).toContain('href="https://hwdojo.com/legal/privacy"');
  });
});

describe('server-rendered pages', () => {
  it('are known to the link check, and /forum/new is not one of them', async () => {
    const { isServerPage } = await import('./dist.ts');
    for (const p of ['/forum', '/forum/help', '/forum/t/1-x', '/forum/search', '/u/ada']) expect(isServerPage(p), p).toBe(true);
    expect(isServerPage('/forum/new')).toBe(false);
  });
});
