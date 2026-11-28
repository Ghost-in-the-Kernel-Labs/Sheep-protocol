// Decision: SH-004, SH-012, SH-018
// Invariant: FOR-04
// Invariant: FOR-06
import { recordOf } from '../leaf/fields.js';
import { offerFaults, type Offer } from '../leaf/offer.js';
import type { StoredOffer } from '../leaf/stored.js';
import type { Store } from '../store/store.js';
import { refused, type Outcome } from './outcome.js';

/** Posts an offer for its buyer: the offer's fields but its id, which the forum gives; refused, writing nothing, when the
 * fields are malformed (in the leaf's words), name an id, or name a buyer the store does not hold. */
export async function post(store: Store, value: unknown): Promise<Outcome<StoredOffer>> {
  const fields = recordOf(value);
  if (fields === undefined) return refused('an offer is a record of fields');
  if (Object.hasOwn(fields, 'id')) return refused('id is given by the forum, not posted');
  const id = await store.nextId('offers');
  const faults = offerFaults({ ...fields, id });
  if (faults.length > 0) return refused(...faults);
  const offer = { ...fields, id } as Offer;
  if ((await store.get('parties', offer.buyer)) === undefined) return refused(`party ${offer.buyer} is not a party the forum holds`);
  const record: StoredOffer = { ...offer, status: 'open' };
  await store.put([{ kind: 'offers', record }]);
  return { ok: true, record };
}
