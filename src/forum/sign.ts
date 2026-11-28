// Decision: SH-008
// Invariant: FOR-08
import type { Agreement, StoredAnswer } from '../leaf/stored.js';
import type { Store } from '../store/store.js';
import { openQuantity, standing } from './answer.js';
import { refused, type Outcome } from './outcome.js';

/** Records one party's signature on an open answer, on a day: the offer's buyer or the answer's producer, and no one
 * else. A second signature by the same party changes nothing. When both have signed, the answer is agreed, an agreement
 * of the offer's and the answer's fields is recorded, and an offer with nothing left open is closed with its other open
 * answers; all of it in one write. Refused, writing nothing, when the answer or its offer is not held, the answer is not
 * open, the offer does not stand that day, the party is neither of the two, or the answer is for more than is open. */
export async function sign(store: Store, answerId: number, party: number, day: number): Promise<Outcome<StoredAnswer>> {
  const answer = await store.get('answers', answerId);
  if (answer === undefined) return refused(`answer ${answerId} is not an answer the forum holds`);
  const offer = await store.get('offers', answer.offer);
  if (offer === undefined) return refused(`offer ${answer.offer} is not an offer the forum holds`);
  if (answer.status !== 'open') return refused(`answer ${answer.id} is not open to signatures`);
  if (!standing(offer, day)) return refused(`offer ${offer.id} is not open to answers`);
  if (party !== offer.buyer && party !== answer.producer) return refused(`party ${party} is neither the buyer nor the producer of answer ${answer.id}`);
  const signed: StoredAnswer = party === offer.buyer ? { ...answer, buyerSigned: true } : { ...answer, producerSigned: true };
  if (!(signed.buyerSigned && signed.producerSigned)) {
    await store.put([{ kind: 'answers', record: signed }]);
    return { ok: true, record: signed };
  }
  const open = await openQuantity(store, offer);
  if (answer.quantity > open) return refused(`quantity ${answer.quantity} is more than the ${open} ${offer.unit} the offer has open`);
  const agreement: Agreement = {
    id: await store.nextId('agreements'), offer: offer.id, answer: answer.id, buyer: offer.buyer, producer: answer.producer,
    good: offer.good, unit: offer.unit, quantity: answer.quantity, priceCents: offer.priceCents, termMonths: offer.termMonths,
  };
  const agreed: StoredAnswer = { ...signed, status: 'agreed' };
  const filled = open === answer.quantity;
  const others = (await store.all('answers')).filter((other) => filled && other.offer === offer.id && other.id !== answer.id && other.status === 'open');
  await store.put([
    { kind: 'answers', record: agreed },
    { kind: 'agreements', record: agreement },
    ...(filled ? [{ kind: 'offers' as const, record: { ...offer, status: 'closed' as const } }] : []),
    ...others.map((other) => ({ kind: 'answers' as const, record: { ...other, status: 'closed' as const } })),
  ]);
  return { ok: true, record: agreed };
}
