import { describe, expect, it } from 'vitest';
import { forumMessage } from '../src/data/forum.ts';
import { fresh, isCurrent, safeNext, signInError, withoutFresh } from '../src/scripts/api.ts';

describe('safeNext', () => {
  it('follows only paths on this site', () => {
    expect(safeNext('/u/ada')).toBe('/u/ada');
    expect(safeNext('/forum?x=1')).toBe('/forum?x=1');
    expect(safeNext('/u/ada#links')).toBe('/u/ada#links');
    for (const bad of [null, '', '//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', '/\t/evil.example', '/\n/evil.example', '/\r\\evil.example', ' //evil.example', '/.//evil.example']) {
      expect(safeNext(bad), JSON.stringify(bad)).toBe('/');
    }
  });
});

describe('signInError', () => {
  it('knows a disabled account, whose error the server adds after the page\'s own', () => {
    expect(signInError('?next=%2Fforum&error=oauth&error=BANNED_USER&error_description=x')).toBe('disabled');
    expect(signInError('?error=oauth')).toBe('oauth');
    expect(signInError('?error=access_denied')).toBe('oauth');
    expect(signInError('?next=%2F')).toBeNull();
  });
});

describe('fresh', () => {
  it('gives an address no cache has seen, keeping the page and the post', () => {
    expect(fresh('/forum/t/1-x?page=2#post-9', 1700)).toBe('/forum/t/1-x?page=2&fresh=1700#post-9');
    expect(fresh('/forum/t/1-x?fresh=3#post-9', 1700)).toBe('/forum/t/1-x?fresh=1700#post-9');
  });

  it('and back to the plain address, or null when there is nothing to take off', () => {
    expect(withoutFresh('/forum/t/1-x?page=2&fresh=1700#post-9')).toBe('/forum/t/1-x?page=2#post-9');
    expect(withoutFresh('/forum/t/1-x?fresh=1700')).toBe('/forum/t/1-x');
    expect(withoutFresh('/forum/t/1-x?page=2')).toBeNull();
  });
});

describe('isCurrent', () => {
  it('marks the section a page is in', () => {
    for (const path of ['/forum', '/forum/help', '/forum/t/1-x']) expect(isCurrent('/forum', path), path).toBe(true);
    for (const path of ['/', '/forums', '/u/forum']) expect(isCurrent('/forum', path), path).toBe(false);
  });
});

describe('a hidden thread or post', () => {
  it('is refused in words that fit a reply and an edit', () => {
    expect(forumMessage({ code: 'HIDDEN' })).toBe('A moderator hid this, so it can’t be edited or answered.');
  });
});
