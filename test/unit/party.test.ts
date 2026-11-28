import { describe, expect, it } from 'vitest';

import { NAME_WORDS } from '#sh/leaf/fields.js';
import { PARTY_FIELDS, partyFaults } from '#sh/leaf/party.js';

describe('a party', () => {
  it('that is whole has no fault', () => {
    expect(partyFaults({ id: 4, name: 'Larkspur Woolen Mill' })).toEqual([]);
    expect(PARTY_FIELDS).toEqual(['id', 'name']);
  });

  it('is a record of an id and a plain name, and nothing else', () => {
    for (const value of [null, 'Acme', [{ id: 1, name: 'A' }]]) expect(partyFaults(value)).toEqual(['a party is a record of fields']);
    expect(partyFaults({ id: 0, name: 'A' })).toEqual(['id is not a whole number from 1']);
    expect(partyFaults({ id: 1, name: '<b>A</b>' })).toEqual([`name ${NAME_WORDS}`]);
    expect(partyFaults({ id: 1, name: 7 })).toEqual([`name ${NAME_WORDS}`]);
    expect(partyFaults({ id: 1 })).toEqual(['a party has no name']);
    expect(partyFaults({ id: 1, name: 'A', email: 'a@example.com' })).toEqual(['email is not a field of a party']);
    expect(NAME_WORDS).toBe("is not one to eighty letters, digits, spaces and the marks . , ' & ( ) -");
  });
});
