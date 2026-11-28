import { describe, expect, it } from 'vitest';

import { GOODS } from '#sh/leaf/good.js';
import { TERM_MONTHS } from '#sh/leaf/offer.js';
import { STORED_KINDS } from '#sh/leaf/stored.js';
import { answerForm, offerForm, refusedPage } from '#sh/page/page.js';
import { memoryStore, type Store } from '#sh/store/store.js';
import { respond } from '#sh/web/web.js';

const DAY = 100;
const offerFields = { buyer: '101', good: 'wool', unit: 'pound', quantity: '5000', priceCents: '350', termMonths: '12', lastDay: '200' };

async function market(): Promise<Store> {
  const store = memoryStore();
  await store.put([
    { kind: 'parties', record: { id: 101, name: 'Larkspur Woolen Mill' } },
    { kind: 'parties', record: { id: 201, name: 'Hollow Creek Farm' } },
  ]);
  return store;
}

function send(store: Store, path: string, fields: Record<string, string> | [string, string][]): Promise<Response> {
  const body = new URLSearchParams(fields);
  return respond(new Request(`https://forum.example${path}`, { method: 'POST', body }), store, DAY);
}

const get = (store: Store, path: string) => respond(new Request(`https://forum.example${path}`), store, DAY);

/** Everything the store holds, as text. */
async function everything(store: Store): Promise<string> {
  return JSON.stringify(await Promise.all(STORED_KINDS.map((kind) => store.all(kind))));
}

describe('the forms', () => {
  it('ask for every input as a select of the leaf\'s choices or a number', async () => {
    const form = offerForm();
    const inputs = form.match(/<(input|select)[^>]*>/g)!;
    expect(inputs).toHaveLength(7);
    for (const input of inputs) expect(input.startsWith('<select') || input.includes('type="number"'), input).toBe(true);
    expect(form).not.toMatch(/<textarea|type="text"/);
    for (const good of GOODS) expect(form).toContain(`<option value="${good}">${good}</option>`);
    for (const term of TERM_MONTHS) expect(form).toContain(`<option value="${term}">${term}</option>`);
    expect(form).toContain('<option value="head">head</option><option value="pound">pound</option></select>');
    expect(form).toContain('<form method="post" action="/offers">');
    expect(form).toContain('<input type="number" name="quantity" min="1" max="1000000" step="1" required>');
    const answer = answerForm({ id: 4, buyer: 101, good: 'wool', unit: 'pound', quantity: 300, priceCents: 1, termMonths: 1, lastDay: 1 }, new Map());
    const answerInputs = answer.match(/<(input|select|textarea)[^>]*>/g)!;
    expect(answerInputs).toEqual([
      '<input type="number" name="producer" min="1" max="9007199254740991" step="1" required>',
      '<input type="number" name="quantity" min="1" max="300" step="1" required>',
    ]);
    expect(answer).toContain('<form method="post" action="/offers/4/answers">');
    expect(answer.split('\n').slice(9, -3)).toEqual([
      '<p>party 101 buys 300 pounds at $0.01 a pound, delivered over 1 month; open until 1970-01-02</p>',
      '<form method="post" action="/offers/4/answers">',
      '<label>Producer (party id) <input type="number" name="producer" min="1" max="9007199254740991" step="1" required></label>',
      '<label>Quantity, by the pound <input type="number" name="quantity" min="1" max="300" step="1" required></label>',
      '<button>Answer</button>', '</form>',
    ]);
    expect(answer).toContain('<title>Answer offer 4 · Sheep Protocol</title>');
    expect(form).toContain('<title>Post an offer · Sheep Protocol</title>');
    expect(form.split('\n').slice(9, -3)).toEqual([
      '<form method="post" action="/offers">',
      '<label>Buyer (party id) <input type="number" name="buyer" min="1" max="9007199254740991" step="1" required></label>',
      '<label>Good <select name="good" required><option value="lamb">lamb</option><option value="wool">wool</option></select></label>',
      '<label>Unit <select name="unit" required><option value="head">head</option><option value="pound">pound</option></select></label>',
      '<label>Quantity <input type="number" name="quantity" min="1" max="1000000" step="1" required></label>',
      '<label>Price of one unit, in cents <input type="number" name="priceCents" min="1" max="10000000" step="1" required></label>',
      '<label>Term, in months <select name="termMonths" required><option value="1">1</option><option value="3">3</option><option value="6">6</option><option value="12">12</option><option value="24">24</option><option value="36">36</option><option value="60">60</option></select></label>',
      '<label>Last day, as a day number <input type="number" name="lastDay" min="0" max="100000" step="1" required></label>',
      '<button>Post</button>', '</form>',
    ]);
  });

  it('are served at /offers/new and /offers/<id>/answer, the second for a standing offer only', async () => {
    const store = await market();
    const form = await get(store, '/offers/new');
    expect(form.status).toBe(200);
    expect(await form.text()).toBe(offerForm());
    expect((await get(store, '/offers/1/answer')).status).toBe(404);
    await send(store, '/offers', offerFields);
    const answering = await get(store, '/offers/1/answer');
    expect(answering.status).toBe(200);
    expect(await answering.text()).toContain('<form method="post" action="/offers/1/answers">');
    expect(await (await get(store, '/offers/1')).text()).toContain('<a href="/offers/1/answer">Answer this offer</a>');
    expect(await (await get(store, '/offers')).text()).toContain('<a href="/offers/new">Post an offer</a>');
  });

  it('post an offer with good fields and redirect to it', async () => {
    const store = await market();
    const response = await send(store, '/offers', offerFields);
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/offers/1');
    expect(await store.get('offers', 1)).toEqual({ id: 1, buyer: 101, good: 'wool', unit: 'pound', quantity: 5000, priceCents: 350, termMonths: 12, lastDay: 200, status: 'open' });
  });

  it('answer an offer with good fields and redirect to the offer', async () => {
    const store = await market();
    await send(store, '/offers', offerFields);
    await send(store, '/offers', offerFields);
    const response = await send(store, '/offers/2/answers', { producer: '201', quantity: '2000' });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/offers/2');
    expect(await store.get('answers', 1)).toEqual({ id: 1, offer: 2, producer: 201, quantity: 2000, status: 'open', buyerSigned: false, producerSigned: false });
  });

  it('refuse with 400 a field the leaf does not name, a choice not on the list and text where a number belongs, writing nothing', async () => {
    const cases: [Record<string, string> | [string, string][], string[]][] = [
      [{ ...offerFields, note: 'call me' }, ['a field the forum does not name was sent']],
      [{ ...offerFields, good: 'goat' }, ['good is not one of the goods']],
      [{ ...offerFields, quantity: 'five thousand' }, ['quantity is not a whole number']],
      [{ ...offerFields, priceCents: '3.50' }, ['priceCents is not a whole number']],
      [{ ...offerFields, buyer: '-1' }, ['buyer is not a whole number']],
      [[...Object.entries(offerFields), ['good', 'lamb']], ['good was sent more than once']],
      [{ ...offerFields, buyer: '999' }, ['party 999 is not a party the forum holds']],
    ];
    for (const [fields, faults] of cases) {
      const store = await market();
      const response = await send(store, '/offers', fields);
      expect(response.status, faults[0]).toBe(400);
      expect(await response.text()).toBe(refusedPage(faults));
      expect(await store.all('offers')).toEqual([]);
    }
  });

  it('answer an offer whose id has several digits', async () => {
    const store = await market();
    await store.put([{ kind: 'offers', record: { id: 12, buyer: 101, good: 'wool', unit: 'pound', quantity: 50, priceCents: 1, termMonths: 1, lastDay: 200, status: 'open' } }]);
    const response = await send(store, '/offers/12/answers', { producer: '201', quantity: '5' });
    expect(response.headers.get('location')).toBe('/offers/12');
  });

  it('refuse an answer to an offer not held, or with an offer named in its fields', async () => {
    const store = await market();
    await send(store, '/offers', offerFields);
    expect((await send(store, '/offers/7/answers', { producer: '201', quantity: '1' })).status).toBe(400);
    expect((await send(store, '/offers/1/answers', { producer: '201', quantity: '1', offer: '2' })).status).toBe(400);
    expect((await send(store, '/offers/1/answers', { producer: '201', quantity: '9000' })).status).toBe(400);
    expect(await store.all('answers')).toEqual([]);
  });

  it('refuse a body that is not a form, and a file where text belongs', async () => {
    const store = await market();
    const json = await respond(new Request('https://forum.example/offers', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } }), store, DAY);
    expect(json.status).toBe(400);
    expect(await json.text()).toBe(refusedPage(['the request is not a form']));
    const body = new FormData();
    for (const [name, value] of Object.entries(offerFields)) body.append(name, value);
    body.set('quantity', new Blob(['5000']), 'q.txt');
    const file = await respond(new Request('https://forum.example/offers', { method: 'POST', body }), store, DAY);
    expect(await file.text()).toBe(refusedPage(['quantity is not text']));
    expect(await store.all('offers')).toEqual([]);
  });

  it('take a POST nowhere else', async () => {
    const store = await market();
    for (const path of ['/sites', '/offers/1', '/offers/answers', '/offers/0/answers', '/offers/x/answers', '/offers/new', '/offers/1/answersx', '/x/offers/1/answers', '/offers/1/answers/', '/offersx']) {
      expect((await send(store, path, offerFields)).status, path).toBe(404);
    }
    expect(await store.all('offers')).toEqual([]);
  });
});

