// Decision: SH-007, SH-012, SH-014
// Invariant: FOR-09
import { GOODS } from '../leaf/good.js';
import { MAX_ID } from '../leaf/fields.js';
import { DAY, offerOrder, PRICE_CENTS, QUANTITY, TERM_MONTHS, UNITS, type Offer } from '../leaf/offer.js';
import { siteOrder, STATES, type Site } from '../leaf/site.js';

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

/** One offer in words: the buyer, the quantity, the price of one unit, the term and the last day. */
function offerText(offer: Offer, names: ReadonlyMap<number, string>): string {
  const term = count(offer.termMonths, 'month');
  return `${partyName(offer.buyer, names)} buys ${count(offer.quantity, offer.unit)} at ${dollars(offer.priceCents)} a ${offer.unit}, delivered over ${term}; open until ${date(offer.lastDay)}`;
}

/** One site in words: its name, acres, source and contact. */
function siteText(site: Site, names: ReadonlyMap<number, string>): string {
  return `${escape(site.name)}: ${count(site.acres, 'acre')}, from ${site.source}; contact ${partyName(site.contact, names)}`;
}

/** The forum's page: the offers by good, in the leaf's order of goods and then by id; the sites by state, in the leaf's order of states and then by name and id. */
export function forumPage(offers: readonly Offer[], sites: readonly Site[], names: ReadonlyMap<number, string>): string {
  const lines = ['<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', '<title>Sheep Protocol</title>', '</head>', '<body>', '<h1>Sheep Protocol</h1>', '<h2>Offers</h2>'];
  for (const good of GOODS) {
    const these = offers.filter((offer) => offer.good === good).sort(offerOrder);
    if (these.length > 0) lines.push(`<h3>${good}</h3>`, '<ul>', ...these.map((offer) => `<li>${offerText(offer, names)}</li>`), '</ul>');
  }
  lines.push('<h2>Sites</h2>');
  for (const state of STATES) {
    const these = sites.filter((site) => site.state === state).sort(siteOrder);
    if (these.length > 0) lines.push(`<h3>${state}</h3>`, '<ul>', ...these.map((site) => `<li>${siteText(site, names)}</li>`), '</ul>');
  }
  lines.push('</body>', '</html>', '');
  return lines.join('\n');
}

/** A whole page: the document's head with its title and any lines of its own, then the lines of its body. */
function document(title: string, body: readonly string[], head: readonly string[] = []): string {
  return ['<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', `<title>${escape(title)} · Sheep Protocol</title>`, ...head, '</head>', '<body>',
    '<p><a href="/offers">Offers</a> · <a href="/sites">Sites</a> · <a href="/map">Map</a></p>', `<h1>${escape(title)}</h1>`, ...body, '</body>', '</html>', ''].join('\n');
}

/** The offers page: each offer a link to its own page, grouped by good in the leaf's order. */
export function offersPage(offers: readonly Offer[], names: ReadonlyMap<number, string>): string {
  const body: string[] = [];
  for (const good of GOODS) {
    const these = offers.filter((offer) => offer.good === good).sort(offerOrder);
    if (these.length > 0) body.push(`<h2>${good}</h2>`, '<ul>', ...these.map((offer) => `<li><a href="/offers/${offer.id}">${offerText(offer, names)}</a></li>`), '</ul>');
  }
  return document('Offers', ['<p><a href="/offers/new">Post an offer</a></p>', ...(body.length > 0 ? body : ['<p>No offer stands.</p>'])]);
}

/** One offer's page: each of its fields in words. */
export function offerPage(offer: Offer, names: ReadonlyMap<number, string>): string {
  return document(`Offer ${offer.id}`, ['<dl>',
    `<dt>Buyer</dt><dd>${partyName(offer.buyer, names)}</dd>`, `<dt>Good</dt><dd>${offer.good}</dd>`,
    `<dt>Quantity open</dt><dd>${count(offer.quantity, offer.unit)}</dd>`, `<dt>Price</dt><dd>${dollars(offer.priceCents)} a ${offer.unit}</dd>`,
    `<dt>Term</dt><dd>${count(offer.termMonths, 'month')}</dd>`, `<dt>Open until</dt><dd>${date(offer.lastDay)}</dd>`, '</dl>',
    `<p><a href="/offers/${offer.id}/answer">Answer this offer</a></p>`]);
}

