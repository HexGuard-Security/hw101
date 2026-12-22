import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST, files, mainOf, page, ROUTES, SEASIDES_YEARS, visibleText, isServerPage } from './dist.ts';

const CREW = ["Adlin Seedon D'Souza", 'Sanju Patil', 'Mohd. Arif', 'Fazalu', 'Abhinav', 'Minhaj', 'Muhsin', 'Rageet', 'Kiran Gupta', 'Kartheek', 'Chanchal Kalnarayan'];

describe('villages', () => {
  it('links every edition newest first and lets organisers invite HW101', () => {
    const html = mainOf(page('/villages'));
    const years = [...html.matchAll(/<a\b[^>]*\bhref="\/villages\/seasides-(\d{4})"/g)].map((m) => Number(m[1]));
    expect([...new Set(years)]).toEqual(SEASIDES_YEARS);
    expect(html).toContain('href="/invite"');
  });

  it('keeps the conference history and break years distinct from village editions', () => {
    const text = visibleText(mainOf(page('/villages')));
    expect(text).toMatch(/2021.*COVID-19.*Ham Village at BSides Ahmedabad.*2022/s);
    expect(text).not.toMatch(/Seedon|Kali on Wheels/i);
    const built = files();
    for (const year of [2019, 2021, 2024]) {
      expect(text).toContain(String(year));
      expect(built).not.toContain(`villages/seasides-${year}/index.html`);
    }
  });

  it('dates each story, links its sources and connects adjacent editions across breaks', () => {
    const months = { 2026: 'Feb', 2025: 'Feb', 2023: 'Sep', 2022: 'Aug', 2020: 'Mar' };
    SEASIDES_YEARS.forEach((year, index) => {
      const html = mainOf(page(`/villages/seasides-${year}`));
      const text = visibleText(html);
      expect(text).toMatch(/Seasides/i);
      expect(text).toContain(String(year));
      expect(text).toMatch(new RegExp(`\\b${months[year]}`, 'i'));
      expect(html).toMatch(/<a\b[^>]*\bhref="https:\/\/[^"]+"/);
      expect(html).toContain('href="/villages"');
      for (const adjacent of [SEASIDES_YEARS[index - 1], SEASIDES_YEARS[index + 1]]) {
        if (adjacent) expect(html, String(year)).toContain(`href="/villages/seasides-${adjacent}"`);
      }
    });
  });

  it('keeps gallery images available and described for readers without images', () => {
    for (const year of SEASIDES_YEARS) {
      const html = mainOf(page(`/villages/seasides-${year}`));
      const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
      if (year === 2026 || year === 2025) expect(imgs.some((img) => /\balt="[^"]+"/.test(img)), String(year)).toBe(true);
      for (const img of imgs) {
        expect(img).toMatch(/\balt="[^"]*"/);
        const src = img.match(/\bsrc="(\/[^"]+)"/)?.[1];
        expect(src, img).toBeTruthy();
        expect(statSync(join(DIST, src!)).isFile(), src).toBe(true);
      }
    }
  });

  it('the 2026 village keeps its dates, activities and crew', () => {
    const html = mainOf(page('/villages/seasides-2026'));
    const text = visibleText(html);
    for (const s of ['soldering', 'hardware track', 'geoguessr', 'ctf', '19', '21']) expect(text.toLowerCase()).toContain(s);
    for (const name of CREW) expect(text).toContain(name);
  });

  it('shows the photographed badge on both pages and credits the 2026 resources', () => {
    const badge = mainOf(page('/villages/seasides-2026'));
    expect(visibleText(badge)).toContain('Rahul Thareja');
    for (const html of [mainOf(page('/villages')), badge]) {
      expect(html).toContain('src="/images/villages/2026-roulette-lit.webp"');
      expect(html).not.toMatch(/data-roulette|data-spin/);
    }
    for (const href of [
      'https://github.com/c1ph3r-fsocitey/Seasides-Roulette-2026-Badge',
      'https://www.tindie.com/products/c1ph3r_fsocitey/seasides-goa-2026-roulette-badge-badgelife/',
      'https://www.youtube.com/watch?v=ZQ3KkoV0kHc',
      'https://www.youtube.com/watch?v=WI-bztF82Ww',
    ]) expect(badge).toContain(`href="${href}"`);
  });

  it('offers the galleries as ordinary links', () => {
    for (const [year, count] of [[2020, 4], [2022, 6], [2023, 5], [2025, 15], [2026, 4]] as const) {
      const html = mainOf(page('/villages/seasides-' + year));
      const links = [...html.matchAll(/<a\b[^>]*href="(\/images\/[^"]+)"[^>]*data-image/g)];
      expect(links.length).toBeGreaterThanOrEqual(count);
      for (const [, src] of links) expect(html).toContain('src="' + src + '"');
    }
  });

  it('the 2025 village keeps its villages, badges and crew', () => {
    const text = visibleText(mainOf(page('/villages/seasides-2025')));
    for (const s of ['flipper zero', 'ham', 'lock picking', 'drone', 'ics', 'soldering', '20', '22']) expect(text.toLowerCase()).toContain(s);
    expect(text).toContain('Fazalu Rahman');
  });
});

