// Decision: SH-003, SH-007, SH-012
// Invariant: FOR-04
// Invariant: FOR-05
// Invariant: FOR-06
import { isId, isWhole, nameFaults, recordOf } from './fields.js';
import { GOODS, isGood, type Good } from './good.js';

/** The units a quantity may be counted in, for each good. */
export const UNITS = { lamb: ['head', 'pound'], wool: ['pound'] } as const satisfies Record<Good, readonly string[]>;

type Unit = (typeof UNITS)[Good][number];

/** The terms an offer may run for, in months of delivery. */
export const TERM_MONTHS = [1, 3, 6, 12, 24, 36, 60] as const;

type TermMonths = (typeof TERM_MONTHS)[number];

/** The least and the most units an offer may ask for. */
export const QUANTITY = { low: 1, high: 1_000_000 } as const;

/** The least and the most an offer may pay for one unit, in US cents. */
export const PRICE_CENTS = { low: 1, high: 10_000_000 } as const;

/** The first and the last day an offer may stand to, as a day number: day 0 is the first of January 1970, day 100,000 falls in October 2243. */
export const DAY = { low: 0, high: 100_000 } as const;

/** A buy-side offer: the party that posts it, the good, how much in which unit, the price of one unit in US cents, the term in months, and the last day it stands. */
export interface Offer {
  readonly id: number;
  readonly buyer: number;
  readonly good: Good;
  readonly unit: Unit;
  readonly quantity: number;
  readonly priceCents: number;
  readonly termMonths: TermMonths;
  readonly lastDay: number;
}

/** The fields of an offer, in the order they are checked and shown. */
export const OFFER_FIELDS = ['id', 'buyer', 'good', 'unit', 'quantity', 'priceCents', 'termMonths', 'lastDay'] as const satisfies readonly (keyof Offer)[];

/** What is wrong with a value as an offer, in words, one line per fault; [] for a good offer. */
export function offerFaults(value: unknown): string[] {
  const offer = recordOf(value);
  if (offer === undefined) return ['an offer is a record of fields'];
  const faults = nameFaults(offer, OFFER_FIELDS, 'an offer');
  const has = (field: string) => Object.hasOwn(offer, field);
  if (has('id') && !isId(offer.id)) faults.push('id is not a whole number from 1');
  if (has('buyer') && !isId(offer.buyer)) faults.push('buyer is not the id of a party');
  if (has('good') && !isGood(offer.good)) faults.push('good is not one of the goods');
  if (has('unit') && isGood(offer.good) && !(UNITS[offer.good] as readonly unknown[]).includes(offer.unit)) {
    faults.push(`unit is not one of the units of ${offer.good}`);
  }
  if (has('quantity') && !isWhole(offer.quantity, QUANTITY.low, QUANTITY.high)) {
    faults.push(`quantity is not a whole number from ${QUANTITY.low} to ${QUANTITY.high}`);
  }
  if (has('priceCents') && !isWhole(offer.priceCents, PRICE_CENTS.low, PRICE_CENTS.high)) {
    faults.push(`priceCents is not a whole number from ${PRICE_CENTS.low} to ${PRICE_CENTS.high}`);
  }
  if (has('termMonths') && !(TERM_MONTHS as readonly unknown[]).includes(offer.termMonths)) {
    faults.push('termMonths is not one of the terms');
  }
  if (has('lastDay') && !isWhole(offer.lastDay, DAY.low, DAY.high)) {
    faults.push(`lastDay is not a whole number from ${DAY.low} to ${DAY.high}`);
  }
  return faults;
}

/** Whether a value is an offer: offerFaults gives it no fault. */
export function isOffer(value: unknown): value is Offer {
  return offerFaults(value).length === 0;
}

/** The order offers are shown in: by good, in the order of GOODS, then by id. */
export function offerOrder(a: Offer, b: Offer): number {
  return GOODS.indexOf(a.good) - GOODS.indexOf(b.good) || a.id - b.id;
}
