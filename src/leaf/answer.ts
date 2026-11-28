// Decision: SH-003, SH-012
// Invariant: FOR-04
// Invariant: FOR-06
// Invariant: FOR-07
import { isId, isWhole, nameFaults, recordOf } from './fields.js';
import { QUANTITY, type Offer } from './offer.js';

/** A producer's answer to one offer: the producer's party id, the offer's id, and how many of the offer's units. */
export interface Answer {
  readonly id: number;
  readonly offer: number;
  readonly producer: number;
  readonly quantity: number;
}

/** The fields of an answer, in the order they are checked and shown. */
export const ANSWER_FIELDS = ['id', 'offer', 'producer', 'quantity'] as const satisfies readonly (keyof Answer)[];

/** What is wrong with a value as an answer on its own, in words, one line per fault; [] for a good answer. */
export function answerFaults(value: unknown): string[] {
  const answer = recordOf(value);
  if (answer === undefined) return ['an answer is a record of fields'];
  const faults = nameFaults(answer, ANSWER_FIELDS, 'an answer');
  const has = (field: string) => Object.hasOwn(answer, field);
  if (has('id') && !isId(answer.id)) faults.push('id is not a whole number from 1');
  if (has('offer') && !isId(answer.offer)) faults.push('offer is not the id of an offer');
  if (has('producer') && !isId(answer.producer)) faults.push('producer is not the id of a party');
  if (has('quantity') && !isWhole(answer.quantity, QUANTITY.low, QUANTITY.high)) {
    faults.push(`quantity is not a whole number from ${QUANTITY.low} to ${QUANTITY.high}`);
  }
  return faults;
}

/** What is wrong with a good answer against the offer it names, given that offer's quantity still open, in words; [] when it fits. */
export function answerFaultsAgainst(answer: Answer, offer: Offer, open: number): string[] {
  const faults: string[] = [];
  if (answer.offer !== offer.id) faults.push(`the answer names offer ${answer.offer}, not offer ${offer.id}`);
  if (answer.producer === offer.buyer) faults.push('the answer is from the offer\'s own buyer');
  if (answer.quantity > open) faults.push(`quantity ${answer.quantity} is more than the ${open} ${offer.unit} the offer has open`);
  return faults;
}

/** Whether a value is an answer: answerFaults gives it no fault. */
export function isAnswer(value: unknown): value is Answer {
  return answerFaults(value).length === 0;
}