describe('the home page', () => {
  it('shows the latest village when none is upcoming', () => {
    const home = mainOf(page('/'));
    const feature = home.match(/<a[^>]*href="\/villages\/seasides-2026"[\s\S]*?<\/a>/)?.[0] ?? '';
    expect(feature).toContain('Latest village');
  });

  it('lists the three newest news posts', () => {
    const home = mainOf(page('/'));
    const news = home.match(/href="\/news\/[^"]+"/g) ?? [];
    expect(new Set(news).size).toBe(3);
  });
});

describe('crew, talks and news', () => {
  it('crew shows all 11 names in order, with no roles', () => {
    const text = visibleText(mainOf(page('/crew')));
    let at = -1;
    for (const name of CREW) {
      const i = text.indexOf(name);
      expect(i, name).toBeGreaterThan(at);
      at = i;
    }
    expect(text).not.toMatch(/\b(Village Lead|Technical Lead|Operations Lead|Challenge Designer|Swags Designer|Resource Manager|Event Coordinator|Top-G|Dr\. IoT|Founder|Organi[sz]er)\b/);
  });

  it('talks are listed newest first, with event and speakers', () => {
    const html = mainOf(page('/talks'));
    const dates = [...html.matchAll(/<time datetime="(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]!);
    expect(dates.length).toBeGreaterThan(2);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(visibleText(html)).toContain("Adlin Seedon D'Souza");
  });

  it('news lists posts newest first, each with its own page', () => {
    const html = mainOf(page('/news'));
    const links = [...html.matchAll(/href="(\/news\/[^"]+)"/g)].map((m) => m[1]!);
    expect(links.length).toBeGreaterThan(3);
    for (const l of new Set(links)) expect(page(l)).toContain('<h1');
    const dates = [...html.matchAll(/<time datetime="(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]!);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('the build', () => {
  it('every image is WebP and under 400 KB', () => {
    const images = files().filter((f) => f.startsWith('images/'));
    expect(images.length).toBeGreaterThan(10);
    for (const f of images) {
      expect(f).toMatch(/\.webp$/);
      expect(statSync(join(DIST, f)).size, f).toBeLessThan(400 * 1024);
    }
  });

  it('every page in ROUTES exists', () => {
    for (const r of ROUTES) expect(() => page(r), r).not.toThrow();
  });

  it('every internal link points at a page that exists', () => {
    for (const f of files().filter((x) => x.endsWith('.html'))) {
      const html = readFileSync(join(DIST, f), 'utf8');
      for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
        if (/\.(css|svg|woff2|webp|pdf|png|ico)$/.test(href!) || href!.startsWith('/_astro/') || isServerPage(href!)) continue;
        expect(() => page(href!), `${f} → ${href}`).not.toThrow();
      }
    }
  });
});

describe('invite, code of conduct and privacy', () => {
  it('invite explains what a village needs and what HW101 brings, and has a labelled form with Turnstile', () => {
    const html = mainOf(page('/invite'));
    const text = visibleText(html);
    for (const s of ['What a village needs', 'What HW101 brings', 'power', 'tables', 'badges']) expect(text).toContain(s);
    expect(html).toContain('data-invite');
    for (const name of ['name', 'email', 'event', 'when', 'where', 'message']) {
      const id = html.match(new RegExp(`<(input|textarea)[^>]*name="${name}"[^>]*id="([^"]+)"|<(input|textarea)[^>]*id="([^"]+)"[^>]*name="${name}"`));
      expect(id, name).not.toBeNull();
      const fieldId = id![2] ?? id![4];
      expect(html, name).toContain(`for="${fieldId}"`);
    }
    expect(html).toContain('class="cf-turnstile"');
    expect(page('/invite')).toMatch(/<script[^>]*src="\/_astro\/[^"]+\.js"/);
  });

  it('the code of conduct covers villages, Discord and the forum, and says where to report', () => {
    const text = visibleText(mainOf(page('/code-of-conduct')));
    for (const s of ['villages', 'Discord', 'forum', 'hello@hw101.me']) expect(text).toContain(s);
  });

  it('privacy names HexGuard Security as controller and hello@hw101.me, and how long invites are kept', () => {
    const text = visibleText(mainOf(page('/privacy')));
    for (const s of ['HexGuard Security', 'hello@hw101.me', '12 months']) expect(text).toContain(s);
  });
});
