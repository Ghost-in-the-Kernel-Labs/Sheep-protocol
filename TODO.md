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

## Phase 1: an offer, an answer and a grazing site as data, and one page that shows them

## Phase 2: the store and the forum's rules, with no server

## Phase 3: the Worker, run with no call to Cloudflare

## Phase 4: accounts for buyers and sellers, verified by their own domain

### 4.1 The party's record and the second migration

Check: `src/leaf/party.ts`'s party holds its id, name, email, domain and whether it is verified; a function of the leaf reads an email typed at sign-up into its lower-case address and its domain, or says in words why not (no `@`, more than one, a character outside letters, digits and `. _ % + -` before it, a domain that is not labels of letters, digits and hyphens with a dot), and refuses a domain on the leaf's list of public mail providers (SH-022); tests for each refusal; `migrations/0002_parties.sql` adds the new columns and only adds, and `scripts/checks/migrations.py` reads every migration in order and passes on it; the fixtures' parties carry invented domains under `.example` only (P-15).

### 4.2 Sign-up

Check: `src/forum` has `signUp(store, outbox, fields, now)`: a good name and email are stored as an unverified party, and one message goes to the outbox, to that address, holding a link with a token of 32 random bytes; the store keeps only the token's SHA-256 and the moment it expires, 24 hours after `now`; a public provider's address, an address already held, or a malformed field is refused in words and neither stores nor sends; the outbox is an interface of `src/forum` with a version in memory the tests read; nothing reads a clock.

### 4.3 Verification, and nothing done unverified

Check: `verify(store, token, now)` marks the token's party verified and spends the token; a token unknown, spent or past its moment is refused and changes nothing; `post`, `answer`, `sign` and `withdraw` refuse a party that is not verified, in words, writing nothing (SH-019); a test for each.

### 4.4 Signing in and a session

Check: `signIn(store, outbox, email, now)` sends a verified party a link with a fresh token (an unverified or unknown address gets the same answer and no mail, so the answer says nothing of who is held); following it opens a session whose token, 32 random bytes, is set as a cookie (`HttpOnly; Secure; SameSite=Lax; Path=/`) and kept by its SHA-256 with an expiry 30 days on; `signOut` ends it; the Worker's routes for signing up, verifying, signing in and out are tested through `respond` with a store and an outbox in memory, each refusal a 400 that names nothing the request sent.

### 4.5 Acting as the account

Check: the forms for posting and answering have no party field; a POST takes its party from the session and is refused with 403 when there is none, and with 403 when its `Origin` is another host's; signing an answer and withdrawing an offer are forms of the offer's page for its own parties only; every page that shows a party's name shows its domain beside it; the property test of 3.2 holds, with the session's cookie sent; `docs/HANDOFF.md`'s "Before anything is deployed" note is removed.

### 4.6 Tune-up pass 4

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase W: waiting on Ghost

### 0.5 The founding decisions

Waits on: Ghost's confirmation of the wording of SH-002 to SH-019 and his answers to the open questions in `docs/HANDOFF.md`
Moved: from Phase 0

Check: `theGhost.md` holds Ghost's founding decisions for Sheep Protocol, a decision for each core decision it refuses among them, each with Ghost as its Source. Agents cannot author Ghost's decisions: an agent drafts the questions for Ghost in `docs/HANDOFF.md`, and a builder that reports "waiting on Ghost" has done its job.