/** The sites page: each site a link to its own page, grouped by state in the leaf's order. */
export function sitesPage(sites: readonly Site[], names: ReadonlyMap<number, string>): string {
  const body: string[] = [];
  for (const state of STATES) {
    const these = sites.filter((site) => site.state === state).sort(siteOrder);
    if (these.length > 0) body.push(`<h2>${state}</h2>`, '<ul>', ...these.map((site) => `<li><a href="/sites/${site.id}">${siteText(site, names)}</a></li>`), '</ul>');
  }
  return document('Sites', body.length > 0 ? body : ['<p>No site is listed.</p>']);
}

/** One site's page: each of its fields in words. */
export function sitePage(site: Site, names: ReadonlyMap<number, string>): string {
  return document(site.name, ['<dl>',
    `<dt>State</dt><dd>${site.state}</dd>`, `<dt>Place</dt><dd>${(site.latitude / 1e6).toFixed(6)}, ${(site.longitude / 1e6).toFixed(6)}</dd>`,
    `<dt>Acres</dt><dd>${count(site.acres, 'acre')}</dd>`, `<dt>Source</dt><dd>${site.source}</dd>`,
    `<dt>Contact</dt><dd>${partyName(site.contact, names)}</dd>`, '</dl>']);
}

/** The page for a path or a record that is not there. */
export function notFoundPage(): string {
  return document('Not found', ['<p>There is nothing here.</p>']);
}

/** A labelled select of fixed choices. */
function select(name: string, label: string, choices: readonly (string | number)[]): string {
  return `<label>${label} <select name="${name}" required>${choices.map((choice) => `<option value="${choice}">${choice}</option>`).join('')}</select></label>`;
}

/** A labelled input of a whole number from low to high. */
function number(name: string, label: string, low: number, high: number): string {
  return `<label>${label} <input type="number" name="${name}" min="${low}" max="${high}" step="1" required></label>`;
}

/** The form for posting an offer: every input a select of the leaf's choices or a whole number. */
export function offerForm(): string {
  const units = [...new Set(Object.values(UNITS).flat())];
  return document('Post an offer', ['<form method="post" action="/offers">',
    number('buyer', 'Buyer (party id)', 1, MAX_ID), select('good', 'Good', GOODS), select('unit', 'Unit', units),
    number('quantity', 'Quantity', QUANTITY.low, QUANTITY.high), number('priceCents', 'Price of one unit, in cents', PRICE_CENTS.low, PRICE_CENTS.high),
    select('termMonths', 'Term, in months', TERM_MONTHS), number('lastDay', 'Last day, as a day number', DAY.low, DAY.high),
    '<button>Post</button>', '</form>']);
}

/** The form for answering an offer: the producer and a quantity up to the offer's open quantity, both whole numbers. */
export function answerForm(offer: Offer, names: ReadonlyMap<number, string>): string {
  return document(`Answer offer ${offer.id}`, [`<p>${offerText(offer, names)}</p>`, `<form method="post" action="/offers/${offer.id}/answers">`,
    number('producer', 'Producer (party id)', 1, MAX_ID), number('quantity', `Quantity, by the ${offer.unit}`, QUANTITY.low, offer.quantity),
    '<button>Answer</button>', '</form>']);
}

/** The page for a request the forum refused: each fault in the forum's own words. */
export function refusedPage(faults: readonly string[]): string {
  return document('Refused', ['<ul>', ...faults.map((fault) => `<li>${escape(fault)}</li>`), '</ul>']);
}

/** The map page (SH-016): Leaflet and the map's own script from the forum's address, and the sites as a plain list by
 * state, each item carrying its point for the script and a link to its page. */
export function mapPage(sites: readonly Site[], names: ReadonlyMap<number, string>): string {
  const body: string[] = ['<div id="map"></div>', '<div id="sites">'];
  for (const state of STATES) {
    const these = sites.filter((site) => site.state === state).sort(siteOrder);
    if (these.length > 0) {
      body.push(`<h2>${state}</h2>`, '<ul>', ...these.map((site) =>
        `<li data-latitude="${site.latitude}" data-longitude="${site.longitude}"><a href="/sites/${site.id}">${siteText(site, names)}</a></li>`), '</ul>');
    }
  }
  if (body.length === 2) body.push('<p>No site is listed.</p>');
  body.push('</div>', '<p>Outlines: Natural Earth, public domain.</p>', '<script src="/assets/leaflet.js"></script>', '<script src="/assets/map.js"></script>');
  return document('Map', body, ['<link rel="stylesheet" href="/assets/leaflet.css">', '<link rel="stylesheet" href="/assets/map.css">']);
}
