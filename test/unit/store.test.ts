import { describe, expect, it } from 'vitest';

import { ANSWER_STATUSES, OFFER_STATUSES, STORED_FIELDS, STORED_KINDS, type Records } from '#sh/leaf/stored.js';
import { memoryStore } from '#sh/store/store.js';

const records: Records = {
  parties: { id: 101, name: 'Larkspur Woolen Mill' },
  offers: { id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 20_000, priceCents: 325, termMonths: 24, lastDay: 20_850, status: 'open' },
  answers: { id: 1, offer: 1, producer: 201, quantity: 8_000, status: 'open', buyerSigned: false, producerSigned: true },
  agreements: { id: 1, offer: 1, answer: 1, buyer: 101, producer: 201, good: 'wool', unit: 'pound', quantity: 8_000, priceCents: 325, termMonths: 24 },
  sites: {
    id: 1, name: 'Prairie Sun Array', state: 'MN', latitude: 45_100_000, longitude: -93_200_000, acres: 240,
    source: 'operator', verified: true, verifiedBy: 301, contact: 301,
  },
};

describe('the store in memory', () => {
  it('reads back each kind equal to what was written', async () => {
    const store = memoryStore();
    for (const kind of STORED_KINDS) {
      const write = { kind, record: records[kind] } as Parameters<typeof store.put>[0][number];
      await store.put([write]);
      expect(await store.get(kind, records[kind].id), kind).toEqual(records[kind]);
      expect(await store.all(kind), kind).toEqual([records[kind]]);
    }
  });

  it('holds each kind with exactly its stored fields', () => {
    expect(STORED_KINDS).toEqual(['parties', 'offers', 'answers', 'agreements', 'sites']);
    expect(OFFER_STATUSES).toEqual(['open', 'closed', 'withdrawn']);
    expect(ANSWER_STATUSES).toEqual(['open', 'agreed', 'closed']);
    for (const kind of STORED_KINDS) expect(Object.keys(records[kind]), kind).toEqual([...STORED_FIELDS[kind]]);
  });

  it('returns nothing for an id never written, and nothing of a kind never written', async () => {
    const store = memoryStore();
    await store.put([{ kind: 'parties', record: records.parties }]);
    expect(await store.get('parties', 102)).toBeUndefined();
    expect(await store.get('offers', 101)).toBeUndefined();
    expect(await store.all('offers')).toEqual([]);
  });

  it('replaces a record with the same id, and lists by id', async () => {
    const store = memoryStore();
    await store.put([
      { kind: 'parties', record: { id: 3, name: 'C' } },
      { kind: 'parties', record: { id: 1, name: 'A' } },
      { kind: 'parties', record: { id: 3, name: 'D' } },
    ]);
    expect(await store.all('parties')).toEqual([{ id: 1, name: 'A' }, { id: 3, name: 'D' }]);
  });

  it('copies records in and out', async () => {
    const store = memoryStore();
    const party = { id: 1, name: 'A' };
    await store.put([{ kind: 'parties', record: party }]);
    party.name = 'changed';
    const read = (await store.get('parties', 1))!;
    expect(read.name).toBe('A');
    (read as { name: string }).name = 'changed again';
    expect((await store.all('parties'))[0]!.name).toBe('A');
    ((await store.all('parties'))[0] as { name: string }).name = 'x';
    expect((await store.get('parties', 1))!.name).toBe('A');
  });

  it('gives the next id after the largest, 1 when empty, per kind', async () => {
    const store = memoryStore();
    expect(await store.nextId('offers')).toBe(1);
    await store.put([{ kind: 'offers', record: { ...records.offers, id: 7 } }, { kind: 'offers', record: { ...records.offers, id: 3 } }]);
    expect(await store.nextId('offers')).toBe(8);
    expect(await store.nextId('answers')).toBe(1);
  });
});
