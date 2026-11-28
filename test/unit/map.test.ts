import { describe, expect, it } from 'vitest';

import { main, type Io } from '#sh/cli/main.js';
import { publicSites } from '#sh/forum/view.js';
import { read } from '#sh/leaf/read.js';
import { STATES, type Site } from '#sh/leaf/site.js';
import { mapPage } from '#sh/page/page.js';
import { mapFromValues } from '#sh/project/page.js';
import { memoryStore, type Store } from '#sh/store/store.js';
import { respond } from '#sh/web/web.js';
import outlines from '../../data/states.geojson?raw';
import script from '../../static/map.js?raw';
import good from '../fixtures/forum/good.json' with { type: 'json' };
import golden from '../golden/map.html?raw';

async function fixtures(): Promise<Store> {
  const store = memoryStore();
  for (const value of good) {
    const found = read(value);
    if (found.kind === 'site') await store.put([{ kind: 'sites', record: found.site }]);
    if (found.kind === 'party') await store.put([{ kind: 'parties', record: found.party }]);
  }
  return store;
}

/** Every address an attribute of a page names: each src="..." and href="...". */
function addresses(html: string): string[] {
  return [...html.matchAll(/(?:src|href)="([^"]*)"/g)].map((match) => match[1]!);
}

describe('the map', () => {
  it('is the golden, byte for byte, from the fixture sites', async () => {
    expect(await mapFromValues(good)).toEqual({ html: golden });
  });

  it('is served by the Worker at /map from the public view', async () => {
    const store = await fixtures();
    const response = await respond(new Request('https://forum.example/map'), store, 0);
    expect(response.status).toBe(200);
    const names = new Map((await store.all('parties')).map((party) => [party.id, party.name]));
    const text = await response.text();
    expect(text).toBe(mapPage(await publicSites(store), names));
    expect(text).toBe(golden);
  });

  it('draws no unverified site, on the map or in the list', () => {
    expect(golden).not.toContain('Bluestem Array');
    expect(golden).not.toContain('/sites/4');
    expect(golden.match(/<li data-latitude/g)).toHaveLength(3);
  });

  it('lists every site with the point the script reads, and a link to its page', () => {
    expect(golden).toContain('<li data-latitude="45100000" data-longitude="-93200000"><a href="/sites/1">Prairie Sun Array');
    expect(script).toContain("document.querySelectorAll('#sites li[data-latitude]')");
    expect(script).toContain('item.dataset.latitude');
    expect(script).toContain('item.dataset.longitude');
  });

  it('names no address on another host, in the page or in its script', () => {
    for (const address of addresses(golden)) expect(address, address).toMatch(/^\/[^/]/);
    expect(addresses(golden)).toEqual(['/assets/leaflet.css', '/assets/map.css', '/offers', '/sites', '/map', '/sites/3', '/sites/1', '/sites/2', '/assets/leaflet.js', '/assets/map.js']);
    expect(golden).not.toMatch(/https?:|\/\/[a-z]/i);
    expect(script).not.toMatch(/https?:|\/\/[a-z0-9.-]+\.[a-z]/i);
    expect(script).toContain("fetch('/assets/states.geojson')");
    expect(script).not.toMatch(/innerHTML|bindPopup|tileLayer/);
  });

  it('says so when no site is listed, and keeps the map', () => {
    const page = mapPage([], new Map());
    expect(page).toContain('<div id="map"></div>\n<div id="sites">\n<p>No site is listed.</p>\n</div>');
    const site: Site = { id: 1, name: 'A', state: 'MN', latitude: 45_000_000, longitude: -93_000_000, acres: 1, source: 'operator', verified: true, verifiedBy: 2, contact: 2 };
    expect(mapPage([{ ...site, id: 2, name: 'B' }, site, { ...site, id: 3, name: 'Z', state: 'AL' }], new Map())).toMatch(/<h2>AL<\/h2>[\s\S]*\/sites\/3[\s\S]*<h2>MN<\/h2>[\s\S]*\/sites\/1[\s\S]*\/sites\/2/);
  });

  it('refuses values with faults, or values that are not a list', async () => {
    expect(await mapFromValues({})).toEqual({ faults: ['the values are not a list'] });
    expect(await mapFromValues([{ site: 1 }])).toEqual({ faults: ['value 0: a site is a record of fields'] });
  });

  it('is written from the fixtures by the cli\'s map command', async () => {
    const files: Record<string, string> = { 'in.json': JSON.stringify(good) };
    const said: string[] = [];
    const io: Io = { read: (path) => files[path]!, write: (path, text) => { files[path] = text; }, say: (line) => said.push(line) };
    expect(await main(['map', 'in.json', 'map.html'], io)).toBe(0);
    expect(files['map.html']).toBe(golden);
    expect(said).toEqual(['map: wrote map.html']);
    expect(await main(['map', 'in.json', 'x', 'y'], io)).toBe(1);
    files['bad.json'] = '[{"site": 2}]';
    expect(await main(['map', 'bad.json', 'x.html'], io)).toBe(1);
    expect(said.at(-1)).toBe('map: value 0: a site is a record of fields');
  });
});

describe('the states\' outlines', () => {
  it('are one feature for each of the leaf\'s states, from a file in the repository', () => {
    const data = JSON.parse(outlines) as { type: string; features: { properties: { state: string }; geometry: { type: string } }[] };
    expect(data.type).toBe('FeatureCollection');
    expect(data.features.map((feature) => feature.properties.state)).toEqual([...STATES].sort());
    for (const feature of data.features) expect(['Polygon', 'MultiPolygon']).toContain(feature.geometry.type);
  });
});
