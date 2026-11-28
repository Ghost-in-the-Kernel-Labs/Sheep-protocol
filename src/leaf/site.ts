// Decision: SH-005, SH-019
// Invariant: FOR-09
import { isId, isWhole, NAME, NAME_WORDS, nameFaults, recordOf } from './fields.js';

/** The states a site may be in: the fifty states and the District of Columbia, by postal code. */
export const STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS',
  'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC',
  'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const;

type State = (typeof STATES)[number];

/** Where a site came from: its operator's own listing, or the United States Large-Scale Solar Photovoltaic Database. */
export const SOURCES = ['operator', 'uspvdb'] as const;

type Source = (typeof SOURCES)[number];

/** The latitude and longitude a site may have, in millionths of a degree: from Hawaii's south to Alaska's north, and from 180 west to Maine's east. */
export const LATITUDE = { low: 18_000_000, high: 72_000_000 } as const;
export const LONGITUDE = { low: -180_000_000, high: -66_000_000 } as const;

/** The least and the most acres a site may have. */
export const ACRES = { low: 1, high: 1_000_000 } as const;

/** A place on the map: its name, state and point, its acres, its source, whether it is verified and by which party, and the party to contact. */
export interface Site {
  readonly id: number;
  readonly name: string;
  readonly state: State;
  readonly latitude: number;
  readonly longitude: number;
  readonly acres: number;
  readonly source: Source;
  readonly verified: boolean;
  readonly verifiedBy: number | null;
  readonly contact: number | null;
}

/** The fields of a site, in the order they are checked and shown. */
export const SITE_FIELDS = ['id', 'name', 'state', 'latitude', 'longitude', 'acres', 'source', 'verified', 'verifiedBy', 'contact'] as const satisfies readonly (keyof Site)[];

/** What is wrong with a value as a site, in words, one line per fault; [] for a good site. */
export function siteFaults(value: unknown): string[] {
  const site = recordOf(value);
  if (site === undefined) return ['a site is a record of fields'];
  const faults = nameFaults(site, SITE_FIELDS, 'a site');
  const has = (field: string) => Object.hasOwn(site, field);
  if (has('id') && !isId(site.id)) faults.push('id is not a whole number from 1');
  if (has('name') && !(typeof site.name === 'string' && NAME.test(site.name))) {
    faults.push(`name ${NAME_WORDS}`);
  }
  if (has('state') && !(STATES as readonly unknown[]).includes(site.state)) faults.push('state is not one of the states');
  if (has('latitude') && !isWhole(site.latitude, LATITUDE.low, LATITUDE.high)) {
    faults.push(`latitude is not a whole number from ${LATITUDE.low} to ${LATITUDE.high}`);
  }
  if (has('longitude') && !isWhole(site.longitude, LONGITUDE.low, LONGITUDE.high)) {
    faults.push(`longitude is not a whole number from ${LONGITUDE.low} to ${LONGITUDE.high}`);
  }
  if (has('acres') && !isWhole(site.acres, ACRES.low, ACRES.high)) faults.push(`acres is not a whole number from ${ACRES.low} to ${ACRES.high}`);
  if (has('source') && !(SOURCES as readonly unknown[]).includes(site.source)) faults.push('source is not one of the sources');
  if (has('verified') && typeof site.verified !== 'boolean') faults.push('verified is not true or false');
  if (has('verifiedBy') && !(site.verifiedBy === null || isId(site.verifiedBy))) faults.push('verifiedBy is not the id of a party or null');
  if (has('contact') && !(site.contact === null || isId(site.contact))) faults.push('contact is not the id of a party or null');
  if (site.verified === true && site.verifiedBy === null) faults.push('a verified site has no verifying party');
  if (site.verified === true && site.contact === null) faults.push('a verified site has no contact');
  return faults;
}

/** Whether a value is a site: siteFaults gives it no fault. */
export function isSite(value: unknown): value is Site {
  return siteFaults(value).length === 0;
}

/** A site from a public record, as it is first held: unverified, with no verifying party and no contact. */
export function lead(found: Omit<Site, 'source' | 'verified' | 'verifiedBy' | 'contact'>): Site {
  return { ...found, source: 'uspvdb', verified: false, verifiedBy: null, contact: null };
}

/** The order sites are shown in: by state, in the order of STATES, then by name, then by id. */
export function siteOrder(a: Site, b: Site): number {
  return STATES.indexOf(a.state) - STATES.indexOf(b.state) || a.name.localeCompare(b.name, 'en') || a.id - b.id;
}
