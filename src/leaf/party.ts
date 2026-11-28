// Decision: SH-004, SH-018
// Invariant: FOR-06
import { isId, NAME, NAME_WORDS, nameFaults, recordOf } from './fields.js';

/** A known entity with an account: its id and its name. */
export interface Party {
  readonly id: number;
  readonly name: string;
}

/** The fields of a party, in the order they are checked and shown. */
export const PARTY_FIELDS = ['id', 'name'] as const satisfies readonly (keyof Party)[];

/** What is wrong with a value as a party, in words, one line per fault; [] for a good party. */
export function partyFaults(value: unknown): string[] {
  const party = recordOf(value);
  if (party === undefined) return ['a party is a record of fields'];
  const faults = nameFaults(party, PARTY_FIELDS, 'a party');
  if (Object.hasOwn(party, 'id') && !isId(party.id)) faults.push('id is not a whole number from 1');
  if (Object.hasOwn(party, 'name') && !(typeof party.name === 'string' && NAME.test(party.name))) faults.push(`name ${NAME_WORDS}`);
  return faults;
}
