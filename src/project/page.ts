// Decision: SH-019
// Invariant: FOR-09
import type { Offer } from '../leaf/offer.js';
import { read } from '../leaf/read.js';
import type { Site } from '../leaf/site.js';
import { forumPage } from '../page/page.js';

/** The forum's page from a list of values each read by the leaf, with only the verified sites; or the faults, each with the place of its value. */
export function pageFromValues(values: unknown): { readonly html: string } | { readonly faults: readonly string[] } {
  if (!Array.isArray(values)) return { faults: ['the values are not a list'] };
  const reads = values.map(read);
  const faults = reads.flatMap((found, at) => (found.kind === 'fault' ? found.faults.map((fault) => `value ${at}: ${fault}`) : []));
  if (faults.length > 0) return { faults };
  const offers: Offer[] = reads.filter((found) => found.kind === 'offer').map((found) => found.offer);
  const sites: Site[] = reads.filter((found) => found.kind === 'site').map((found) => found.site).filter((site) => site.verified);
  const names = new Map(reads.flatMap((found) => (found.kind === 'party' ? [[found.party.id, found.party.name] as const] : [])));
  return { html: forumPage(offers, sites, names) };
}
