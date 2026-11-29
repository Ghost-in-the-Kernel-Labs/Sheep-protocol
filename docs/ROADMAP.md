# Roadmap: the plan, not the decision log

A plan, in phases. Each phase's steps are items with a check that fails before the work and passes
after; each phase ends with a numbered tune-up pass (C-024). When a phase is built, its section
shrinks to a ten-line header and the decisions it produced live in `theGhost.md`. `TODO.md` is this
plan as a chain: the open items, in order, with the checks copied; `docs/DONE.md` is what is
finished.

## 1. The product in three sentences

Sheep Protocol is a matching forum: a known business posts a buy-side offer for lamb, wool or another sheep good
(what, how much, at what price, for how long), and a producer answers it, so the two form an offtake agreement
(SH-003). Beside the offers is a public map of the places that pay a grazier to graze sheep, solar sites first, each
with who to contact (SH-005). There is no cryptocurrency, and every party is a known entity (SH-004). Every offer is public whole, its price
included (SH-007), and is made of fixed choices and numbers with no free text (SH-012); once the two sign, the agreement is their own contract and leaves the forum (SH-008). It is free to every party (SH-010).

**The thesis to hold:** demand written down before the supply exists lets a person start the business that meets
it. **The thesis to refuse:** that a market needs strangers, escrow and a token to make an offer worth acting on; here
a name does that work.

## 2. Principles

The core's principles, copied from Ghost-Core when this project was stamped; add this project's own below them.

- **P-01 The check before the thing it checks.** Every document arrives with its check and the
  check's planted break, in the same commit (C-003, C-013).
- **P-02 A refactor changes no result.** Every test green before and after, every generated file
  identical (C-017).
- **P-03 Findings before claims.** What a check proves about a parent or a practice is a row in
  `docs/FINDINGS.md` before it is a sentence anywhere else (C-014).
- **P-04 One shape until proven.** One check framework, one test runner, one fast loop; a second
  arrives when the first has failed a stated test (C-002).
- **P-05 Numbered decisions, test-checked supersession** (C-008).
- **P-06 Plans shrink into decisions.** A built phase becomes a ten-line header.
- **P-07 The routing table is the front door** (C-020, C-021).
- **P-08 One canonical word per concept, from the first file** (C-011).
- **P-09 Ratchets only where there is debt** (C-023).
- **P-10 Proven by a run, not on paper.** "Done" never means "on paper" (C-004).
- **P-11 The agent's environment is a first-class deliverable**, funded at one commit in twenty-five and a pass at every phase's end (C-022, C-024, C-048).
- **P-12 Cloud-primary.** Nothing requires the maintainer's own machine (AGT-01).
- **P-13 CI minutes are spent by hand** (C-032).
- **P-14 Core checks run with nothing installed.** Python 3 standard library, `-I` (C-022).
- **P-15 Nothing a party gave is in the repository.** A real offer, a real answer and a real site's contact are a party's own; the repository holds invented fixtures only (C-033).


## 3. Settled facts

