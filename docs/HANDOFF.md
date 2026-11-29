# Handoff: what to work on next, and what is waiting on whom

Read `CLAUDE.md` first, then this. `TODO.md` is the chain in order; `docs/DONE.md` is what is finished.

## Where the project stands (2026-11-27)

Stamped from Ghost-Core 5628169 and wired the same day (SH-001, SH-002). The full gate passes, mutation included.
Nothing of the product is built: the leaf holds one file. The session that founded it ran in a container that no
longer exists: everything it made is in this repository.

## Starting a session cold

Clone; `git config user.name Ghost` and the email in `CLAUDE.md`; a session branch before the first edit
(`git checkout -b claude/<session>`), since `scripts/commit.sh` refuses on `main` (C-049). `scripts/fast.sh` needs
nothing installed. The stack's gate needs npm 11 or newer: `npm install -g npm@11 --ignore-scripts` where a
container ships npm 10 (the new npm is on the path from the next shell), then `npm ci --ignore-scripts`. A landing is `scripts/save.sh`,
`scripts/gate.sh --fast`, then `scripts/commit.sh -a -F <message> --ship`.

## For Ghost: waiting on you

1. Confirm SH-002's versions (vitest 4.1.12, typescript 7.0.2, knip 6.46.1, @stryker-mutator/core 10.1.1), the same as Cyberline Language's L-002 and the agent's choice (J-002).
2. Confirm the wording of SH-003 to SH-019 and of this project's ghost (`docs/GHOST-IN-THE-KERNEL.md`): each is written from your words in chat on 2026-11-27, in the agent's wording (J-003, J-005, J-006, J-008, J-009, J-010).
3. Answer the questions below (TODO 0.5); each becomes a decision of yours. The contract's first invariants (`docs/FORUM.md`, TODO 0.4) are written from SH-003 to SH-019 as they stand, and an answer adds to them.
4. Ghost-Core since the stamp (5628169): Tune-up pass 0 could not read Ghost-Core, since this session was refused access to it, so `docs/when/core-update.md` was not walked (J-012, and again at passes 1 to 3, J-018, J-027, J-034). A session with Ghost-Core readable, or your word that nothing in Core needs adopting yet, closes it.
5. Order or change the plan (`docs/ROADMAP.md` §6, `TODO.md`): Phases 1 to 3 are itemised and need no answer of yours to build; Phases 4 to 8 are outlines, each opened by a question below (J-004, J-008).

## Questions for Ghost (TODO 0.5)

1. **Where is an offer signed?** SH-008 says the two parties sign and the agreement leaves the forum as their own contract. Open: whether they sign on the forum, which then hands each a copy, or the forum only introduces them and they sign elsewhere.
2. Answered: by an email at the party's own business domain, with a link to follow (SH-022).
3. Answered: an offer is public whole, its price included (SH-007).
4. Answered: from more than one source, each site naming its own, and only a verified site shown (SH-019). What is left is questions 18 and 20.
5. **Which sheep goods?** SH-011 keeps the forum to sheep goods; the leaf holds lamb and wool. Open: live sheep (feeder lambs, breeding ewes), mutton, pelts, and whether goats' goods count.
6. **One state first, or the country?** The map and the first offers are easier to fill in one place.
7. **Does the site argue for anything?** You spoke of minor advocacy for solar and for grazing; whether it is part of this product, and whether it sits apart from the offers and the map.
8. Answered: free to every party (SH-010).
9. **The licence, and whether the repository is public.**

10. Answered: the project avoids the word "futures"; what it carries are forward offers (SH-011, `docs/GLOSSARY.md`). Whether a forward contract formed here needs anything of the forum in law stays a question for counsel before launch.
11. **Pictures.** SH-012 bars free text. Open: whether a listing may carry a picture at all (a picture can say what text cannot).
12. **A party's name and a site's contact are text by nature.** Open: whether they are typed once at sign-up and checked (question 2), and never typed into a listing. Until answered, a site's name is one to eighty letters, digits, spaces and . , ' & ( ) -, and its contact is a party's id (TODO 1.3, J-015).
13. **A price outside any plausible range.** The claimed listings of F-05 were marked by absurd prices. Open: whether an offer's price is held to a range per good and unit, set in the leaf.

