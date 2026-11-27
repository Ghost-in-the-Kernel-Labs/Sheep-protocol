import { describe, expect, it } from 'vitest';

import { GOODS, isGood } from '#sh/leaf/good.js';

describe('a good', () => {
  it('is one of two, in this order', () => {
    expect(GOODS).toEqual(['lamb', 'wool']);
  });

  it('is recognised by name', () => {
    for (const good of ['lamb', 'wool']) expect(isGood(good)).toBe(true);
  });

  it('is nothing else', () => {
    for (const other of ['beef', '', 'Wool', 1, null, undefined, ['wool']]) expect(isGood(other)).toBe(false);
  });
});
