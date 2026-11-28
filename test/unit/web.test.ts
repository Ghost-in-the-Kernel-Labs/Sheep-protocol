import { describe, expect, it } from 'vitest';

import { publicOffers, publicSites } from '#sh/forum/view.js';
import { read } from '#sh/leaf/read.js';
import { notFoundPage, offerPage, offersPage, sitePage, sitesPage } from '#sh/page/page.js';
import { memoryStore, type Store } from '#sh/store/store.js';
import { respond } from '#sh/web/web.js';
import good from '../fixtures/forum/good.json' with { type: 'json' };

const DAY = 20_700;

/** The store in memory holding every good fixture, each offer open and each answer unsigned. */
async function fixtures(): Promise<Store> {
  const store = memoryStore();
  for (const value of good) {
    const found = read(value);
    if (found.kind === 'offer') await store.put([{ kind: 'offers', record: { ...found.offer, status: 'open' } }]);
    if (found.kind === 'site') await store.put([{ kind: 'sites', record: found.site }]);
    if (found.kind === 'party') await store.put([{ kind: 'parties', record: found.party }]);
  }
  await store.put([{ kind: 'offers', record: { id: 9, buyer: 101, good: 'wool', unit: 'pound', quantity: 1, priceCents: 1, termMonths: 1, lastDay: DAY, status: 'withdrawn' } }]);
  return store;
}

const get = async (store: Store, path: string, method = 'GET') => respond(new Request(`https://forum.example${path}`, { method }), store, DAY);

async function names(store: Store) {
  return new Map((await store.all('parties')).map((party) => [party.id, party.name]));
}

describe('the Worker, reading', () => {
  it('gives the offers page and the sites page the page module builds', async () => {
    const store = await fixtures();
    const offers = await get(store, '/offers');
    expect(offers.status).toBe(200);
    expect(offers.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(await offers.text()).toBe(offersPage(await publicOffers(store, DAY), await names(store)));
    const sites = await get(store, '/sites');
    expect(sites.status).toBe(200);
    expect(await sites.text()).toBe(sitesPage(await publicSites(store), await names(store)));
  });

  it('gives one offer\'s page and one site\'s page', async () => {
    const store = await fixtures();
    const offer = (await publicOffers(store, DAY)).find((shown) => shown.id === 2)!;
    const response = await get(store, '/offers/2');
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(offerPage(offer, await names(store)));
    const site = (await store.get('sites', 1))!;
    const siteResponse = await get(store, '/sites/1');
    expect(siteResponse.status).toBe(200);
    expect(await siteResponse.text()).toBe(sitePage(site, await names(store)));
  });

  it('gives 404 for an id the store does not hold, or does not show', async () => {
    const store = await fixtures();
    for (const path of ['/offers/77', '/offers/9', '/sites/77', '/sites/4', '/offers/0', '/offers/01', '/offers/1x', '/offers/2x', '/sites/1x', '/sites/', '/offers/2/', '/offers/12345678901234567']) {
      const response = await get(store, path);
      expect(response.status, path).toBe(404);
      expect(await response.text(), path).toBe(notFoundPage());
    }
  });

  it('reads an id of several digits', async () => {
    const store = await fixtures();
    await store.put([{ kind: 'offers', record: { id: 12, buyer: 101, good: 'wool', unit: 'pound', quantity: 1, priceCents: 1, termMonths: 1, lastDay: DAY, status: 'open' } }]);
    await store.put([{ kind: 'sites', record: { ...(await store.get('sites', 1))!, id: 34 } }]);
    expect((await get(store, '/offers/12')).status).toBe(200);
    expect((await get(store, '/sites/34')).status).toBe(200);
  });

  it('gives 404 for any other path or method', async () => {
    const store = await fixtures();
    for (const path of ['/', '/offer', '/offers.json', '/sites/1/edit', '/sitesx', '/x/offers/1']) expect((await get(store, path)).status, path).toBe(404);
    expect((await get(store, '/offers', 'PUT')).status).toBe(404);
    expect((await get(store, '/offers', 'DELETE')).status).toBe(404);
  });

  it('builds pages that link each offer and site to its own page', async () => {
    const store = await fixtures();
    const offers = await (await get(store, '/offers')).text();
    expect(offers).toContain('<a href="/offers/2">Two Rivers Packing Co buys 400 head');
    expect(offers).not.toContain('/offers/9');
    const sites = await (await get(store, '/sites')).text();
    expect(sites).toContain('<a href="/sites/1">Prairie Sun Array');
    expect(sites).not.toContain('Bluestem Array');
  });
});
