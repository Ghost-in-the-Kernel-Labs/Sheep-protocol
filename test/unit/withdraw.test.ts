import { describe, expect, it } from 'vitest';

import { expire, withdraw } from '#sh/forum/withdraw.js';
import type { StoredAnswer, StoredOffer } from '#sh/leaf/stored.js';
import { memoryStore, type Store } from '#sh/store/store.js';

const offer: StoredOffer = { id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 100, status: 'open' };
const open: StoredAnswer = { id: 1, offer: 1, producer: 201, quantity: 2000, status: 'open', buyerSigned: true, producerSigned: false };
const agreed: StoredAnswer = { ...open, id: 2, status: 'agreed', producerSigned: true };
const elsewhere: StoredAnswer = { ...open, id: 3, offer: 2 };

async function market(offers: StoredOffer[] = [offer, { ...offer, id: 2, lastDay: 200 }]): Promise<Store> {
  const store = memoryStore();
  await store.put([...offers.map((record) => ({ kind: 'offers' as const, record })), ...[open, agreed, elsewhere].map((record) => ({ kind: 'answers' as const, record }))]);
  return store;
}

const statuses = async (store: Store) => (await store.all('answers')).map((answer) => answer.status);

describe('withdrawing an offer', () => {
  it('is its own buyer\'s, and closes its answers not signed by both', async () => {
    const store = await market();
    expect(await withdraw(store, 1, 101)).toEqual({ ok: true, record: { ...offer, status: 'withdrawn' } });
    expect((await store.get('offers', 1))!.status).toBe('withdrawn');
    expect(await statuses(store)).toEqual(['closed', 'agreed', 'open']);
  });

  it('is refused to any other party, writing nothing', async () => {
    const store = await market();
    expect(await withdraw(store, 1, 201)).toEqual({ ok: false, faults: ['party 201 is not the buyer of offer 1'] });
    expect((await store.get('offers', 1))!.status).toBe('open');
    expect(await statuses(store)).toEqual(['open', 'agreed', 'open']);
  });

  it('is refused for an offer not held or not open', async () => {
    expect(await withdraw(await market(), 9, 101)).toEqual({ ok: false, faults: ['offer 9 is not an offer the forum holds'] });
    expect(await withdraw(await market([{ ...offer, status: 'closed' }]), 1, 101)).toEqual({ ok: false, faults: ['offer 1 is not open'] });
  });
});

describe('expiry', () => {
  it('closes an open offer once the day is past its last day, with its answers not signed by both', async () => {
    const store = await market();
    expect(await expire(store, 100)).toEqual([]);
    expect((await store.get('offers', 1))!.status).toBe('open');
    expect(await expire(store, 101)).toEqual([{ ...offer, status: 'closed' }]);
    expect((await store.get('offers', 1))!.status).toBe('closed');
    expect((await store.get('offers', 2))!.status).toBe('open');
    expect(await statuses(store)).toEqual(['closed', 'agreed', 'open']);
  });

  it('leaves a withdrawn offer withdrawn', async () => {
    const store = await market([{ ...offer, status: 'withdrawn' }]);
    expect(await expire(store, 500)).toEqual([]);
    expect((await store.get('offers', 1))!.status).toBe('withdrawn');
  });

  it('closes every offer past its day', async () => {
    const store = await market();
    expect((await expire(store, 201)).map((ended) => ended.id)).toEqual([1, 2]);
    expect(await statuses(store)).toEqual(['closed', 'agreed', 'closed']);
  });
});
