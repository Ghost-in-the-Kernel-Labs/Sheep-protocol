# Done: finished items of TODO.md, numbers kept

An item moves here from `TODO.md` when its check passes, keeping its number because other documents
cite it. Each line: the item, the date, the journal entries, and its check with a tick.

## Phase 0: founding

### 0.1 This project's ghost, named

Done 2026-11-27 (J-003). Check: `docs/GHOST-IN-THE-KERNEL.md`'s "This project's ghost" section replaced by Sheep Protocol's; the STAMP comment gone; committed by `scripts/commit.sh --docs-only` with every staged path under `docs/` (the gate refuses at the stack until 0.2), so the item's move from `TODO.md` to `docs/DONE.md` rides in 0.2's commit. ✓ (landed after 0.2, through the gate, with the founding decisions it cites; the wording is the agent's, for Ghost to confirm)

### 0.2 The stack wired

Done 2026-11-27 (J-002). Check: `stacks/typescript/gate.sh` runs green under its image, mutation included, so `scripts/gate.sh` passes and records the tree; `stacks/typescript/PRESENT` present; its STAMP markers gone; each pin of the founding lockfile and image has its `unreviewed baseline` row in `docs/REVIEWED-VERSIONS.md` (`python3 -I scripts/checks/dependency_review.py --baseline J-nnn` prints them; `docs/DEPENDENCY-REVIEW.md`, "The record"); the first commit through the gate lands, carrying 0.1's move to `docs/DONE.md`. ✓ (the TypeScript stack pins no image; landed before 0.1, as in Cyberline Language)

### 0.3 The roadmap and TODO filled

Done 2026-11-27 (J-004). Check: `docs/ROADMAP.md` §1 to §6 written for Sheep Protocol (its STAMP line gone, Phase 1 planned in §6) and `TODO.md` holds Phase 1's items in order, each with its Check line, ending with its tune-up pass. ✓ (Phase 1 is the agent's draft, for Ghost to order)

### 0.4 The contract and the leaf module

Done 2026-11-28 (J-011). Check: `docs/CONTRACT.md` renamed and its first invariants written; `docs/modules.json`'s package and modules set; `test/test_contract.py` and `test/test_modules.py` green on the real folders. ✓ (the contract is `docs/FORUM.md`, prefix FOR; FOR-04 to FOR-09 from SH-003 to SH-019, held one way until 1.1 to 1.3 cite them)

### 0.6 Tune-up pass 0

Done 2026-11-28 (J-012). Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set. ✓ (fast loop 25.8 s, gate 0.5 min; the core update not walked: Ghost-Core could not be read, a question for Ghost)

## Phase 1: an offer, an answer and a grazing site as data, and one page that shows them

### 1.1 The buy-side offer's type and its check

Done 2026-11-28 (J-013). Check: `src/leaf/` holds the offer's type (who posts it, the good, the quantity, the price, the term) and a function that says in words what is wrong with a malformed one; every field of the offer is a fixed choice or a number, and a test refuses an offer that carries a field of free text (SH-012); `test/unit/` has a test for each field's refusal, red before the function and green after; the contract's invariant for an offer is cited in the code. ✓ (the fields beyond the check's five are unit, id and lastDay; the ranges are the agent's, for Ghost)

### 1.2 The answer's type and its check

Done 2026-11-28 (J-014). Check: `src/leaf/` holds the answer's type (who answers, which offer, how much of it) and its check; a test refuses an answer for more than the offer's quantity and one that names no offer. ✓

### 1.3 The site's type and its check

Done 2026-11-28 (J-015). Check: `src/leaf/` holds the site's type (its name, its state and place, its acres, its source as one of the leaf's list of sources, whether it is verified and by which party, and who to contact) and its check; tests refuse a verified site with no contact or no verifying party, a source not in the list, and a site outside the country's states; a site from a public record starts unverified (SH-019). ✓ (the name is a short plain name and the contact a party's id, defaults until question 12 is answered)

### 1.4 Invented fixtures, good and broken, and a reader that refuses the broken ones

Done 2026-11-28 (J-016). Check: `test/fixtures/` holds invented offers, answers and sites, no real party's among them, with a broken file for each kind; a function of the leaf takes an unknown value and returns the offer, answer or site it is, or the fault in words; a test reads every fixture through it, the good ones accepted and each broken one refused for its own fault. ✓

### 1.5 One page built from the fixtures

Done 2026-11-28 (J-017). Check: `src/page` builds one HTML page from offers and sites, the offers by good and the sites by state, as a string with no dependency at run time; a command of `src/cli` writes it from the fixtures; a golden holds the page byte for byte (C-017); a test shows that a value with a `<` in a party's name comes out escaped. ✓ (a party type added to the leaf for the names; `npm run page` writes the golden)

### 1.6 Tune-up pass 1

Done 2026-11-28 (J-018). Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set. ✓ (fast loop 26.4 s, gate 0.48 min warm and 2.27 min cold; the core update still waits on Ghost-Core being readable)

## Phase 2: the store and the forum's rules, with no server

### 2.1 The store's interface and a store in memory

Done 2026-11-28 (J-020). Check: `src/store` holds one interface for offers, answers, agreements, sites and parties, and a store in memory that keeps it; a test writes each kind and reads it back equal, and reads of an id that was never written return nothing; `src/store` imports `leaf` only (`test/test_modules.py`). ✓

