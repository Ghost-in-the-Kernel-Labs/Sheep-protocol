import { describe, expect, it } from 'vitest';

import { main, type Io } from '#sh/cli/main.js';
import { pageFromValues } from '#sh/project/page.js';
import good from '../fixtures/forum/good.json' with { type: 'json' };
import golden from '../golden/page.html?raw';

/** An Io over files held in a map, with every line said kept in order. */
function memory(files: Record<string, string>): Io & { readonly files: Record<string, string>; readonly said: string[] } {
  const said: string[] = [];
  return {
    files,
    said,
    read: (path) => {
      if (!(path in files)) throw new Error(`no ${path}`);
      return files[path]!;
    },
    write: (path, text) => {
      files[path] = text;
    },
    say: (line) => said.push(line),
  };
}

describe('the page from the fixtures', () => {
  it('is the golden, byte for byte', () => {
    expect(pageFromValues(good)).toEqual({ html: golden });
  });

  it('shows only the verified sites', () => {
    expect(golden).not.toContain('Bluestem Array');
    expect(golden).toContain('Prairie Sun Array');
  });

  it('is refused with each fault and its place', () => {
    expect(pageFromValues({})).toEqual({ faults: ['the values are not a list'] });
    expect(pageFromValues([good[0], { offer: null }, { bid: 1 }])).toEqual({
      faults: ['value 1: an offer is a record of fields', 'value 2: a value is a record of one key, offer, answer, site or party'],
    });
  });

  it('leaves out the answers', () => {
    const answers = good.filter((value) => 'answer' in value);
    expect(answers.length).toBeGreaterThan(0);
    expect(pageFromValues(answers)).toEqual(pageFromValues([]));
  });
});

describe('the command', () => {
  it('writes the page from the fixtures', async () => {
    const io = memory({ 'in.json': JSON.stringify(good) });
    expect(await main(['page', 'in.json', 'out.html'], io)).toBe(0);
    expect(io.files['out.html']).toBe(golden);
    expect(io.said).toEqual(['page: wrote out.html']);
  });

  it('says its usage when called wrongly', async () => {
    for (const args of [[], ['page', 'a'], ['page', 'a', 'b', 'c'], ['plot', 'a', 'b']]) {
      const io = memory({});
      expect(await main(args, io)).toBe(1);
      expect(io.said).toEqual(['usage: page|map <values.json> <page.html>']);
    }
  });

  it('refuses a file that is not JSON, and values with faults, writing nothing', async () => {
    const io = memory({ 'in.json': '{nope', 'bad.json': '[{"offer": 1}, {"site": 2}]' });
    expect(await main(['page', 'in.json', 'out.html'], io)).toBe(1);
    expect(await main(['page', 'bad.json', 'out.html'], io)).toBe(1);
    expect(io.said).toEqual(['page: in.json is not JSON', 'page: value 0: an offer is a record of fields', 'page: value 1: a site is a record of fields']);
    expect(Object.keys(io.files)).toEqual(['in.json', 'bad.json']);
  });
});
