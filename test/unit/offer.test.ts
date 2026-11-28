import { describe, expect, it } from 'vitest';

import { GOODS } from '#sh/leaf/good.js';
import { DAY, isOffer, OFFER_FIELDS, offerFaults, PRICE_CENTS, QUANTITY, TERM_MONTHS, UNITS } from '#sh/leaf/offer.js';
import { MAX_ID } from '#sh/leaf/fields.js';

const good = { id: 1, buyer: 7, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 20800 };

function with_(field: string, value: unknown): Record<string, unknown> {
  return { ...good, [field]: value };
}

describe('an offer', () => {
  it('that is whole has no fault', () => {
    expect(offerFaults(good)).toEqual([]);
    expect(isOffer(good)).toBe(true);
  });

  it('has these fields, in this order', () => {
    expect(OFFER_FIELDS).toEqual(['id', 'buyer', 'good', 'unit', 'quantity', 'priceCents', 'termMonths', 'lastDay']);
  });

  it('has every field a fixed choice or a whole number', () => {
    for (const field of OFFER_FIELDS) {
      const value = good[field];
      const fixed = (GOODS as readonly unknown[]).includes(value) || UNITS.wool.includes(value as never);
      expect(Number.isInteger(value) || fixed, field).toBe(true);
    }
  });

  it('is a record', () => {
    for (const value of [null, undefined, 1, 'offer', [good]]) {
      expect(offerFaults(value)).toEqual(['an offer is a record of fields']);
      expect(isOffer(value)).toBe(false);
    }
  });

  it('refuses a field of free text', () => {
    expect(offerFaults({ ...good, note: 'call me' })).toEqual(['note is not a field of an offer']);
    expect(offerFaults({ ...good, description: 'grass fed' })).toEqual(['description is not a field of an offer']);
    expect(isOffer({ ...good, note: 'call me' })).toBe(false);
  });

  it('refuses a missing field', () => {
    for (const field of OFFER_FIELDS) {
      const { [field]: _, ...rest } = good;
      expect(offerFaults(rest), field).toEqual([`an offer has no ${field}`]);
    }
  });

  it('refuses an id that is not a whole number from 1', () => {
    for (const id of [0, -1, 1.5, '1', null, MAX_ID + 1]) expect(offerFaults(with_('id', id))).toEqual(['id is not a whole number from 1']);
    expect(offerFaults(with_('id', MAX_ID))).toEqual([]);
  });

  it('refuses a buyer that is not the id of a party', () => {
    for (const buyer of [0, 2.5, 'Acme Mills', null]) expect(offerFaults(with_('buyer', buyer))).toEqual(['buyer is not the id of a party']);
  });

  it('refuses a good not on the list', () => {
    for (const value of ['beef', 'Wool', '', 1]) expect(offerFaults(with_('good', value))).toEqual(['good is not one of the goods']);
  });

  it('refuses a unit its good is not counted in', () => {
    expect(offerFaults(with_('unit', 'head'))).toEqual(['unit is not one of the units of wool']);
    expect(offerFaults({ ...good, good: 'lamb', unit: 'bale' })).toEqual(['unit is not one of the units of lamb']);
    expect(offerFaults({ ...good, good: 'lamb', unit: 'head' })).toEqual([]);
    expect(offerFaults({ ...good, good: 'lamb', unit: 'pound' })).toEqual([]);
    expect(UNITS).toEqual({ lamb: ['head', 'pound'], wool: ['pound'] });
  });

  it('says only that the good is wrong when the good is wrong', () => {
    expect(offerFaults({ ...good, good: 'beef', unit: 'bale' })).toEqual(['good is not one of the goods']);
  });

  it('refuses a quantity outside its range or not whole', () => {
    const words = `quantity is not a whole number from ${QUANTITY.low} to ${QUANTITY.high}`;
    for (const quantity of [QUANTITY.low - 1, QUANTITY.high + 1, 2.5, '5000', null]) expect(offerFaults(with_('quantity', quantity))).toEqual([words]);
    for (const quantity of [QUANTITY.low, QUANTITY.high]) expect(offerFaults(with_('quantity', quantity))).toEqual([]);
    expect(QUANTITY).toEqual({ low: 1, high: 1_000_000 });
  });

  it('refuses a price outside its range or not whole cents', () => {
    const words = `priceCents is not a whole number from ${PRICE_CENTS.low} to ${PRICE_CENTS.high}`;
    for (const price of [PRICE_CENTS.low - 1, PRICE_CENTS.high + 1, 3.5, '$3.50', null]) expect(offerFaults(with_('priceCents', price))).toEqual([words]);
    for (const price of [PRICE_CENTS.low, PRICE_CENTS.high]) expect(offerFaults(with_('priceCents', price))).toEqual([]);
    expect(PRICE_CENTS).toEqual({ low: 1, high: 10_000_000 });
  });

  it('refuses a term not on the list', () => {
    for (const term of [0, 2, 12.5, '12', null]) expect(offerFaults(with_('termMonths', term))).toEqual(['termMonths is not one of the terms']);
    for (const term of TERM_MONTHS) expect(offerFaults(with_('termMonths', term))).toEqual([]);
    expect(TERM_MONTHS).toEqual([1, 3, 6, 12, 24, 36, 60]);
  });

  it('refuses a last day outside its range or not whole', () => {
    const words = `lastDay is not a whole number from ${DAY.low} to ${DAY.high}`;
    for (const day of [DAY.low - 1, DAY.high + 1, 0.5, '2026-12-01', null]) expect(offerFaults(with_('lastDay', day))).toEqual([words]);
    for (const day of [DAY.low, DAY.high]) expect(offerFaults(with_('lastDay', day))).toEqual([]);
    expect(DAY).toEqual({ low: 0, high: 100_000 });
  });

  it('names every fault at once, in field order', () => {
    expect(offerFaults({ id: 0, buyer: 0, good: 'beef', quantity: 0, priceCents: 0, termMonths: 0, lastDay: -1, x: 1 })).toEqual([
      'an offer has no unit',
      'x is not a field of an offer',
      'id is not a whole number from 1',
      'buyer is not the id of a party',
      'good is not one of the goods',
      'quantity is not a whole number from 1 to 1000000',
      'priceCents is not a whole number from 1 to 10000000',
      'termMonths is not one of the terms',
      'lastDay is not a whole number from 0 to 100000',
    ]);
  });

  it('reads only its own fields, not inherited ones', () => {
    const inherited = Object.assign(Object.create({ unit: 'pound' }), { ...good, unit: undefined }) as Record<string, unknown>;
    delete inherited.unit;
    expect(offerFaults(inherited)).toEqual(['an offer has no unit']);
  });
});
