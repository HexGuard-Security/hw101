import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST, files, page, ROUTES } from './dist';

/** Each section's colour, by the start of its URLs. Every other page is lime. */
const SECTIONS = { '/villages': 'cyan', '/talks': 'cyan', '/news': 'pink', '/crew': 'pink', '/forum': 'green' };
const colourOf = (path: string) => Object.entries(SECTIONS).find(([start]) => path === start || path.startsWith(`${start}/`))?.[1] ?? 'lime';
/** Every page in the build, by URL. */
const pages = files()
  .filter((f) => f.endsWith('.html') && f !== '_shell.html')
  .map((f) => `/${f.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`);

describe('the pop theme', () => {
  it('has none of the old orange left in any page, stylesheet, script or drawing', () => {
    const built = files().filter((f) => /\.(html|css|js|svg|json|xml|txt)$/.test(f));
    expect(built.some((f) => f.endsWith('.css'))).toBe(true);
    for (const f of built) {
      expect(readFileSync(join(DIST, f), 'utf8'), f).not.toMatch(/#ff5a1f|#ff713e|rgba?\(255[, ]+(90|113)[, ]+(31|62)\b|--hg-signal|--orange/i);
    }
  });

  it("gives every page its section's colour, and the server's pages green", () => {
    expect(pages).toEqual(expect.arrayContaining(ROUTES));
    for (const path of pages) expect(page(path), path).toMatch(new RegExp(`<main id="main" data-colour="${colourOf(path)}"`));
    expect(page('/_shell')).toContain('<main id="main" data-colour="green"');
  });

  it('uses all four colours on the pages made of cards', () => {
    for (const path of ['/talks', '/news', '/crew', '/invite']) {
      const cards = page(path).split('<main')[1]!;
      for (const colour of ['lime', 'cyan', 'pink', 'green']) expect(cards, `${path} ${colour}`).toMatch(new RegExp(`<(li|div)[^>]*data-colour="${colour}"`));
    }
  });

  it('defines the four colours', () => {
    const css = files().filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, f), 'utf8')).join('\n');
    for (const [name, value] of Object.entries({ lime: '#dcff24', cyan: '#39e0fb', pink: '#ff559b', green: '#45efb0' })) {
      expect(css).toMatch(new RegExp(`--pop-${name}:\\s*${value}`, 'i'));
      expect(css).toMatch(new RegExp(`\\[data-colour=["']?${name}["']?\\]\\{--colour:var\\(--pop-${name}\\)`));
    }
  });
});
