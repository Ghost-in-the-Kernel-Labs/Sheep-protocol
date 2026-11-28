import { describe, expect, it } from 'vitest';

import { publicOffers, publicSites } from '#sh/forum/view.js';
import { offerOrder } from '#sh/leaf/offer.js';
import { siteOrder, type Site } from '#sh/leaf/site.js';
import type { StoredOffer } from '#sh/leaf/stored.js';
import { memoryStore, type Store } from '#sh/store/store.js';

const offer: StoredOffer = { id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 100, status: 'open' };
const site: Site = {
  id: 1, name: 'Prairie Sun Array', state: 'MN', latitude: 45_100_000, longitude: -93_200_000, acres: 240,
  source: 'operator', verified: true, verifiedBy: 301, contact: 301,
};

async function market(): Promise<Store> {
  const store = memoryStore();
  await store.put([
    { kind: 'parties', record: { id: 101, name: 'Larkspur Woolen Mill' } },
    { kind: 'offers', record: offer },
    { kind: 'offers', record: { ...offer, id: 2, good: 'lamb', unit: 'head', buyer: 102 } },
    { kind: 'offers', record: { ...offer, id: 3, status: 'withdrawn' } },
    { kind: 'offers', record: { ...offer, id: 4, status: 'closed' } },
    { kind: 'offers', record: { ...offer, id: 5, lastDay: 49 } },
    { kind: 'agreements', record: { id: 1, offer: 1, answer: 1, buyer: 101, producer: 201, good: 'wool', unit: 'pound', quantity: 1500, priceCents: 350, termMonths: 12 } },
    { kind: 'sites', record: { ...site, id: 2, state: 'AL', name: 'Zed Solar' } },
    { kind: 'sites', record: site },
    { kind: 'sites', record: { ...site, id: 3, name: 'Bluestem Array', verified: false, verifiedBy: null, contact: null } },
  ]);
  return store;
}

describe('the public view', () => {
  it('shows every standing offer whole, with its open quantity and its buyer\'s name, in the leaf\'s order', async () => {
    const { status: _, ...fields } = offer;
    expect(await publicOffers(await market(), 50)).toEqual([
      { ...fields, id: 2, good: 'lamb', unit: 'head', buyer: 102, buyerName: 'party 102' },
      { ...fields, quantity: 3500, buyerName: 'Larkspur Woolen Mill' },
    ]);
  });

  it('leaves out a withdrawn, a closed and an expired offer', async () => {
    const ids = (await publicOffers(await market(), 50)).map((shown) => shown.id);
    for (const gone of [3, 4, 5]) expect(ids).not.toContain(gone);
    expect((await publicOffers(await market(), 101)).map((shown) => shown.id)).toEqual([]);
  });

  it('shows every verified site and no unverified one, by state then name', async () => {
    expect((await publicSites(await market())).map((shown) => shown.id)).toEqual([2, 1]);
  });

  it('gives equal views from two calls on one store', async () => {
    const store = await market();
    expect(await publicOffers(store, 50)).toEqual(await publicOffers(store, 50));
    expect(await publicSites(store)).toEqual(await publicSites(store));
  });

  it('orders offers by good then id, and sites by state, name and id', () => {
    expect(offerOrder({ ...offer, good: 'lamb', id: 9 }, offer)).toBeLessThan(0);
    expect(offerOrder({ ...offer, id: 2 }, offer)).toBeGreaterThan(0);
    expect(offerOrder(offer, offer)).toBe(0);
    expect(siteOrder({ ...site, state: 'AL', name: 'Z' }, site)).toBeLessThan(0);
    expect(siteOrder({ ...site, name: 'A' }, site)).toBeLessThan(0);
    expect(siteOrder({ ...site, id: 2 }, site)).toBeGreaterThan(0);
    expect(siteOrder(site, site)).toBe(0);
  });
});
