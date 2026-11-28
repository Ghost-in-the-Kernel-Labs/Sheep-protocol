import { describe, expect, it } from 'vitest';

import { read } from '#sh/leaf/read.js';
import { memoryStore, type Store } from '#sh/store/store.js';
import { MAP_POLICY, PAGE_POLICY, respond } from '#sh/web/web.js';
import good from '../fixtures/forum/good.json' with { type: 'json' };

const DAY = 20_700;

async function fixtures(): Promise<Store> {
  const store = memoryStore();
  for (const value of good) {
    const found = read(value);
    if (found.kind === 'offer') await store.put([{ kind: 'offers', record: { ...found.offer, status: 'open' } }]);
    if (found.kind === 'site') await store.put([{ kind: 'sites', record: found.site }]);
    if (found.kind === 'party') await store.put([{ kind: 'parties', record: found.party }]);
  }
  return store;
}

const PAGES = ['/offers', '/offers/1', '/offers/new', '/offers/1/answer', '/sites', '/sites/1', '/map', '/', '/offers/77'];

/** Every response of the routes of 3.1 to 3.3: each page, a 404, a refused POST (400) and an accepted one (303). */
async function everyResponse(): Promise<[string, Response][]> {
  const store = await fixtures();
  const found: [string, Response][] = [];
  for (const path of PAGES) found.push([path, await respond(new Request(`https://forum.example${path}`), store, DAY)]);
  const post = (path: string, body: Record<string, string>) => respond(new Request(`https://forum.example${path}`, { method: 'POST', body: new URLSearchParams(body) }), store, DAY);
  found.push(['POST /offers (refused)', await post('/offers', { note: 'x' })]);
  found.push(['POST /offers/1/answers (accepted)', await post('/offers/1/answers', { producer: '202', quantity: '1' })]);
  found.push(['POST /nowhere', await post('/nowhere', {})]);
  return found;
}

describe('the headers', () => {
  it('are on every response, the map\'s policy on the map only', async () => {
    const statuses: number[] = [];
    for (const [route, response] of await everyResponse()) {
      statuses.push(response.status);
      expect(response.headers.get('x-content-type-options'), route).toBe('nosniff');
      expect(response.headers.get('x-frame-options'), route).toBe('DENY');
      expect(response.headers.get('referrer-policy'), route).toBe('same-origin');
      expect(response.headers.get('content-security-policy'), route).toBe(route === '/map' ? MAP_POLICY : PAGE_POLICY);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 200, 200, 404, 404, 400, 303, 404]);
  });

  it('allow no frame and no request to another host, and no script but the map\'s own', () => {
    for (const policy of [PAGE_POLICY, MAP_POLICY]) {
      expect(policy).toContain("default-src 'none'");
      expect(policy).toContain("frame-ancestors 'none'");
      expect(policy).not.toMatch(/https?:|\*|'unsafe-inline'|'unsafe-eval'|data:|blob:/);
    }
    expect(PAGE_POLICY).not.toContain('script-src');
    expect(MAP_POLICY).toContain("script-src 'self';");
    expect(PAGE_POLICY).toBe("default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    expect(MAP_POLICY).toBe("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  });

  it('go with pages of which only the map holds a script, none inline, and none names another host', async () => {
    for (const [route, response] of await everyResponse()) {
      const body = await response.text();
      if (route === '/map') {
        expect(body.match(/<script[^>]*>/g)).toEqual(['<script src="/assets/leaflet.js">', '<script src="/assets/map.js">']);
        expect(body).not.toMatch(/<script[^>]*>[^<]/);
      } else {
        expect(body, route).not.toMatch(/<script/i);
      }
      expect(body, route).not.toMatch(/https?:|\/\/[a-z0-9]/i);
      expect(body, route).not.toMatch(/\son[a-z]+=/i);
    }
  });
});
