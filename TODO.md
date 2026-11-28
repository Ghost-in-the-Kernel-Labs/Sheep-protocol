# TODO: the open items, in order

The roadmap as a chain: items are done in this order, never out of it, and an item that cannot be
done as written stops the chain and goes to Ghost (C-016). Each item's plan is its step in
`docs/ROADMAP.md` §6, by the same number; its check is copied here. A done item moves to
`docs/DONE.md` with its number kept. `test/test_todo.py` holds this file: headings in numeric order
under their phase, the first open item has a check, every phase ends with a tune-up pass (a reopened phase
of at most three new items with a tune-up commit, `docs/when/tune-up.md`), and
nothing is both here and done or done twice. An item that waits on something outside the repository (Ghost's choice
or approval, counsel, another project) carries a `Waits on:` line naming it in words, or one of the two kinds with a
shape for what a session lacks, `Waits on: environment (<host or tool>)` or `Waits on: reference (<what>)`
(`scripts/checks/todo.py`), and moves to the last phase, headed `## Phase W: waiting on Ghost`, keeping its number and adding a `Moved: from Phase N` line; a phase
whose every item waits takes its tune-up pass with it (the pass's `Waits on:` names those items), and the waiting
phase needs no pass of its own. When what it waits on arrives, Ghost moves the item back into the chain. An open
question a later item depends on is copied into that item's text, so the item reads whole where it stands.

## Phase 0: founding

### 0.4 The contract and the leaf module

Check: `docs/CONTRACT.md` renamed and its first invariants written; `docs/modules.json`'s package and modules set; `test/test_contract.py` and `test/test_modules.py` green on the real folders.

### 0.6 Tune-up pass 0

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase 1: an offer, an answer and a grazing site as data, and one page that shows them

### 1.1 The buy-side offer's type and its check

Check: `src/leaf/` holds the offer's type (who posts it, the good, the quantity, the price, the term) and a function that says in words what is wrong with a malformed one; every field of the offer is a fixed choice or a number, and a test refuses an offer that carries a field of free text (SH-012); `test/unit/` has a test for each field's refusal, red before the function and green after; the contract's invariant for an offer is cited in the code.

### 1.2 The answer's type and its check

Check: `src/leaf/` holds the answer's type (who answers, which offer, how much of it) and its check; a test refuses an answer for more than the offer's quantity and one that names no offer.

### 1.3 The site's type and its check

Check: `src/leaf/` holds the site's type (its name, its state and place, its acres, its source as one of the leaf's list of sources, whether it is verified and by which party, and who to contact) and its check; tests refuse a verified site with no contact or no verifying party, a source not in the list, and a site outside the country's states; a site from a public record starts unverified (SH-019).

### 1.4 Invented fixtures, good and broken, and a reader that refuses the broken ones

Check: `test/fixtures/` holds invented offers, answers and sites, no real party's among them, with a broken file for each kind; a function of the leaf takes an unknown value and returns the offer, answer or site it is, or the fault in words; a test reads every fixture through it, the good ones accepted and each broken one refused for its own fault.

### 1.5 One page built from the fixtures

Check: `src/page` builds one HTML page from offers and sites, the offers by good and the sites by state, as a string with no dependency at run time; a command of `src/cli` writes it from the fixtures; a golden holds the page byte for byte (C-017); a test shows that a value with a `<` in a party's name comes out escaped.

### 1.6 Tune-up pass 1

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase 2: the store and the forum's rules, with no server

### 2.1 The store's interface and a store in memory

Check: `src/store` holds one interface for offers, answers, agreements, sites and parties, and a store in memory that keeps it; a test writes each kind and reads it back equal, and reads of an id that was never written return nothing; `src/store` imports `leaf` only (`test/test_modules.py`).

### 2.2 The first migration, and its check

Check: `migrations/0001_initial.sql` creates a table for each kind the store holds; a check in the fast loop, with its planted break, fails when a column is not a field of the leaf's type or a leaf field has no column, and fails when a listing's table (offers, answers) has a column of text that is not a fixed choice (SH-012).

### 2.3 Post

