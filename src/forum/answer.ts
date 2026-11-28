// Decision: SH-003, SH-018
// Invariant: FOR-07
import { answerFaults, answerFaultsAgainst, type Answer } from '../leaf/answer.js';
import { recordOf } from '../leaf/fields.js';
import type { Offer } from '../leaf/offer.js';
import type { StoredAnswer, StoredOffer } from '../leaf/stored.js';
import type { Store } from '../store/store.js';
import { refused, type Outcome } from './outcome.js';

/** An offer's quantity still open: its quantity less the quantities of its agreements. */
export async function openQuantity(store: Store, offer: Offer): Promise<number> {
  const agreed = (await store.all('agreements')).filter((agreement) => agreement.offer === offer.id);
  return agreed.reduce((open, agreement) => open - agreement.quantity, offer.quantity);
}

/** Whether an offer takes answers on a day: open, and the day not past its last day. */
export function standing(offer: StoredOffer, day: number): boolean {
  return offer.status === 'open' && day <= offer.lastDay;
}

/** Answers an open offer for a producer, on a day: the answer's fields but its id; refused, writing nothing, when the
 * fields are malformed, the producer or the offer is not held, the offer does not stand that day, the producer is the
 * offer's buyer, or the quantity is more than the offer has open. */
export async function answer(store: Store, value: unknown, day: number): Promise<Outcome<StoredAnswer>> {
  const fields = recordOf(value);
  if (fields === undefined) return refused('an answer is a record of fields');
  if (Object.hasOwn(fields, 'id')) return refused('id is given by the forum, not posted');
  const id = await store.nextId('answers');
  const faults = answerFaults({ ...fields, id });
  if (faults.length > 0) return refused(...faults);
  const given = { ...fields, id } as Answer;
  if ((await store.get('parties', given.producer)) === undefined) return refused(`party ${given.producer} is not a party the forum holds`);
  const offer = await store.get('offers', given.offer);
  if (offer === undefined) return refused(`offer ${given.offer} is not an offer the forum holds`);
  if (!standing(offer, day)) return refused(`offer ${offer.id} is not open to answers`);
  const against = answerFaultsAgainst(given, offer, await openQuantity(store, offer));
  if (against.length > 0) return refused(...against);
  const record: StoredAnswer = { ...given, status: 'open', buyerSigned: false, producerSigned: false };
  await store.put([{ kind: 'answers', record }]);
  return { ok: true, record };
}