| Id | Fact | Source | Implication |
| --- | --- | --- | --- |
| F-01 | The 2024 census of solar grazing, by NREL and the American Solar Grazing Association, counted about 113,050 sheep on 129,000 acres across more than 500 solar sites. | as reported at https://gcn.com/?p=19955 (read 2026-11-27) | Paid grazing exists at scale; the map has sites to show (SH-005). |
| F-02 | The American Solar Grazing Association gives its corporate members a solar grazing map, a list of certified graziers, and the ability to post their sites and requests for proposals. | its membership flyer, https://solargrazing.org/wp-content/uploads/2026/03/ASGA-Corporaet-Membership-Flyer-Spring-26.pdf (read 2026-11-27) | A map exists behind a membership; what this one adds is a question for Ghost (`docs/HANDOFF.md`, questions 4 and 8). |
| F-03 | US wool is priced from the Australian Wool Exchange: USDA's weekly review gives 75 to 85 percent of the Australian price as the estimated value of clean domestic wool, and some weeks reports no confirmed domestic trade. | USDA AMS, National Wool Review, https://www.ams.usda.gov/mnreports/ams_2911.pdf (read 2026-11-27) | A wool producer has no domestic forward price to plan on; an offer with a price and a term is new information (SH-003). |
| F-04 | Lambs are sold to packers by negotiation or by formula, where the lambs are committed and the price is set later; mandatory price reporting covers packers that slaughter 35,000 head or more a year. | USDA AMS, Live Lamb and Lamb Meat Reporting, https://www.ams.usda.gov/sites/default/files/media/LMRLiveLambandLambMeatReporting.pdf (read 2026-11-27) | The buyers are few and the price is often unknown at commitment; an offer states it first (SH-003). |
| F-05 | In June 2026 posts on social media claimed that listings on Vinted, a second-hand marketplace, were coded advertisements for children: toys at prices in the thousands with an age, a height and a temperament in the description. French police opened an inquiry; Vinted, German police and a fact-checker reported no credible case, and Vinted removed listings it said were faked to feed the claim. | Vinted's statement of 2026-06-30, https://company.vinted.com/newsroom/child-safety-statement; Euronews, https://www.euronews.com/my-europe/2026/07/02/whats-behind-the-viral-claims-of-child-trafficking-on-vinted (read 2026-11-27) | Whether or not a child was ever sold, free text and a free price were the channel for the listings and for the fakes; a listing of fixed choices has neither a description to code nor one to fake (SH-012). |
| F-06 | Cloudflare recommends a Worker with static assets for a new project; requests for static assets are free and unlimited, requests that run the Worker's code are billed by the Workers plan, and D1 can be read from that code. | Cloudflare's documentation, https://developers.cloudflare.com/workers/static-assets/billing-and-limitations and https://developers.cloudflare.com/workers/static-assets/migrate-from-pages/ (read 2026-11-27) | One Worker with static assets and D1, not Pages (SH-014); pages that only show are worth serving as files. |
| F-07 | The United States Large-Scale Solar Photovoltaic Database, by the US Geological Survey and Lawrence Berkeley National Laboratory, gives the location and array boundary of US ground-mounted solar facilities of 1 megawatt or more, with attributes such as area and first year of operation; version 4.0 is dated April 2026 and is free to download. It does not say whether a site is grazed. | USGS, https://www.usgs.gov/data/united-states-large-scale-solar-photovoltaic-database-ver-40-april-2026 and https://energy.usgs.gov/uspvdb/data (read 2026-11-27) | A public source for where the solar sites are (SH-019); it cannot say a site pays for grazing, so its sites are leads, held unseen until an operator verifies them. Its licence is confirmed from its metadata before the first load. |
| F-08 | Leaflet is a JavaScript map library under the BSD-2-Clause licence with no dependencies; it draws markers, polygons and GeoJSON as well as tile layers; its stable version is 1.9.4, of May 2023, with a 2.0 in development. It supplies no map imagery of its own: tiles come from a service the page chooses. | https://leafletjs.com/ and https://npmjs.com/package/leaflet (read 2026-11-27) | The map library of SH-016; outlines and markers need no tile service, so the map can ask no other host for anything. |
| F-09 | Natural Earth's 1:110m admin-1 states and provinces, as GeoJSON in its own repository, holds the outlines of the fifty states and DC; Natural Earth's data is in the public domain. | https://www.naturalearthdata.com/about/terms-of-use/ and https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_1_states_provinces.geojson (read 2026-11-28) | The map's ground (SH-016, SH-021): `data/states.geojson`, trimmed to each state's postal code and coordinates to three decimals. |

## 4. What is deliberately not built

- **No cryptocurrency, no token, no escrow in one** (SH-004).
- **No anonymous party**: an offer or an answer without a known entity behind it does not exist (SH-004).
- **None of Product-Market's code, escrow or assets** (SH-006).
- **No offer, or part of one, shown only to some**: no members' prices, no paid view (SH-007).
- **Nothing after the signature**: the forum holds no money, carries out no agreement and judges none (SH-008).
- **No free text in a listing**: no description, no title, no note (SH-012).
- **No goods but sheep goods** (SH-011).
- **No fee and no paid plan** (SH-010).
- **No front-end framework, and no script a reader must run** (SH-014): the map's library is the one script served, and the sites are also a plain list (SH-016).
- **No file, script or tile from another host** until a decision names one (SH-016).
- **Nothing unverified shown**: no party that acts and no site on the map that has not been verified (SH-019).
- **No act without an account**: posting, answering, signing and listing a site are a party's own account's (SH-018).
- **No call to Cloudflare from an agent's session** (SH-013).
- **No real party's data in the repository**: fixtures are invented (P-15, C-033).

