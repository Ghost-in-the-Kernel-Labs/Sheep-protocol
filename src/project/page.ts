// Decision: SH-019
// Invariant: FOR-09
import type { Offer } from '../leaf/offer.js';
import { read } from '../leaf/read.js';
import type { Site } from '../leaf/site.js';
import { publicSites } from '../forum/view.js';
import { forumPage, mapPage } from '../page/page.js';
import { memoryStore } from '../store/store.js';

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

/** The map page from a list of values each read by the leaf: the sites and parties put in a store in memory, the map
 * drawn from the forum's public view of it; or the faults, each with the place of its value. */
export async function mapFromValues(values: unknown): Promise<{ readonly html: string } | { readonly faults: readonly string[] }> {
  if (!Array.isArray(values)) return { faults: ['the values are not a list'] };
  const reads = values.map(read);
  const faults = reads.flatMap((found, at) => (found.kind === 'fault' ? found.faults.map((fault) => `value ${at}: ${fault}`) : []));
  if (faults.length > 0) return { faults };
  const store = memoryStore();
  await store.put(reads.flatMap((found) => (found.kind === 'site' ? [{ kind: 'sites' as const, record: found.site }] : [])));
  await store.put(reads.flatMap((found) => (found.kind === 'party' ? [{ kind: 'parties' as const, record: found.party }] : [])));
  const names = new Map((await store.all('parties')).map((party) => [party.id, party.name]));
  return { html: mapPage(await publicSites(store), names) };
}
