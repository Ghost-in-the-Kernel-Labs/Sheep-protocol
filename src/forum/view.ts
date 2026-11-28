// Decision: SH-007, SH-018, SH-019
// Invariant: FOR-09
import { offerOrder, type Offer } from '../leaf/offer.js';
import { siteOrder, type Site } from '../leaf/site.js';
import type { Store } from '../store/store.js';
import { openQuantity, standing } from './answer.js';

/** An offer as anyone sees it: every field, its quantity the quantity still open, and its buyer's name. */
export interface PublicOffer extends Offer {
  readonly buyerName: string;
}

/** Every offer that stands on a day, whole, with its open quantity and its buyer's name, in the leaf's order; the same
 * for every reader, so it takes no party. */
export async function publicOffers(store: Store, day: number): Promise<PublicOffer[]> {
  const shown: PublicOffer[] = [];
  for (const { status: _, ...offer } of (await store.all('offers')).filter((each) => standing(each, day))) {
    const party = await store.get('parties', offer.buyer);
    shown.push({ ...offer, quantity: await openQuantity(store, offer), buyerName: party?.name ?? `party ${offer.buyer}` });
  }
  return shown.sort(offerOrder);
}

/** Every verified site and no other, in the leaf's order. */
export async function publicSites(store: Store): Promise<Site[]> {
  return (await store.all('sites')).filter((site) => site.verified).sort(siteOrder);
}

/** The store the rules read and write, for a module that reaches the store only through the forum. */
export type { Store } from '../store/store.js';
