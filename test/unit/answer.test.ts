import { describe, expect, it } from 'vitest';

import { ANSWER_FIELDS, answerFaults, answerFaultsAgainst, isAnswer, type Answer } from '#sh/leaf/answer.js';
import type { Offer } from '#sh/leaf/offer.js';

const offer: Offer = { id: 3, buyer: 7, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 20800 };
const good: Answer = { id: 1, offer: 3, producer: 9, quantity: 2000 };

describe('an answer', () => {
  it('that is whole has no fault', () => {
    expect(answerFaults(good)).toEqual([]);
    expect(isAnswer(good)).toBe(true);
  });

  it('has these fields, in this order, each a whole number', () => {
    expect(ANSWER_FIELDS).toEqual(['id', 'offer', 'producer', 'quantity']);
    for (const field of ANSWER_FIELDS) expect(Number.isInteger(good[field]), field).toBe(true);
  });

  it('is a record', () => {
    for (const value of [null, 'yes', 4, [good]]) {
      expect(answerFaults(value)).toEqual(['an answer is a record of fields']);
      expect(isAnswer(value)).toBe(false);
    }
  });

  it('refuses one that names no offer', () => {
    const { offer: _, ...rest } = good;
    expect(answerFaults(rest)).toEqual(['an answer has no offer']);
    for (const value of [0, null, 'offer 3', 1.5]) expect(answerFaults({ ...good, offer: value })).toEqual(['offer is not the id of an offer']);
  });

  it('refuses a field of free text', () => {
    expect(answerFaults({ ...good, message: 'interested' })).toEqual(['message is not a field of an answer']);
  });

  it('refuses a missing field', () => {
    for (const field of ANSWER_FIELDS) {
      const { [field]: _, ...rest } = good;
      expect(answerFaults(rest), field).toEqual([`an answer has no ${field}`]);
    }
  });

  it('refuses an id, a producer or a quantity out of shape', () => {
    expect(answerFaults({ ...good, id: 0 })).toEqual(['id is not a whole number from 1']);
    expect(answerFaults({ ...good, producer: 'Hill Farm' })).toEqual(['producer is not the id of a party']);
    for (const quantity of [0, 1_000_001, 2.5, '20']) {
      expect(answerFaults({ ...good, quantity })).toEqual(['quantity is not a whole number from 1 to 1000000']);
    }
    for (const quantity of [1, 1_000_000]) expect(answerFaults({ ...good, quantity })).toEqual([]);
  });

  it('fits the offer it names, for up to the quantity open', () => {
    expect(answerFaultsAgainst(good, offer, 5000)).toEqual([]);
    expect(answerFaultsAgainst({ ...good, quantity: 5000 }, offer, 5000)).toEqual([]);
  });

  it('refuses more than the offer has open', () => {
    expect(answerFaultsAgainst({ ...good, quantity: 5001 }, offer, 5000)).toEqual(['quantity 5001 is more than the 5000 pound the offer has open']);
    expect(answerFaultsAgainst(good, offer, 1999)).toEqual(['quantity 2000 is more than the 1999 pound the offer has open']);
  });

  it('refuses an answer to another offer, or from the offer\'s own buyer', () => {
    expect(answerFaultsAgainst({ ...good, offer: 4 }, offer, 5000)).toEqual(['the answer names offer 4, not offer 3']);
    expect(answerFaultsAgainst({ ...good, producer: 7 }, offer, 5000)).toEqual(['the answer is from the offer\'s own buyer']);
  });
});
