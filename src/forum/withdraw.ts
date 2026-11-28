// Decision: SH-018
// Invariant: FOR-09
import type { StoredOffer } from '../leaf/stored.js';
import type { Store } from '../store/store.js';
import { refused, type Outcome } from './outcome.js';

/** Ends open offers with a status, with every answer to them not yet signed by both, in one write. */
async function end(store: Store, offers: readonly StoredOffer[], status: 'closed' | 'withdrawn'): Promise<StoredOffer[]> {
  const ids = new Set(offers.map((offer) => offer.id));
  const answers = (await store.all('answers')).filter((answer) => ids.has(answer.offer) && answer.status === 'open');
  const ended = offers.map((offer) => ({ ...offer, status }));
  await store.put([
    ...ended.map((record) => ({ kind: 'offers' as const, record })),
    ...answers.map((answer) => ({ kind: 'answers' as const, record: { ...answer, status: 'closed' as const } })),
  ]);
  return ended;
}

/** Withdraws an open offer for its own buyer, closing its answers not signed by both; refused, writing nothing, when the
 * offer is not held, is not open, or the party is not its buyer. */
export async function withdraw(store: Store, offerId: number, party: number): Promise<Outcome<StoredOffer>> {
  const offer = await store.get('offers', offerId);
  if (offer === undefined) return refused(`offer ${offerId} is not an offer the forum holds`);
  if (offer.buyer !== party) return refused(`party ${party} is not the buyer of offer ${offer.id}`);
  if (offer.status !== 'open') return refused(`offer ${offer.id} is not open`);
  const [record] = await end(store, [offer], 'withdrawn');
  return { ok: true, record: record! };
}

/** Closes every open offer whose last day is before the day given, with its answers not signed by both; the offers closed. */
export async function expire(store: Store, day: number): Promise<StoredOffer[]> {
  const past = (await store.all('offers')).filter((offer) => offer.status === 'open' && offer.lastDay < day);
  return end(store, past, 'closed');
}
