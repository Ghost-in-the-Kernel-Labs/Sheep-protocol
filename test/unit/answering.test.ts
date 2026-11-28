import { describe, expect, it } from 'vitest';

import { answer, openQuantity, standing } from '#sh/forum/answer.js';
import type { StoredOffer } from '#sh/leaf/stored.js';
import { memoryStore } from '#sh/store/store.js';

const offer: StoredOffer = { id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 100, status: 'open' };
const fields = { offer: 1, producer: 201, quantity: 2000 };

async function market(stored: StoredOffer = offer) {
  const store = memoryStore();
  await store.put([
    { kind: 'parties', record: { id: 101, name: 'Larkspur Woolen Mill' } },
    { kind: 'parties', record: { id: 201, name: 'Hollow Creek Farm' } },
    { kind: 'offers', record: stored },
  ]);
  return store;
}

const agreement = { id: 1, offer: 1, answer: 9, buyer: 101, producer: 201, good: 'wool', unit: 'pound', quantity: 4000, priceCents: 350, termMonths: 12 } as const;

describe('answering an offer', () => {
  it('writes a good answer, open and unsigned, and it reads back from the store', async () => {
    const store = await market();
    const record = { id: 1, ...fields, status: 'open', buyerSigned: false, producerSigned: false };
    expect(await answer(store, fields, 100)).toEqual({ ok: true, record });
    expect(await store.get('answers', 1)).toEqual(record);
    expect(await answer(store, { ...fields, quantity: 5000 }, 0)).toMatchObject({ ok: true, record: { id: 2 } });
  });

  it('refuses more than the offer has open', async () => {
    const store = await market();
    await store.put([{ kind: 'agreements', record: agreement }]);
    expect(await openQuantity(store, offer)).toBe(1000);
    expect(await answer(store, fields, 50)).toEqual({ ok: false, faults: ['quantity 2000 is more than the 1000 pound the offer has open'] });
    expect(await answer(store, { ...fields, quantity: 1000 }, 50)).toMatchObject({ ok: true });
  });

  it('counts only the offer\'s own agreements as taken', async () => {
    const store = await market();
    await store.put([{ kind: 'agreements', record: { ...agreement, offer: 2 } }, { kind: 'agreements', record: { ...agreement, id: 2, quantity: 500 } }]);
    expect(await openQuantity(store, offer)).toBe(4500);
  });

  it('refuses an offer that is closed, withdrawn, or past its last day', async () => {
    for (const stored of [{ ...offer, status: 'closed' }, { ...offer, status: 'withdrawn' }] as const) {
      const store = await market(stored);
      expect(await answer(store, fields, 50)).toEqual({ ok: false, faults: ['offer 1 is not open to answers'] });
      expect(await store.all('answers')).toEqual([]);
    }
    expect(await answer(await market(), fields, 101)).toEqual({ ok: false, faults: ['offer 1 is not open to answers'] });
    expect(standing(offer, 100)).toBe(true);
    expect(standing(offer, 101)).toBe(false);
  });

  it('refuses an answer from the offer\'s own buyer', async () => {
    const store = await market();
    expect(await answer(store, { ...fields, producer: 101 }, 50)).toEqual({ ok: false, faults: ['the answer is from the offer\'s own buyer'] });
  });

  it('refuses an unknown party, an unknown offer, malformed fields and a posted id, writing nothing', async () => {
    const store = await market();
    expect(await answer(store, { ...fields, producer: 202 }, 50)).toEqual({ ok: false, faults: ['party 202 is not a party the forum holds'] });
    expect(await answer(store, { ...fields, offer: 7 }, 50)).toEqual({ ok: false, faults: ['offer 7 is not an offer the forum holds'] });
    expect(await answer(store, { ...fields, note: 'x' }, 50)).toEqual({ ok: false, faults: ['note is not a field of an answer'] });
    expect(await answer(store, { ...fields, id: 3 }, 50)).toEqual({ ok: false, faults: ['id is given by the forum, not posted'] });
    expect(await answer(store, 7, 50)).toEqual({ ok: false, faults: ['an answer is a record of fields'] });
    expect(await store.all('answers')).toEqual([]);
  });
});