## 5. The meta-architecture

The core's table, copied from Ghost-Core when this project was stamped; add this project's contract and modules.

| Document | What it holds | Test |
| --- | --- | --- |
| `CLAUDE.md` | the routing table, the when list, the binding rules | `test/test_claude_md.py` (words, rows, pointers) |
| `theGhost.md` | the decisions | `test/test_ghost.py` |
| `docs/GLOSSARY.md` | the words | `test/test_glossary.py` |
| `docs/journal/` | what happened | `test/test_journal.py` |
| `TODO.md`, `docs/DONE.md`, this file | the plan as a chain | `test/test_todo.py` |
| `docs/HANDOFF.md` | what waits on whom | `test/test_journal.py` (open conflicts), `test/test_registers.py` (raised escalations) |
| `docs/FINDINGS.md`, `docs/ESCALATIONS.md` | the registers | `test/test_registers.py` |
| `docs/NAVIGATION-LOG.md` | the debriefs and the last review | `test/test_navigation.py` |
| `docs/AGENT.md` | the environment contract and the metrics | `test/test_metrics.py` |
| `docs/FORUM.md`, `docs/modules.json` | the kernel contract and the import graph: `leaf`, `page`, `store`, `forum`, `web`, `project`, `cli` (SH-015) | `test/test_contract.py`, `test/test_modules.py` |
| `docs/when/*.md`, `docs/paths/*.md` | what to do in a situation; a workpath's rows | `test/test_pointers.py` |
| `docs/SUPPLY-CHAIN.md` | the baseline and where this repository stands | `test/test_supply_chain.py` |


## 6. Phases

### Phase 0: founding

- 0.1 this project's ghost, named (a `--docs-only` commit: the gate refuses at the stack until 0.2)
- 0.2 the stack wired, so the gate can pass and the first gated commit lands
- 0.3 the roadmap and TODO filled: §1 to §6 and Phase 1's items
- 0.4 the contract and the leaf module
- 0.5 the founding decisions, Ghost's (agents cannot author Ghost's decisions; a builder that reports "waiting on Ghost" has done its job)
- 0.6 Tune-up pass 0

### How an agent follows this plan

`TODO.md` is the chain: take its first open item, read the decisions it cites, write the test its check names and
see it fail, build until it passes, land it (`CLAUDE.md`, Commands), move the item to `docs/DONE.md`. One item, one
landing. An item's module is already approved (SH-015); a module or a dependency not named there is a proposal that
stops and goes to Ghost. Where an item meets a question still open in `docs/HANDOFF.md`, it builds the smallest thing
every answer shares and leaves the rest to the answer. Nothing in Phases 1 to 3 needs Cloudflare, a network or a
real party's data.

### Phase 1: an offer, an answer and a grazing site as data, and one page that shows them

What the phase proves: the three things the product is made of can be written down, checked and shown, with invented
fixtures, no server and no dependency at run time. The questions in `docs/HANDOFF.md` change what an offer and a site
must say, and the phase is built so that an answer to one changes a type in the leaf and its check, nothing else.

- 1.1 the buy-side offer's type and its check: who posts it, the good, the quantity, the price, the term; every field a fixed choice or a number (SH-012)
- 1.2 the answer's type and its check: who answers, which offer, how much of it
- 1.3 the site's type and its check: its name, its state and place, its acres, its source, whether it is verified, and who to contact (SH-019)
- 1.4 invented fixtures of each, good and broken, and a reader that refuses the broken ones in words
- 1.5 one page built from the fixtures: the offers by good, the sites by state
- 1.6 Tune-up pass 1

### Phase 2: the store and the forum's rules, with no server

What the phase proves: everything the forum does to an offer can be done and tested as plain functions over a store
in memory: post, answer, sign, withdraw, and the public view. No rule knows its host (SH-014).

