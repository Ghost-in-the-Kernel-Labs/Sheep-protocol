// Decision: SH-007, SH-012, SH-014
// Invariant: FOR-09
import { GOODS } from '../leaf/good.js';
import type { Offer } from '../leaf/offer.js';
import { STATES, type Site } from '../leaf/site.js';

/** Text made safe inside HTML: & < > " ' each written as its entity. */
export function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** A whole number of cents as dollars: 32500 gives "$325.00", 5 gives "$0.05". */
export function dollars(cents: number): string {
  return `$${Math.floor(cents / 100).toLocaleString('en-US')}.${String(cents % 100).padStart(2, '0')}`;
}

/** A day number as its date: 0 gives "1970-01-01". */
export function date(day: number): string {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

/** A count of a unit in words: (1, 'pound') gives "1 pound", (2, 'pound') "2 pounds", (2, 'head') "2 head". */
export function count(n: number, unit: string): string {
  return `${n.toLocaleString('en-US')} ${n === 1 || unit === 'head' ? unit : `${unit}s`}`;
}

/** A party's name by id, escaped; "party <id>" when the names do not hold it, "none" for no party. */
function partyName(id: number | null, names: ReadonlyMap<number, string>): string {
  return id === null ? 'none' : escape(names.get(id) ?? `party ${id}`);
}

/** One offer as a list item: the buyer, the quantity, the price of one unit, the term and the last day. */
function offerItem(offer: Offer, names: ReadonlyMap<number, string>): string {
  const term = count(offer.termMonths, 'month');
  return `<li>${partyName(offer.buyer, names)} buys ${count(offer.quantity, offer.unit)} at ${dollars(offer.priceCents)} a ${offer.unit}, delivered over ${term}; open until ${date(offer.lastDay)}</li>`;
}

/** One site as a list item: its name, acres, source and contact. */
function siteItem(site: Site, names: ReadonlyMap<number, string>): string {
  return `<li>${escape(site.name)}: ${count(site.acres, 'acre')}, from ${site.source}; contact ${partyName(site.contact, names)}</li>`;
}

/** The forum's page: the offers by good, in the leaf's order of goods and then by id; the sites by state, in the leaf's order of states and then by name and id. */
export function forumPage(offers: readonly Offer[], sites: readonly Site[], names: ReadonlyMap<number, string>): string {
  const lines = ['<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', '<title>Sheep Protocol</title>', '</head>', '<body>', '<h1>Sheep Protocol</h1>', '<h2>Offers</h2>'];
  for (const good of GOODS) {
    const these = offers.filter((offer) => offer.good === good).sort((a, b) => a.id - b.id);
    if (these.length > 0) lines.push(`<h3>${good}</h3>`, '<ul>', ...these.map((offer) => offerItem(offer, names)), '</ul>');
  }
  lines.push('<h2>Sites</h2>');
  for (const state of STATES) {
    const these = sites.filter((site) => site.state === state).sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id - b.id);
    if (these.length > 0) lines.push(`<h3>${state}</h3>`, '<ul>', ...these.map((site) => siteItem(site, names)), '</ul>');
  }
  lines.push('</body>', '</html>', '');
  return lines.join('\n');
}
