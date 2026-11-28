// Decision: SH-008, SH-015, SH-018
// Invariant: FOR-04
// Invariant: FOR-08
import { ANSWER_FIELDS, type Answer } from './answer.js';
import { OFFER_FIELDS, type Offer } from './offer.js';
import type { Party } from './party.js';
import type { Site } from './site.js';

/** Where an offer stands: open to answers, closed (filled or past its last day), or withdrawn by its buyer. */
export const OFFER_STATUSES = ['open', 'closed', 'withdrawn'] as const;

/** Where an answer stands: open to signatures, agreed by both parties, or closed with its offer. */
export const ANSWER_STATUSES = ['open', 'agreed', 'closed'] as const;

/** An offer as the store holds it: the offer and where it stands. */
export interface StoredOffer extends Offer {
  readonly status: (typeof OFFER_STATUSES)[number];
}

/** An answer as the store holds it: the answer, where it stands, and which of its two parties have signed. */
export interface StoredAnswer extends Answer {
  readonly status: (typeof ANSWER_STATUSES)[number];
  readonly buyerSigned: boolean;
  readonly producerSigned: boolean;
}

/** An agreement: its id, the offer's and the answer's ids, and the fields of the two it was made from. */
export interface Agreement {
  readonly id: number;
  readonly offer: number;
  readonly answer: number;
  readonly buyer: number;
  readonly producer: number;
  readonly good: Offer['good'];
  readonly unit: Offer['unit'];
  readonly quantity: number;
  readonly priceCents: number;
  readonly termMonths: Offer['termMonths'];
}

/** The fields of each kind the store holds, in order: a table's columns are these and no others. */
export const STORED_FIELDS = {
  offers: [...OFFER_FIELDS, 'status'],
  answers: [...ANSWER_FIELDS, 'status', 'buyerSigned', 'producerSigned'],
  agreements: ['id', 'offer', 'answer', 'buyer', 'producer', 'good', 'unit', 'quantity', 'priceCents', 'termMonths'],
  sites: ['id', 'name', 'state', 'latitude', 'longitude', 'acres', 'source', 'verified', 'verifiedBy', 'contact'],
  parties: ['id', 'name'],
} as const satisfies {
  offers: readonly (keyof StoredOffer)[];
  answers: readonly (keyof StoredAnswer)[];
  agreements: readonly (keyof Agreement)[];
  sites: readonly (keyof Site)[];
  parties: readonly (keyof Party)[];
};

/** Each kind the store holds, by its table's name, and the record of that kind. */
export interface Records {
  readonly offers: StoredOffer;
  readonly answers: StoredAnswer;
  readonly agreements: Agreement;
  readonly sites: Site;
  readonly parties: Party;
}

export type Kind = keyof Records;

/** The kinds the store holds, in the order their tables are made. */
export const STORED_KINDS = ['parties', 'offers', 'answers', 'agreements', 'sites'] as const satisfies readonly Kind[];
