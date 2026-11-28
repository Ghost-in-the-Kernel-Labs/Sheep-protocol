// Decision: SH-007, SH-014, SH-019
import { publicOffers, publicSites, type Store } from '../forum/view.js';
import { notFoundPage, offerPage, offersPage, sitePage, sitesPage } from '../page/page.js';

/** An HTML response with a status. */
function html(status: number, body: string): Response {
  return new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

/** Every party's name by id. */
async function names(store: Store): Promise<Map<number, string>> {
  return new Map((await store.all('parties')).map((party) => [party.id, party.name]));
}

/** The id a path names after its prefix: "/offers/12" with "/offers/" gives 12; anything but digits gives NaN, no id. */
function idIn(path: string, prefix: string): number {
  const digits = path.startsWith(prefix) ? path.slice(prefix.length).match(/^[1-9][0-9]{0,15}$/)?.[0] : undefined;
  return Number(digits);
}

/** The forum's answer to a request, over a store, on a day: the offers, one offer, the sites, one site; 404 for anything else. */
export async function respond(request: Request, store: Store, day: number): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (request.method !== 'GET') return html(404, notFoundPage());
  if (path === '/offers') return html(200, offersPage(await publicOffers(store, day), await names(store)));
  if (path === '/sites') return html(200, sitesPage(await publicSites(store), await names(store)));
  const offerId = idIn(path, '/offers/');
  const offer = (await publicOffers(store, day)).find((shown) => shown.id === offerId);
  if (offer !== undefined) return html(200, offerPage(offer, await names(store)));
  const siteId = idIn(path, '/sites/');
  const site = (await publicSites(store)).find((shown) => shown.id === siteId);
  if (site !== undefined) return html(200, sitePage(site, await names(store)));
  return html(404, notFoundPage());
}