14. **`wrangler`.** Phase 7 needs Cloudflare's tool as a development dependency. Proposed: the version Product-Market pinned and reviewed, 4.151.1, brought in by `docs/DEPENDENCY-REVIEW.md`. Your approval opens it (rule 1).
15. **Which Cloudflare account.** The one Product-Market uses, behind its narrow token and name guard (its PM-004), or another.
16. **The address.** The domain the forum is served at.

17. **A tile background.** SH-016 starts the map on the states' outlines alone. Open: whether streets and terrain are drawn under the sites, which needs map tiles from a service (OpenStreetMap's own servers have a usage policy; a hosted or self-hosted set costs money or storage) and a request to that host on the map page.
18. **Which sources, beyond operators' own listings and the federal solar database (F-07).** Each needs its licence read. The American Solar Grazing Association's map is for its members and is not ours to copy (F-02).
19. Answered: nothing, until its operator's account verifies it (SH-019).
20. **What verifies a site, and who.** SH-019 says a site is shown once the account of the party that operates it verifies it as paying for grazing. Open: whether that account's word is enough, or Ghost or a second party checks it; and how an operator is shown to operate the site it claims.
21. **Is an offer verified beyond its party?** SH-019 verifies the party before it acts. Open: whether each offer is also checked before it is shown, which is a step (SH-009), or a verified party's offer is shown at once, as a live market wants (SH-018).
22. **Which service sends the forum's mail.** Phase 4 sends sign-up and sign-in links through an outbox interface; the release needs a sender: Cloudflare's own Email Workers binding (no new vendor, limits on recipients to check), or a mail API such as Postmark or Resend (a new account and key). Your choice, before Phase 7. Ghost, 2026-11-29: "I am assuming it will have integration with a service to send mail. Not sure which. probably a google business account". Leaning: Google Workspace, from a Worker by the Gmail API (a service account with domain-wide delegation, its key a secret the release sets, never this repository) since a Worker sends no SMTP easily; Workspace caps a user's sending at about 2,000 messages a day. Open until he confirms it; Phase 4 builds against the outbox and does not need it.

## For the next agent

The contract is `docs/FORUM.md` (FOR-01 to FOR-09) and `docs/modules.json` holds the seven modules of SH-015 (0.4,
J-011). Phase 1 is built: the leaf's offer, answer, site and party, the reader, the fixtures under
`test/fixtures/forum/`, and the page with its golden (J-013 to J-017). Phase 2 is built: the store (`src/store`), the
first migration and its check, and the forum's rules in `src/forum`: post, answer, sign, withdraw and expire, and the
public view (J-020 to J-026). Phase 3 is built: the Worker as `respond(request, store, day)` in `src/web`, the forms,
the map with Leaflet 1.9.4 (SH-021) over Natural Earth's outlines, the headers, and `wrangler.jsonc` with its check
(J-028 to J-033). Phase 4 is itemised from Ghost's answer to question 2 (SH-022, J-035); its first open item is 4.1. `docs/ROADMAP.md` §6, "How an agent follows this plan", is the brief; 0.5 waits on Ghost and stops
nobody. Three things a fresh agent here meets (Tune-up pass 1, J-018):

- The comment check and the metrics read git's list of files: stage a new file (`git add`) before `scripts/fast.sh`,
  or it passes there and fails the gate; and run `python3 -I scripts/metrics.py --write` after any change to a document.
- A unit test reads a fixture by a JSON import (`import good from '../fixtures/forum/good.json' with { type: 'json' }`)
  and a golden by `?raw` (`test/unit/raw.d.ts`), since it imports no `node:` module.
