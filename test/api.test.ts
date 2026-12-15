import { describe, expect, it } from 'vitest';
import { safeNext } from '../src/scripts/api.ts';

describe('safeNext', () => {
  it('follows only paths on this site', () => {
    expect(safeNext('/u/ada')).toBe('/u/ada');
    expect(safeNext('/forum?x=1')).toBe('/forum?x=1');
    for (const bad of [null, '', '//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)']) expect(safeNext(bad)).toBe('/');
  });
});