### 2.2 The first migration, and its check

Done 2026-11-28 (J-021). Check: `migrations/0001_initial.sql` creates a table for each kind the store holds; a check in the fast loop, with its planted break, fails when a column is not a field of the leaf's type or a leaf field has no column, and fails when a listing's table (offers, answers) has a column of text that is not a fixed choice (SH-012). ✓

### 2.3 Post

Done 2026-11-28 (J-022). Check: `src/forum` has a function that posts an offer for a party: a test posts a good offer and reads it from the store; an offer from a party the store does not hold is refused, a malformed offer is refused with the leaf's words, and neither writes anything. ✓

### 2.4 Answer

Done 2026-11-28 (J-023). Check: a function answers an open offer for a quantity; tests refuse an answer for more than the offer's open quantity, for an offer that is closed, withdrawn or past its last day, from the offer's own buyer, and from an unknown party; a good answer is read back from the store. ✓

### 2.5 Sign

Done 2026-11-28 (J-024). Check: a function records one party's signature on an answer; when both the buyer and the producer have signed, an agreement is recorded with the offer's and the answer's fields and nothing else, and the offer's open quantity falls by the answer's; a test shows a second signing by the same party changes nothing, a signature from a third party is refused, and an offer whose open quantity reaches nothing is closed. ✓

### 2.6 Withdraw and expiry

Done 2026-11-28 (J-025). Check: a buyer withdraws its own open offer and no other party can; an offer is closed once the day given to the function is past its last day (the function takes the day, it reads no clock); answers not yet signed by both on a withdrawn or expired offer are closed with it; tests for each. ✓

### 2.7 The public view

Done 2026-11-28 (J-026). Check: a function returns every open offer whole, the buyer's name, the good, the quantity still open, the price and the term, in an order fixed by the leaf, and takes no party as an argument (SH-007); a second function returns every verified site and no unverified one (SH-019); tests show a withdrawn, closed or expired offer and an unverified site are in neither, and that two calls on one store are equal. ✓ (the view takes the day, so an offer past its last day is not shown before expire runs)

### 2.8 Tune-up pass 2

Done 2026-11-28 (J-027). Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set. ✓ (fast loop 22.0 s, gate 0.42 min warm and cold, mutation now nightly; the core update still waits on Ghost-Core being readable)

## Phase 3: the Worker, run with no call to Cloudflare

### 3.1 Reading

Done 2026-11-28 (J-028). Check: `src/web` exports a function from a request and a store to a response; tests over the store in memory get the offers page, one offer's page, the sites page and one site's page with status 200 and the pages `src/page` builds, and get 404 for any other path and for an id the store does not hold; no test starts a server or opens a socket. ✓ (the store's type reaches web through forum; respond takes the day)

### 3.2 The forms

Done 2026-11-28 (J-029). Check: the pages for posting an offer and for answering one are forms whose every input is a select of the leaf's choices or a number; a POST with good fields calls the forum's function and redirects to the result; a POST with a field the leaf does not name, with a choice not in the list, or with text where a number belongs is refused with status 400 and writes nothing; a property test posts arbitrary strings into every field and finds none in the store or in any page afterwards (SH-012). ✓ (the party is a form field until Phase 4's accounts; not to be deployed so)

### 3.3 The map

Done 2026-11-28 (J-031). Check: Leaflet is a dependency pinned to an exact version, brought in by `docs/DEPENDENCY-REVIEW.md` with its row in `docs/REVIEWED-VERSIONS.md` (SH-016, C-035); its files are served from the forum's own static assets, copied from the lockfile's package by a command and never fetched from another host; the map page draws the states' outlines and a mark for each verified site, each mark a link to the site's page, and a test shows an unverified site is on neither the map nor the list (SH-019); the outlines come from a file in the repository whose source and licence are a row of §3 before the file lands (public-domain data only); the same sites are on the page as a plain list by state that needs no script; a golden holds the page's HTML and the data the script reads for the fixture sites; a test fails if the page names an address on another host. ✓ (Leaflet 1.9.4 at Ghost's word (SH-021); outlines from Natural Earth, public domain (F-09))

### 3.4 The headers

Done 2026-11-28 (J-032). Check: every response carries a Content-Security-Policy that allows no frame and no request to another host; it allows no script at all on every page but the map, and on the map page only scripts from the forum's own address, none inline; the headers that forbid sniffing and framing are on every response; a test reads them on every route of 3.1 to 3.3, and a test fails if any page but the map contains a script element or any page names an address on another host. ✓

### 3.5 The Worker's configuration and its check

Done 2026-11-28 (J-033). Check: `wrangler.jsonc` names one Worker, its static assets folder and one D1 binding, with a placeholder for the database id; a check in the fast loop, with its planted break, fails on an account id, a token, a `vars` entry or a filled database id (SH-013); nothing runs `wrangler`, which is not yet a dependency (Phase 7). ✓

### 3.6 Tune-up pass 3

Done 2026-11-28 (J-034). Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set. ✓ (fast loop 14.6 s, gate 0.47 min warm and 0.48 cold, the cold nightly run 5 min with no survivor; the core update still waits on Ghost-Core being readable)