- Node cannot run the sources and the lockfile has no Node types: a command of `src/cli` takes an injected file system
  (`Io`), and `npm run page` builds with `tsc` to `build/js` and runs it by `scripts/page.mjs`; the same command
  rewrites `test/golden/page.html`.

## Before anything is deployed

The forms of 3.2 take the posting or answering party as a field, a party's id, since there are no accounts until Phase 4
(J-029). Anyone could post as any party. Phase 4 replaces the field with the signed-in account; nothing is deployed before
it (Phase 7 comes after).

## The nightly run

Mutation and the weakened-test report run once a night by `scripts/nightly.sh`, out of both gates (SH-020, J-019). A
Claude scheduled task, "Sheep Protocol nightly mutation run", starts a fresh cloud session at 07:17 UTC each day that
runs it, changes nothing and reports the verdict; Ghost gets a push notification. A survivor it reports is fixed
forward by the next session: a test, or a line in `docs/MUTATION.md`. Run it by hand with `scripts/nightly.sh`.

## Overrides to remove once past the cooldown

Each holds a version the founding lockfile would have brought in younger than seven days to the highest version of
its major older than that; they are Cyberline Language's list (J-002). A tune-up removes one when its newer version
is past the cooldown; removed, the newer version comes in by `docs/DEPENDENCY-REVIEW.md` like any update. The three
Babel keys are scoped to the 8.1 line, since the lockfile also holds 8.0.10 of each.

`@babel/generator@^8.1.0` 8.1.2, `@babel/helper-module-transforms` 8.1.2, `@babel/helper-string-parser` 8.1.2, `@babel/helpers` 8.1.2, `@babel/parser@^8.1.0` 8.1.2, `@babel/plugin-transform-explicit-resource-management` 8.0.5, `@babel/plugin-transform-modules-commonjs` 8.1.2, `@babel/plugin-transform-typescript` 8.0.6, `@babel/traverse@^8.1.0` 8.1.2, `@babel/types` 8.1.2, `@inquirer/ansi` 2.1.0, `@inquirer/checkbox` 5.3.0, `@inquirer/confirm` 6.4.0, `@inquirer/core` 12.1.0, `@inquirer/editor` 5.4.0, `@inquirer/expand` 5.2.0, `@inquirer/external-editor` 3.1.0, `@inquirer/figures` 2.1.0, `@inquirer/input` 5.2.0, `@inquirer/number` 4.3.0, `@inquirer/password` 5.3.0, `@inquirer/prompts` 8.8.0, `@inquirer/rawlist` 5.4.0, `@inquirer/search` 4.4.0, `@inquirer/select` 5.3.0, `@inquirer/type` 4.3.0, `@types/estree` 1.0.10, `baseline-browser-mapping` 2.11.38, `brace-expansion` 5.0.13, `caniuse-lite` 1.0.30001826, `electron-to-chromium` 1.5.491, `js-tokens` 10.0.0, `node-releases` 2.0.65, `rolldown` 1.3.3, `tinyexec` 1.3.1, `unbash` 6.0.4, `vite` 8.3.8.

## Trials: questions settled by a run, not an argument

(none yet)

## What to distrust

(none: Tune-up pass 0 re-measured `docs/AGENT.md`'s Fast loop and Gate cells here, J-012)

## Advisories under the gate's threshold

Moderate, let through by `npm audit --audit-level=high` (2026-11-27, J-002; listed again 2026-11-28 at Tune-up passes 0 to 3, J-012, J-018, J-027, J-034); both are in the development tools only:

- `minimatch`: https://github.com/advisories/GHSA-g3hv-75wg-m249
- `qs`, by way of `typed-rest-client`: https://github.com/advisories/GHSA-q8mj-m7cp-5q26, https://github.com/advisories/GHSA-x5fp-wj9c-mxmx, https://github.com/advisories/GHSA-4mjr-xmp4-gh2g, https://github.com/advisories/GHSA-6pq8-jhm2-2vcw
