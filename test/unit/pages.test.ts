import { describe, expect, it } from 'vitest';

import type { Offer } from '#sh/leaf/offer.js';
import type { Site } from '#sh/leaf/site.js';
import { notFoundPage, offerPage, offersPage, refusedPage, sitePage, sitesPage } from '#sh/page/page.js';

const offer: Offer = { id: 2, buyer: 7, good: 'lamb', unit: 'head', quantity: 400, priceCents: 24_500, termMonths: 12, lastDay: 20_820 };
const site: Site = {
  id: 3, name: "O'Neil & Sons Solar", state: 'TX', latitude: 31_500_000, longitude: -97_100_000, acres: 1200,
  source: 'operator', verified: true, verifiedBy: 8, contact: 8,
};
const names = new Map([[7, 'Two <Rivers>'], [8, 'Red Mesa Grazing']]);

describe('the Worker\'s pages', () => {
  it('writes the offers page with a link to each offer, by good', () => {
    expect(offersPage([{ ...offer, id: 5, good: 'wool', unit: 'pound' }, offer], names)).toBe([
      '<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', '<title>Offers · Sheep Protocol</title>', '</head>', '<body>',
      '<p><a href="/offers">Offers</a> · <a href="/sites">Sites</a> · <a href="/map">Map</a></p>', '<h1>Offers</h1>', '<p><a href="/offers/new">Post an offer</a></p>',
      '<h2>lamb</h2>', '<ul>',
      '<li><a href="/offers/2">Two &lt;Rivers&gt; buys 400 head at $245.00 a head, delivered over 12 months; open until 2027-01-02</a></li>', '</ul>',
      '<h2>wool</h2>', '<ul>',
      '<li><a href="/offers/5">Two &lt;Rivers&gt; buys 400 pounds at $245.00 a pound, delivered over 12 months; open until 2027-01-02</a></li>', '</ul>',
      '</body>', '</html>', '',
    ].join('\n'));
  });

  it('orders offers and sites within a group', () => {
    const offers = offersPage([{ ...offer, id: 9 }, offer], names);
    expect(offers.indexOf('/offers/2')).toBeLessThan(offers.indexOf('/offers/9'));
    const sites = sitesPage([{ ...site, id: 9, name: 'Z' }, { ...site, name: 'A' }], names);
    expect(sites.indexOf('/sites/3')).toBeLessThan(sites.indexOf('/sites/9'));
  });

  it('says so when no offer stands and no site is listed', () => {
    expect(offersPage([], names)).toContain('<h1>Offers</h1>\n<p><a href="/offers/new">Post an offer</a></p>\n<p>No offer stands.</p>\n</body>');
    expect(sitesPage([], names)).toContain('<h1>Sites</h1>\n<p>No site is listed.</p>\n</body>');
  });

  it('writes one offer\'s fields in words', () => {
    expect(offerPage(offer, names)).toContain([
      '<title>Offer 2 · Sheep Protocol</title>', '</head>', '<body>', '<p><a href="/offers">Offers</a> · <a href="/sites">Sites</a> · <a href="/map">Map</a></p>', '<h1>Offer 2</h1>', '<dl>',
      '<dt>Buyer</dt><dd>Two &lt;Rivers&gt;</dd>', '<dt>Good</dt><dd>lamb</dd>', '<dt>Quantity open</dt><dd>400 head</dd>',
      '<dt>Price</dt><dd>$245.00 a head</dd>', '<dt>Term</dt><dd>12 months</dd>', '<dt>Open until</dt><dd>2027-01-02</dd>', '</dl>',
      '<p><a href="/offers/2/answer">Answer this offer</a></p>', '</body>',
    ].join('\n'));
  });

  it('writes the sites page with a link to each site, by state', () => {
    const page = sitesPage([site, { ...site, id: 4, state: 'MN', name: 'Prairie Sun Array' }], names);
    expect(page).toContain([
      '<h1>Sites</h1>', '<h2>MN</h2>', '<ul>', '<li><a href="/sites/4">Prairie Sun Array: 1,200 acres, from operator; contact Red Mesa Grazing</a></li>', '</ul>',
      '<h2>TX</h2>', '<ul>', '<li><a href="/sites/3">O&#39;Neil &amp; Sons Solar: 1,200 acres, from operator; contact Red Mesa Grazing</a></li>', '</ul>',
    ].join('\n'));
    expect(page).toContain('<title>Sites · Sheep Protocol</title>');
  });

  it('writes one site\'s fields in words, its name escaped once', () => {
    expect(sitePage(site, names)).toContain([
      '<title>O&#39;Neil &amp; Sons Solar · Sheep Protocol</title>', '</head>', '<body>', '<p><a href="/offers">Offers</a> · <a href="/sites">Sites</a> · <a href="/map">Map</a></p>',
      '<h1>O&#39;Neil &amp; Sons Solar</h1>', '<dl>', '<dt>State</dt><dd>TX</dd>', '<dt>Place</dt><dd>31.500000, -97.100000</dd>',
      '<dt>Acres</dt><dd>1,200 acres</dd>', '<dt>Source</dt><dd>operator</dd>', '<dt>Contact</dt><dd>Red Mesa Grazing</dd>', '</dl>',
    ].join('\n'));
  });

  it('writes the page of a refusal, each fault escaped', () => {
    expect(refusedPage(['a <b>', 'c'])).toContain('<h1>Refused</h1>\n<ul>\n<li>a &lt;b&gt;</li>\n<li>c</li>\n</ul>\n</body>');
    expect(refusedPage([])).toContain('<title>Refused · Sheep Protocol</title>');
  });

  it('writes the page for what is not there', () => {
    expect(notFoundPage()).toContain('<title>Not found · Sheep Protocol</title>');
    expect(notFoundPage()).toContain('<h1>Not found</h1>\n<p>There is nothing here.</p>\n</body>\n</html>\n');
  });
});
