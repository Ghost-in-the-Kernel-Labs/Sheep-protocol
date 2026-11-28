import { describe, expect, it } from 'vitest';

import type { Offer } from '#sh/leaf/offer.js';
import type { Site } from '#sh/leaf/site.js';
import { count, date, dollars, escape, forumPage } from '#sh/page/page.js';

const offer: Offer = { id: 2, buyer: 7, good: 'wool', unit: 'pound', quantity: 1, priceCents: 5, termMonths: 1, lastDay: 0 };
const site: Site = {
  id: 1, name: 'B Array', state: 'MN', latitude: 45_000_000, longitude: -93_000_000, acres: 1,
  source: 'operator', verified: true, verifiedBy: 8, contact: 8,
};

describe('the page', () => {
  it('escapes every mark HTML reads', () => {
    expect(escape(`<a href="x">Tom & Jo's</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; Jo&#39;s&lt;/a&gt;');
  });

  it('writes a party name with a < escaped', () => {
    const html = forumPage([offer], [site], new Map([[7, '<script>alert(1)</script>'], [8, 'A & B']]));
    expect(html).toContain('<li>&lt;script&gt;alert(1)&lt;/script&gt; buys 1 pound');
    expect(html).toContain('contact A &amp; B</li>');
    expect(html).not.toContain('<script>');
  });

  it('writes money, days and counts in words', () => {
    expect(dollars(5)).toBe('$0.05');
    expect(dollars(32_500)).toBe('$325.00');
    expect(dollars(123_456_789)).toBe('$1,234,567.89');
    expect(date(0)).toBe('1970-01-01');
    expect(date(20_820)).toBe('2027-01-02');
    expect(count(1, 'pound')).toBe('1 pound');
    expect(count(2, 'pound')).toBe('2 pounds');
    expect(count(1_500, 'head')).toBe('1,500 head');
    expect(count(1, 'head')).toBe('1 head');
  });

  it('names a party it does not know by its id, and no party as none', () => {
    const html = forumPage([offer], [{ ...site, verified: false, verifiedBy: null, contact: null }], new Map());
    expect(html).toContain('<li>party 7 buys 1 pound at $0.05 a pound, delivered over 1 month; open until 1970-01-01</li>');
    expect(html).toContain('<li>B Array: 1 acre, from operator; contact none</li>');
  });

  it('orders offers by good then id, and sites by state then name, leaving out an empty group', () => {
    const offers: Offer[] = [{ ...offer, id: 9 }, { ...offer, id: 3, good: 'lamb', unit: 'head' }, offer];
    const sites: Site[] = [{ ...site, id: 2, state: 'AL', name: 'Z' }, site, { ...site, id: 3, name: 'A Array' }, { ...site, id: 4, name: 'B Array' }];
    const html = forumPage(offers, sites, new Map());
    const at = (text: string) => html.indexOf(text);
    expect(at('<h3>lamb</h3>')).toBeLessThan(at('<h3>wool</h3>'));
    expect(html.match(/<h3>/g)).toHaveLength(4);
    expect(at('1 head at')).toBeLessThan(at('<h3>wool</h3>'));
    const wool = html.slice(at('<h3>wool</h3>'));
    expect(wool.indexOf('party 7 buys')).toBeGreaterThan(-1);
    expect(html.match(/<li>party 7 buys 1 pound/g)).toHaveLength(2);
    expect(at('<h3>AL</h3>')).toBeLessThan(at('<h3>MN</h3>'));
    expect(at('A Array')).toBeLessThan(at('B Array'));
    expect(html.match(/B Array/g)).toHaveLength(2);
    expect(forumPage([], [], new Map())).not.toContain('<h3>');
  });

  it('sorts offers by id, not by the order given', () => {
    const html = forumPage([{ ...offer, id: 9, priceCents: 900 }, { ...offer, id: 2, priceCents: 200 }], [], new Map());
    expect(html.indexOf('$2.00')).toBeLessThan(html.indexOf('$9.00'));
    const sites = forumPage([], [{ ...site, name: 'Q' }, { ...site, name: 'P' }, { ...site, name: 'Q' }], new Map());
    expect(sites.indexOf('<li>P:')).toBeLessThan(sites.indexOf('<li>Q:'));
    for (const order of [[{ ...site, id: 1, name: 'Q' }, { ...site, id: 2, name: 'P' }], [{ ...site, id: 2, name: 'P' }, { ...site, id: 1, name: 'Q' }]]) {
      const crossed = forumPage([], order, new Map());
      expect(crossed.indexOf('<li>P:')).toBeLessThan(crossed.indexOf('<li>Q:'));
    }
    const four = { ...site, id: 4, name: 'Q', acres: 4 };
    const five = { ...site, id: 5, name: 'Q', acres: 5 };
    for (const order of [[five, four], [four, five]]) {
      const twins = forumPage([], order, new Map());
      expect(twins.indexOf('4 acres')).toBeLessThan(twins.indexOf('5 acres'));
    }
  });
});
