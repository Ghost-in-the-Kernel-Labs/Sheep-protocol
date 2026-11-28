-- The first migration (TODO 2.2): a table for each kind the store holds, its columns the leaf's fields
-- (src/leaf/stored.ts, STORED_FIELDS), held by scripts/checks/migrations.py. Migrations only add (SH-014).

CREATE TABLE parties (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE offers (
  id INTEGER PRIMARY KEY,
  buyer INTEGER NOT NULL REFERENCES parties (id),
  good TEXT NOT NULL CHECK (good IN ('lamb', 'wool')),
  unit TEXT NOT NULL CHECK (unit IN ('head', 'pound')),
  quantity INTEGER NOT NULL,
  priceCents INTEGER NOT NULL,
  termMonths INTEGER NOT NULL CHECK (termMonths IN (1, 3, 6, 12, 24, 36, 60)),
  lastDay INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'closed', 'withdrawn'))
);

CREATE TABLE answers (
  id INTEGER PRIMARY KEY,
  offer INTEGER NOT NULL REFERENCES offers (id),
  producer INTEGER NOT NULL REFERENCES parties (id),
  quantity INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'agreed', 'closed')),
  buyerSigned INTEGER NOT NULL CHECK (buyerSigned IN (0, 1)),
  producerSigned INTEGER NOT NULL CHECK (producerSigned IN (0, 1))
);

CREATE TABLE agreements (
  id INTEGER PRIMARY KEY,
  offer INTEGER NOT NULL REFERENCES offers (id),
  answer INTEGER NOT NULL UNIQUE REFERENCES answers (id),
  buyer INTEGER NOT NULL REFERENCES parties (id),
  producer INTEGER NOT NULL REFERENCES parties (id),
  good TEXT NOT NULL CHECK (good IN ('lamb', 'wool')),
  unit TEXT NOT NULL CHECK (unit IN ('head', 'pound')),
  quantity INTEGER NOT NULL,
  priceCents INTEGER NOT NULL,
  termMonths INTEGER NOT NULL CHECK (termMonths IN (1, 3, 6, 12, 24, 36, 60))
);

CREATE TABLE sites (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  latitude INTEGER NOT NULL,
  longitude INTEGER NOT NULL,
  acres INTEGER NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('operator', 'uspvdb')),
  verified INTEGER NOT NULL CHECK (verified IN (0, 1)),
  verifiedBy INTEGER REFERENCES parties (id),
  contact INTEGER REFERENCES parties (id)
);
