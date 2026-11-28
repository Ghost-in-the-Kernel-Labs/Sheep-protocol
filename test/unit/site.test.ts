import { describe, expect, it } from 'vitest';

import { NAME } from '#sh/leaf/fields.js';
import { ACRES, isSite, LATITUDE, lead, LONGITUDE, SITE_FIELDS, siteFaults, SOURCES, STATES, type Site } from '#sh/leaf/site.js';

const good: Site = {
  id: 1, name: 'Prairie Sun Array', state: 'MN', latitude: 45_100_000, longitude: -93_200_000, acres: 240,
  source: 'operator', verified: true, verifiedBy: 12, contact: 12,
};

describe('a site', () => {
  it('that is whole has no fault', () => {
    expect(siteFaults(good)).toEqual([]);
    expect(isSite(good)).toBe(true);
  });

  it('has these fields, in this order', () => {
    expect(SITE_FIELDS).toEqual(['id', 'name', 'state', 'latitude', 'longitude', 'acres', 'source', 'verified', 'verifiedBy', 'contact']);
  });

  it('is a record', () => {
    for (const value of [null, 'site', 3, [good]]) {
      expect(siteFaults(value)).toEqual(['a site is a record of fields']);
      expect(isSite(value)).toBe(false);
    }
  });

  it('refuses a field the type does not name, and a missing one', () => {
    expect(siteFaults({ ...good, notes: 'gate code 1234' })).toEqual(['notes is not a field of a site']);
    const { acres: _, ...rest } = good;
    expect(siteFaults(rest)).toEqual(['a site has no acres']);
  });

  it('refuses a verified site with no verifying party', () => {
    expect(siteFaults({ ...good, verifiedBy: null })).toEqual(['a verified site has no verifying party']);
  });

  it('refuses a verified site with no contact', () => {
    expect(siteFaults({ ...good, contact: null })).toEqual(['a verified site has no contact']);
  });

  it('allows an unverified site with neither', () => {
    expect(siteFaults({ ...good, verified: false, verifiedBy: null, contact: null })).toEqual([]);
  });

  it('refuses a source not on the list', () => {
    for (const source of ['asga', 'Operator', '', 1]) expect(siteFaults({ ...good, source })).toEqual(['source is not one of the sources']);
    expect(SOURCES).toEqual(['operator', 'uspvdb']);
  });

  it('refuses a site outside the country\'s states', () => {
    for (const state of ['PR', 'GU', 'ON', 'mn', '', null]) expect(siteFaults({ ...good, state })).toEqual(['state is not one of the states']);
    expect(STATES).toHaveLength(51);
    for (const state of STATES) expect(siteFaults({ ...good, state })).toEqual([]);
  });

  it('refuses a point outside the country\'s bounds', () => {
    expect(LATITUDE).toEqual({ low: 18_000_000, high: 72_000_000 });
    expect(LONGITUDE).toEqual({ low: -180_000_000, high: -66_000_000 });
    for (const latitude of [17_999_999, 72_000_001, 45.1, '45']) {
      expect(siteFaults({ ...good, latitude })).toEqual(['latitude is not a whole number from 18000000 to 72000000']);
    }
    for (const longitude of [-180_000_001, -65_999_999, 93_200_000]) {
      expect(siteFaults({ ...good, longitude })).toEqual(['longitude is not a whole number from -180000000 to -66000000']);
    }
    for (const latitude of [LATITUDE.low, LATITUDE.high]) expect(siteFaults({ ...good, latitude })).toEqual([]);
    for (const longitude of [LONGITUDE.low, LONGITUDE.high]) expect(siteFaults({ ...good, longitude })).toEqual([]);
  });

  it('refuses acres outside the range', () => {
    expect(ACRES).toEqual({ low: 1, high: 1_000_000 });
    for (const acres of [0, 1_000_001, 1.5]) expect(siteFaults({ ...good, acres })).toEqual(['acres is not a whole number from 1 to 1000000']);
    for (const acres of [1, 1_000_000]) expect(siteFaults({ ...good, acres })).toEqual([]);
  });

  it('refuses a name that is not a short plain name', () => {
    const words = 'name is not one to eighty letters, digits, spaces and the marks . , \' & ( ) -';
    for (const name of ['', ' Lead', 'Call 555-0100 <b>now</b>', 'a'.repeat(81), 'Sun\nArray', 4, null]) {
      expect(siteFaults({ ...good, name }), String(name)).toEqual([words]);
    }
    for (const name of ['a'.repeat(80), "O'Brien & Sons (North) Solar-2, Inc.", '7 Mile Array']) expect(siteFaults({ ...good, name })).toEqual([]);
    expect(NAME.source).toBe("^[A-Za-z0-9][A-Za-z0-9 .,'&()-]{0,79}$");
  });

  it('refuses an id, a verifier or a contact out of shape, and a verified flag that is not true or false', () => {
    expect(siteFaults({ ...good, id: 0 })).toEqual(['id is not a whole number from 1']);
    expect(siteFaults({ ...good, verified: 'yes' })).toEqual(['verified is not true or false']);
    expect(siteFaults({ ...good, verifiedBy: 0 })).toEqual(['verifiedBy is not the id of a party or null']);
    expect(siteFaults({ ...good, contact: 'ops@example.com' })).toEqual(['contact is not the id of a party or null']);
  });

  it('from a public record starts unverified, with no verifier and no contact', () => {
    const found = lead({ id: 2, name: 'Valley Solar', state: 'NC', latitude: 35_500_000, longitude: -79_000_000, acres: 90 });
    expect(found).toEqual({
      id: 2, name: 'Valley Solar', state: 'NC', latitude: 35_500_000, longitude: -79_000_000, acres: 90,
      source: 'uspvdb', verified: false, verifiedBy: null, contact: null,
    });
    expect(siteFaults(found)).toEqual([]);
  });
});