/** A string generator from a seed: the same seed gives the same strings. */
function strings(seed: number, count: number): string[] {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 <>&"\'/=;:%#é漢🐑\\n\\t';
  let state = seed;
  const next = () => (state = (state * 1_103_515_245 + 12_345) % 2_147_483_648);
  return Array.from({ length: count }, () => {
    const length = 6 + (next() % 20);
    const body = Array.from({ length }, () => alphabet[next() % alphabet.length]).join('');
    return `${body}~${'<&é漢'[next() % 4]}`;
  });
}

describe('arbitrary strings posted into every field', () => {
  it('are found in neither the store nor any page afterwards', async () => {
    const store = await market();
    await send(store, '/offers', offerFields);
    const posted = strings(20_261_128, 200);
    for (const [at, text] of posted.entries()) {
      const field = Object.keys(offerFields)[at % 7]!;
      const responses = [
        await send(store, '/offers', { ...offerFields, [field]: text }),
        await send(store, '/offers', { ...offerFields, [text]: '1' }),
        await send(store, '/offers/1/answers', { producer: '201', quantity: at % 2 === 0 ? text : '1', ...(at % 2 === 1 ? { producer: text } : {}) }),
      ];
      for (const response of responses) {
        expect(response.status).toBe(400);
        expect(await response.text()).not.toContain(text);
      }
    }
    const held = await everything(store);
    const pages = await Promise.all(['/offers', '/offers/1', '/offers/1/answer', '/sites', '/offers/new'].map(async (path) => (await get(store, path)).text()));
    for (const text of posted) {
      expect(held).not.toContain(text);
      for (const page of pages) expect(page).not.toContain(text);
    }
    expect(await store.all('offers')).toHaveLength(1);
    expect(await store.all('answers')).toEqual([]);
  });
});
