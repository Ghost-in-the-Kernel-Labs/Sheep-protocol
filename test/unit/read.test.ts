import { describe, expect, it } from 'vitest';

import { answerFaultsAgainst } from '#sh/leaf/answer.js';
import { KINDS, read } from '#sh/leaf/read.js';
import brokenAnswers from '../fixtures/forum/broken-answers.json' with { type: 'json' };
import brokenOffers from '../fixtures/forum/broken-offers.json' with { type: 'json' };
import brokenSites from '../fixtures/forum/broken-sites.json' with { type: 'json' };
import good from '../fixtures/forum/good.json' with { type: 'json' };

describe('reading a value', () => {
  it('accepts every good fixture as the kind its key names', () => {
    const kinds = good.map((value) => read(value).kind);
    expect(kinds).toEqual(good.map((value) => Object.keys(value)[0]));
    expect(new Set(kinds)).toEqual(new Set(KINDS));
  });

  it('gives back the record it read, unchanged', () => {
    const [first] = good;
    expect(read(first)).toEqual({ kind: 'offer', offer: first!.offer });
    const answer = good.find((value) => 'answer' in value)!;
    expect(read(answer)).toEqual({ kind: 'answer', answer: answer.answer });
    const site = good.find((value) => 'site' in value)!;
    expect(read(site)).toEqual({ kind: 'site', site: site.site });
    const party = good.find((value) => 'party' in value)!;
    expect(read(party)).toEqual({ kind: 'party', party: party.party });
  });

  it('refuses each broken fixture for its own fault', () => {
    for (const [file, broken] of [['offers', brokenOffers], ['answers', brokenAnswers], ['sites', brokenSites]] as const) {
      expect(broken.length, file).toBeGreaterThan(2);
      for (const { fault, value } of broken) expect(read(value), `${file}: ${fault}`).toEqual({ kind: 'fault', faults: [fault] });
    }
  });

  it('finds each good answer fits its offer', () => {
    const offers = good.flatMap((value) => ('offer' in value ? [read(value)] : []));
    for (const value of good.filter((each) => 'answer' in each)) {
      const answer = read(value);
      if (answer.kind !== 'answer') throw new Error('not an answer');
      const offer = offers.find((each) => each.kind === 'offer' && each.offer.id === answer.answer.offer);
      if (offer?.kind !== 'offer') throw new Error(`no offer ${answer.answer.offer}`);
      expect(answerFaultsAgainst(answer.answer, offer.offer, offer.offer.quantity)).toEqual([]);
    }
  });

  it('refuses a value that is not a record of one known key', () => {
    const words = { kind: 'fault', faults: ['a value is a record of one key, offer, answer, site or party'] };
    for (const value of [null, 'offer', [], {}, { bid: {} }, { offer: {}, site: {} }, [{ offer: {} }]]) expect(read(value)).toEqual(words);
    expect(KINDS).toEqual(['offer', 'answer', 'site', 'party']);
  });

  it('says what is wrong with a record of a known key', () => {
    expect(read({ offer: null })).toEqual({ kind: 'fault', faults: ['an offer is a record of fields'] });
    expect(read({ answer: 1 })).toEqual({ kind: 'fault', faults: ['an answer is a record of fields'] });
    expect(read({ site: [] })).toEqual({ kind: 'fault', faults: ['a site is a record of fields'] });
    expect(read({ party: 'Acme' })).toEqual({ kind: 'fault', faults: ['a party is a record of fields'] });
  });
});
