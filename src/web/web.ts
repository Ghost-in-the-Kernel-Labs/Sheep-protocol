// Decision: SH-007, SH-014, SH-019
import { answer } from '../forum/answer.js';
import { post } from '../forum/post.js';
import { publicOffers, publicSites, type Store } from '../forum/view.js';
import { answerForm, mapPage, notFoundPage, offerForm, offerPage, offersPage, refusedPage, sitePage, sitesPage } from '../page/page.js';

/** The inputs of each form, and whether each is a whole number or a fixed choice. */
const INPUTS = {
  offer: { buyer: 'number', good: 'choice', unit: 'choice', quantity: 'number', priceCents: 'number', termMonths: 'number', lastDay: 'number' },
  answer: { producer: 'number', quantity: 'number' },
} as const;

/** A form's fields as values for the forum: each whole number read as a number, each choice as sent; or the faults, in
 * words that hold nothing the request sent. */
async function fieldsOf(request: Request, inputs: Readonly<Record<string, 'number' | 'choice'>>): Promise<{ fields: Record<string, unknown> } | { faults: string[] }> {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { faults: ['the request is not a form'] };
  }
  const faults = new Set<string>();
  const fields: Record<string, unknown> = {};
  for (const [name, value] of form) {
    const kind = Object.hasOwn(inputs, name) ? inputs[name] : undefined;
    if (kind === undefined) faults.add('a field the forum does not name was sent');
    else if (Object.hasOwn(fields, name)) faults.add(`${name} was sent more than once`);
    else if (typeof value !== 'string') faults.add(`${name} is not text`);
    else if (kind === 'choice') fields[name] = value;
    else if (/^[0-9]{1,15}$/.test(value)) fields[name] = Number(value);
    else faults.add(`${name} is not a whole number`);
  }
  return faults.size > 0 ? { faults: [...faults] } : { fields };
}

/** A redirect to a page of the forum, seen with a GET. */
function seeOther(path: string): Response {
  return new Response(null, { status: 303, headers: { location: path, ...SECURITY } });
}

/** An HTML response with a status. */
function html(status: number, body: string, policy: string = PAGE_POLICY): Response {
  return new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...SECURITY, 'content-security-policy': policy } });
}

/** The policy of every page but the map: nothing loaded from anywhere, no script, no frame, forms to the forum only. */
export const PAGE_POLICY = "default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";

/** The map page's policy (SH-016): scripts, styles, images and requests from the forum's own address only, no inline
 * script, no frame. */
export const MAP_POLICY = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";

/** The headers on every response: no sniffing of types, no framing, no referrer to another host, and the page policy. */
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'same-origin',
  'content-security-policy': PAGE_POLICY,
} as const;

/** Every party's name by id. */
async function names(store: Store): Promise<Map<number, string>> {
  return new Map((await store.all('parties')).map((party) => [party.id, party.name]));
}

/** The id a path names after its prefix: "/offers/12" with "/offers/" gives 12; anything but digits gives NaN, no id. */
function idIn(path: string, prefix: string): number {
  const digits = path.startsWith(prefix) ? path.slice(prefix.length).match(/^[1-9][0-9]{0,15}$/)?.[0] : undefined;
  return Number(digits);
}

/** The forum's answer to a request, over a store, on a day: the offers, one offer, the sites, one site, the map; 404 for anything else. */
export async function respond(request: Request, store: Store, day: number): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (request.method === 'POST') return accept(request, store, day, path);
  if (request.method !== 'GET') return html(404, notFoundPage());
  if (path === '/offers/new') return html(200, offerForm());
  if (path === '/offers') return html(200, offersPage(await publicOffers(store, day), await names(store)));
  if (path === '/sites') return html(200, sitesPage(await publicSites(store), await names(store)));
  if (path === '/map') return html(200, mapPage(await publicSites(store), await names(store)), MAP_POLICY);
  const offerId = idIn(path, '/offers/');
  const offer = (await publicOffers(store, day)).find((shown) => shown.id === offerId);
  if (offer !== undefined) return html(200, offerPage(offer, await names(store)));
  const answering = (await publicOffers(store, day)).find((shown) => path === `/offers/${shown.id}/answer`);
  if (answering !== undefined) return html(200, answerForm(answering, await names(store)));
  const siteId = idIn(path, '/sites/');
  const site = (await publicSites(store)).find((shown) => shown.id === siteId);
  if (site !== undefined) return html(200, sitePage(site, await names(store)));
  return html(404, notFoundPage());
}

/** A form posted to the forum: an offer to /offers, an answer to /offers/<id>/answers; each refused with 400 and its
 * faults, writing nothing, or redirected to the offer's page; 404 for any other path. */
async function accept(request: Request, store: Store, day: number, path: string): Promise<Response> {
  const answering = path.match(/^\/offers\/([1-9][0-9]{0,15})\/answers$/)?.[1];
  if (path !== '/offers' && answering === undefined) return html(404, notFoundPage());
  const read = await fieldsOf(request, answering === undefined ? INPUTS.offer : INPUTS.answer);
  if ('faults' in read) return html(400, refusedPage(read.faults));
  const done = answering === undefined ? await post(store, read.fields) : await answer(store, { ...read.fields, offer: Number(answering) }, day);
  if (!done.ok) return html(400, refusedPage(done.faults));
  return seeOther(`/offers/${answering ?? done.record.id}`);
}