Check: `src/forum` has a function that posts an offer for a party: a test posts a good offer and reads it from the store; an offer from a party the store does not hold is refused, a malformed offer is refused with the leaf's words, and neither writes anything.

### 2.4 Answer

Check: a function answers an open offer for a quantity; tests refuse an answer for more than the offer's open quantity, for an offer that is closed, withdrawn or past its last day, from the offer's own buyer, and from an unknown party; a good answer is read back from the store.

### 2.5 Sign

Check: a function records one party's signature on an answer; when both the buyer and the producer have signed, an agreement is recorded with the offer's and the answer's fields and nothing else, and the offer's open quantity falls by the answer's; a test shows a second signing by the same party changes nothing, a signature from a third party is refused, and an offer whose open quantity reaches nothing is closed.

### 2.6 Withdraw and expiry

Check: a buyer withdraws its own open offer and no other party can; an offer is closed once the day given to the function is past its last day (the function takes the day, it reads no clock); answers not yet signed by both on a withdrawn or expired offer are closed with it; tests for each.

### 2.7 The public view

Check: a function returns every open offer whole, the buyer's name, the good, the quantity still open, the price and the term, in an order fixed by the leaf, and takes no party as an argument (SH-007); a second function returns every verified site and no unverified one (SH-019); tests show a withdrawn, closed or expired offer and an unverified site are in neither, and that two calls on one store are equal.

### 2.8 Tune-up pass 2

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase 3: the Worker, run with no call to Cloudflare

### 3.1 Reading

Check: `src/web` exports a function from a request and a store to a response; tests over the store in memory get the offers page, one offer's page, the sites page and one site's page with status 200 and the pages `src/page` builds, and get 404 for any other path and for an id the store does not hold; no test starts a server or opens a socket.

### 3.2 The forms

Check: the pages for posting an offer and for answering one are forms whose every input is a select of the leaf's choices or a number; a POST with good fields calls the forum's function and redirects to the result; a POST with a field the leaf does not name, with a choice not in the list, or with text where a number belongs is refused with status 400 and writes nothing; a property test posts arbitrary strings into every field and finds none in the store or in any page afterwards (SH-012).

### 3.3 The map

Check: Leaflet is a dependency pinned to an exact version, brought in by `docs/DEPENDENCY-REVIEW.md` with its row in `docs/REVIEWED-VERSIONS.md` (SH-016, C-035); its files are served from the forum's own static assets, copied from the lockfile's package by a command and never fetched from another host; the map page draws the states' outlines and a mark for each verified site, each mark a link to the site's page, and a test shows an unverified site is on neither the map nor the list (SH-019); the outlines come from a file in the repository whose source and licence are a row of §3 before the file lands (public-domain data only); the same sites are on the page as a plain list by state that needs no script; a golden holds the page's HTML and the data the script reads for the fixture sites; a test fails if the page names an address on another host.

### 3.4 The headers

Check: every response carries a Content-Security-Policy that allows no frame and no request to another host; it allows no script at all on every page but the map, and on the map page only scripts from the forum's own address, none inline; the headers that forbid sniffing and framing are on every response; a test reads them on every route of 3.1 to 3.3, and a test fails if any page but the map contains a script element or any page names an address on another host.

### 3.5 The Worker's configuration and its check

Check: `wrangler.jsonc` names one Worker, its static assets folder and one D1 binding, with a placeholder for the database id; a check in the fast loop, with its planted break, fails on an account id, a token, a `vars` entry or a filled database id (SH-013); nothing runs `wrangler`, which is not yet a dependency (Phase 7).

### 3.6 Tune-up pass 3

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase W: waiting on Ghost

### 0.5 The founding decisions

Waits on: Ghost's confirmation of the wording of SH-002 to SH-019 and his answers to the open questions in `docs/HANDOFF.md`
Moved: from Phase 0

Check: `theGhost.md` holds Ghost's founding decisions for Sheep Protocol, a decision for each core decision it refuses among them, each with Ghost as its Source. Agents cannot author Ghost's decisions: an agent drafts the questions for Ghost in `docs/HANDOFF.md`, and a builder that reports "waiting on Ghost" has done its job.