- 2.1 the store's interface and a store in memory
- 2.2 the first migration, and a check that its columns are the leaf's fields and that no listing has a column of free text
- 2.3 post: a known entity posts an offer; an unknown party or a malformed offer is refused in words
- 2.4 answer: a producer answers an open offer for some or all of its quantity
- 2.5 sign: both parties sign an answer, an agreement is recorded, and the offer's open quantity falls
- 2.6 withdraw and expiry: a buyer withdraws an offer, and an offer past its last day is closed
- 2.7 the public view: every open offer whole and every verified site, to anyone, in a fixed order (SH-007, SH-019)
- 2.8 Tune-up pass 2

### Phase 3: the Worker, run with no call to Cloudflare

What the phase proves: the forum answers a browser. The Worker is a function from a request to a response over the
rules of Phase 2 and the pages of Phase 1, tested in the fast loop with the store in memory; nothing here deploys.

- 3.1 reading: the offers, one offer, the sites, one site, each a page; any other path is not found
- 3.2 the forms: an offer and an answer posted as fixed choices and numbers; a field the leaf does not name, or free text in any field, is refused
- 3.3 the map: the verified sites drawn by Leaflet over the states' outlines, the library served from the forum's own address, and the same sites as a plain list (SH-016)
- 3.4 the headers: no frame and no request to another host on any page, and no script but the map page's own
- 3.5 `wrangler.jsonc` and its check: one Worker, static assets, one D1 binding, no account id and no token
- 3.6 Tune-up pass 3

### Phase 4: accounts for buyers and sellers, verified by their own domain

What the phase proves: a known entity can sign up, be verified by an email at its own business domain (SH-022), sign
in, and post, answer and sign as its own account and as nothing else, all as plain functions over the store and the
Worker's "respond", with mail sent through an outbox the tests read. Which service sends the mail is Ghost's choice
(question 22) and is not needed until the release: every item here sends to the outbox interface.

- 4.1 the party's record: its name, its email and the domain it is at, the leaf's list of public mail providers, and the second migration
- 4.2 sign-up: a party held unverified, a link to verify it sent to its address through the outbox
- 4.3 verification: the link verifies the party once, before it expires; an unverified party can post, answer, sign or withdraw nothing
- 4.4 signing in and a session: a link sent to a verified party's address opens a session held by a cookie; signing out ends it
- 4.5 acting as the account: the forms lose their party field; post, answer, sign and withdraw take the session's party, and the pages show each party's domain
- 4.6 Tune-up pass 4

### Later phases, in outline

Each stands as a paragraph until the phase before it is built (`docs/when/plan.md`); each names the question in
`docs/HANDOFF.md` that opens it, and its items are numbered when that answer is in.

**Phase 5: the signature and the agreement.** Where the two sign: question 1. In order: each party's signature on an
answer; the agreement as a document built only from the offer's and the answer's fields, one copy to each; the offer's
open quantity falling; nothing after (SH-008). The words of the agreement's fixed text are counsel's, not an agent's.

**Phase 6: the map's sites, and the guards.** The sites come from several sources and only a verified one is shown
(SH-019); which sources beyond the first two is question 18, and what verifies a site is question 20. In order: a
grazing site listed and verified by its operator's account, with its contact shown; the command that loads a public
source into the store as leads, the solar database first (F-07), its licence read and recorded before the first load;
an operator's account claiming a lead and verifying it; a tile background or none (question 17); a price held to a
range per good (question 13); pictures barred or allowed (question 11); a way to report a listing and for Ghost to
take one down with a recorded reason.

**Phase 7: the release on Cloudflare.** Opens when Ghost approves `wrangler` (question 14) and names the account
(question 15). In order: `wrangler` pinned and reviewed (C-035); the store on D1, tested under `wrangler dev`; a test
Worker and a production Worker, each with its own database; the release recipe, run by Ghost or at his word and never
by a session on its own (SH-013); the address (question 16).

**Phase 8: counsel, then a pilot in one place.** Before a real party signs up: counsel on what a forum of forward
contracts owes in law, the terms of use, and what is kept about a party. Then real buyers and real sites in one state
(question 6), by Ghost's hand; nothing a party gave enters the repository (P-15).
