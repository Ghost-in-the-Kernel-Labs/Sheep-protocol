import { describe, expect, it } from 'vitest';

import { openQuantity } from '#sh/forum/answer.js';
import { sign } from '#sh/forum/sign.js';
import type { StoredAnswer, StoredOffer } from '#sh/leaf/stored.js';
import { memoryStore, type Store } from '#sh/store/store.js';

const offer: StoredOffer = { id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 100, status: 'open' };
const answer: StoredAnswer = { id: 1, offer: 1, producer: 201, quantity: 2000, status: 'open', buyerSigned: false, producerSigned: false };

async function market(answers: StoredAnswer[] = [answer], stored: StoredOffer = offer): Promise<Store> {
  const store = memoryStore();
  await store.put([{ kind: 'offers', record: stored }, ...answers.map((record) => ({ kind: 'answers' as const, record }))]);
  return store;
}

describe('signing an answer', () => {
  it('records one party\'s signature and nothing else', async () => {
    const store = await market();
    expect(await sign(store, 1, 201, 50)).toEqual({ ok: true, record: { ...answer, producerSigned: true } });
    expect(await store.get('answers', 1)).toEqual({ ...answer, producerSigned: true });
    expect(await store.all('agreements')).toEqual([]);
    const other = await market();
    expect(await sign(other, 1, 101, 50)).toEqual({ ok: true, record: { ...answer, buyerSigned: true } });
  });

  it('records an agreement of the offer\'s and the answer\'s fields when both have signed, and the open quantity falls', async () => {
    const store = await market();
    await sign(store, 1, 101, 50);
    expect(await sign(store, 1, 201, 50)).toEqual({ ok: true, record: { ...answer, buyerSigned: true, producerSigned: true, status: 'agreed' } });
    expect(await store.all('agreements')).toEqual([
      { id: 1, offer: 1, answer: 1, buyer: 101, producer: 201, good: 'wool', unit: 'pound', quantity: 2000, priceCents: 350, termMonths: 12 },
    ]);
    expect(await openQuantity(store, offer)).toBe(3000);
    expect((await store.get('offers', 1))!.status).toBe('open');
    expect((await store.get('answers', 1))!.status).toBe('agreed');
  });

  it('numbers agreements in turn, and leaves the other answers of an offer not filled open', async () => {
    const second = { ...answer, id: 2, producer: 202, buyerSigned: true };
    const third = { ...answer, id: 3, producer: 203 };
    const store = await market([{ ...answer, buyerSigned: true }, second, third]);
    await sign(store, 1, 201, 50);
    await sign(store, 2, 202, 50);
    expect((await store.all('agreements')).map((agreement) => [agreement.id, agreement.answer])).toEqual([[1, 1], [2, 2]]);
    expect(await openQuantity(store, offer)).toBe(1000);
    expect((await store.get('answers', 3))!.status).toBe('open');
    expect((await store.get('offers', 1))!.status).toBe('open');
  });

  it('changes nothing on a second signing by the same party', async () => {
    const store = await market();
    await sign(store, 1, 201, 50);
    const before = await store.all('answers');
    expect(await sign(store, 1, 201, 50)).toEqual({ ok: true, record: { ...answer, producerSigned: true } });
    expect(await store.all('answers')).toEqual(before);
    expect(await store.all('agreements')).toEqual([]);
  });

  it('refuses a signature from a third party', async () => {
    const store = await market();
    expect(await sign(store, 1, 999, 50)).toEqual({ ok: false, faults: ['party 999 is neither the buyer nor the producer of answer 1'] });
    expect(await store.get('answers', 1)).toEqual(answer);
  });

  it('closes an offer whose open quantity reaches nothing, with its other open answers', async () => {
    const whole = { ...answer, quantity: 5000, buyerSigned: true };
    const rival = { ...answer, id: 2, producer: 202, quantity: 100 };
    const done = { ...answer, id: 3, producer: 203, status: 'agreed' as const };
    const elsewhere = { ...answer, id: 4, offer: 2 };
    const store = await market([whole, rival, done, elsewhere]);
    expect(await sign(store, 1, 201, 50)).toMatchObject({ ok: true, record: { status: 'agreed' } });
    expect((await store.get('offers', 1))!.status).toBe('closed');
    expect((await store.get('answers', 1))!.status).toBe('agreed');
    expect((await store.get('answers', 2))!.status).toBe('closed');
    expect((await store.get('answers', 3))!.status).toBe('agreed');
    expect((await store.get('answers', 4))!.status).toBe('open');
  });

  it('refuses the second signature when the answer is for more than is now open', async () => {
    const store = await market([{ ...answer, buyerSigned: true }]);
    await store.put([{ kind: 'agreements', record: { id: 1, offer: 1, answer: 9, buyer: 101, producer: 202, good: 'wool', unit: 'pound', quantity: 4000, priceCents: 350, termMonths: 12 } }]);
    expect(await sign(store, 1, 201, 50)).toEqual({ ok: false, faults: ['quantity 2000 is more than the 1000 pound the offer has open'] });
    expect(await store.get('answers', 1)).toEqual({ ...answer, buyerSigned: true });
    expect(await store.all('agreements')).toHaveLength(1);
  });

  it('refuses an answer or offer not held, an answer not open, and an offer that does not stand', async () => {
    expect(await sign(await market(), 2, 201, 50)).toEqual({ ok: false, faults: ['answer 2 is not an answer the forum holds'] });
    expect(await sign(await market([{ ...answer, offer: 9 }]), 1, 201, 50)).toEqual({ ok: false, faults: ['offer 9 is not an offer the forum holds'] });
    expect(await sign(await market([{ ...answer, status: 'closed' }]), 1, 201, 50)).toEqual({ ok: false, faults: ['answer 1 is not open to signatures'] });
    expect(await sign(await market(), 1, 201, 101)).toEqual({ ok: false, faults: ['offer 1 is not open to answers'] });
    expect(await sign(await market([answer], { ...offer, status: 'withdrawn' }), 1, 201, 50)).toEqual({ ok: false, faults: ['offer 1 is not open to answers'] });
  });
});
