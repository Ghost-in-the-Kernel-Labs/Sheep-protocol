-- Planted breaks: a column the leaf lacks, a field with no column, free text in a listing, a missing table, an extra one.
CREATE TABLE offers (
  id INTEGER PRIMARY KEY,
  good TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL CHECK (status IN ('open'))
);

CREATE TABLE extras (
  id INTEGER PRIMARY KEY
);
