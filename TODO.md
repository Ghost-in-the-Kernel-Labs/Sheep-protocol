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

### 0.5 The founding decisions

Check: `theGhost.md` holds Ghost's founding decisions for Sheep Protocol, a decision for each core decision it refuses among them, each with Ghost as its Source. Agents cannot author Ghost's decisions: an agent drafts the questions for Ghost in `docs/HANDOFF.md`, and a builder that reports "waiting on Ghost" has done its job.

### 0.6 Tune-up pass 0

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

## Phase 1: an offer, an answer and a grazing site as data, and one page that shows them

### 1.1 The buy-side offer's type and its check

Check: `src/leaf/` holds the offer's type (who posts it, the good, the quantity, the price, the term) and a function that says in words what is wrong with a malformed one; every field of the offer is a fixed choice or a number, and a test refuses an offer that carries a field of free text (SH-012); `test/unit/` has a test for each field's refusal, red before the function and green after; the contract's invariant for an offer is cited in the code.

### 1.2 The answer's type and its check

Check: `src/leaf/` holds the answer's type (who answers, which offer, how much of it) and its check; a test refuses an answer for more than the offer's quantity and one that names no offer.

### 1.3 The grazing site's type and its check

Check: `src/leaf/` holds the grazing site's type (its name, its state and place, its acres, who to contact) and its check; a test refuses a site with no contact and one outside the country's states.

### 1.4 Invented fixtures, good and broken, and a reader that refuses the broken ones

Check: `test/fixtures/` holds invented offers, answers and sites, no real party's among them, with a broken file for each kind; a reader module, proposed and approved by Ghost before it is written (C-012), returns the good ones and names each broken one's fault; its tests pass.

### 1.5 One page built from the fixtures

Check: a command writes one HTML page from the fixtures, the offers by good and the sites by state, with no dependency at run time; a golden holds the page byte for byte (C-017).

### 1.6 Tune-up pass 1

Check: `docs/when/tune-up.md` followed in full; the metrics table written; the navigation log's "Last review" set.

