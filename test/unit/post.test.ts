import { describe, expect, it } from 'vitest';

import { post } from '#sh/forum/post.js';
import { memoryStore } from '#sh/store/store.js';

const fields = { buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 20_800 };

async function withBuyer() {
  const store = memoryStore();
  await store.put([{ kind: 'parties', record: { id: 101, name: 'Larkspur Woolen Mill' } }]);
  return store;
}

describe('posting an offer', () => {
  it('writes a good offer, open, with the next id, and it reads back from the store', async () => {
    const store = await withBuyer();
    const first = await post(store, fields);
    expect(first).toEqual({ ok: true, record: { id: 1, ...fields, status: 'open' } });
    expect(await store.get('offers', 1)).toEqual({ id: 1, ...fields, status: 'open' });
    const second = await post(store, { ...fields, quantity: 10 });
    expect(second.ok && second.record.id).toBe(2);
    expect(await store.all('offers')).toHaveLength(2);
  });

  it('refuses an offer from a party the store does not hold, writing nothing', async () => {
    const store = await withBuyer();
    expect(await post(store, { ...fields, buyer: 102 })).toEqual({ ok: false, faults: ['party 102 is not a party the forum holds'] });
    expect(await store.all('offers')).toEqual([]);
  });

  it('refuses a malformed offer in the leaf\'s words, writing nothing', async () => {
    const store = await withBuyer();
    expect(await post(store, { ...fields, good: 'goat', note: 'hi' })).toEqual({
      ok: false, faults: ['note is not a field of an offer', 'good is not one of the goods'],
    });
    expect(await post(store, 'an offer')).toEqual({ ok: false, faults: ['an offer is a record of fields'] });
    expect(await store.all('offers')).toEqual([]);
  });

  it('refuses an offer that names its own id, writing nothing', async () => {
    const store = await withBuyer();
    expect(await post(store, { ...fields, id: 9 })).toEqual({ ok: false, faults: ['id is given by the forum, not posted'] });
    expect(await store.all('offers')).toEqual([]);
  });
});
