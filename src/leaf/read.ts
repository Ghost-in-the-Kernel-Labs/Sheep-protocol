// Invariant: FOR-04
import { answerFaults, type Answer } from './answer.js';
import { recordOf } from './fields.js';
import { offerFaults, type Offer } from './offer.js';
import { partyFaults, type Party } from './party.js';
import { siteFaults, type Site } from './site.js';

/** What reading a value gives: the offer, answer, site or party it is, or its faults in words. */
export type Read =
  | { readonly kind: 'offer'; readonly offer: Offer }
  | { readonly kind: 'answer'; readonly answer: Answer }
  | { readonly kind: 'site'; readonly site: Site }
  | { readonly kind: 'party'; readonly party: Party }
  | { readonly kind: 'fault'; readonly faults: readonly string[] };

/** The kinds a value may be, each the one key of the record that holds it: { "offer": {...} }. */
export const KINDS = ['offer', 'answer', 'site', 'party'] as const;

/** A value read as the one kind its single key names: { offer: {...} } gives that offer or the offer's faults; anything else gives a fault. */
export function read(value: unknown): Read {
  const record = recordOf(value) ?? {};
  const keys = Object.keys(record);
  if (keys.length !== 1 || !(KINDS as readonly string[]).includes(keys[0]!)) {
    return { kind: 'fault', faults: ['a value is a record of one key, offer, answer, site or party'] };
  }
  if (Object.hasOwn(record, 'offer')) {
    const faults = offerFaults(record.offer);
    return faults.length === 0 ? { kind: 'offer', offer: record.offer as Offer } : { kind: 'fault', faults };
  }
  if (Object.hasOwn(record, 'answer')) {
    const faults = answerFaults(record.answer);
    return faults.length === 0 ? { kind: 'answer', answer: record.answer as Answer } : { kind: 'fault', faults };
  }
  if (Object.hasOwn(record, 'site')) {
    const faults = siteFaults(record.site);
    return faults.length === 0 ? { kind: 'site', site: record.site as Site } : { kind: 'fault', faults };
  }
  const faults = partyFaults(record.party);
  return faults.length === 0 ? { kind: 'party', party: record.party as Party } : { kind: 'fault', faults };
}
