# Navigation log: what agents found hard to find

Each new task goes to a fresh agent of the grade it is placed at (C-026, C-036; `docs/when/grades.md`). At the end of its task the agent
debriefs here: one entry, its complaints and suggestions about finding its way (routing rows,
documents, names, rules that were unclear), not about the task's code. "none" is an answer.

**The review is part of every tune-up** (steps 4 and 5 of `docs/when/tune-up.md`; C-024, C-025;
`scripts/commit.sh` says when one is due): read the entries for what agents who did not see each other converge on; wipe the entries
(git keeps them); check each item against the code and act on the valid ones; take an open question
to the ruling grade; record the review in the journal; set the line below to the commit the
review ran at (`git rev-parse --short HEAD`, not the tune-up's own, which does not exist yet). Each entry's **Opened** list, read against the routing row its task matched, is the measure
of whether a fresh agent found its way: files, in order; `CLAUDE.md` does not count.

Last review: 0000000 (2026-11-27, stamped; set by the first tune-up)

## Entries

An entry is `### <date> · <task> · <model>` and these lines:

- **Task**: what the agent was asked.
- **Opened**: the files it opened, in order.
- **Complaints**: what slowed or misled it.
- **Suggestions**: what it would change.

### 2026-11-27 · 0.2, the stack wired · Fable

- **Task**: TODO 0.2.
- **Opened**: `docs/HANDOFF.md`, `TODO.md`, `stacks/typescript/README.md`, `docs/SUPPLY-CHAIN.md`, `package.json`, Cyberline Language's `package.json` and J-002.
- **Complaints**: an empty remote takes the first branch pushed as its default, and `scripts/save.sh` pushes the session branch before the first ship.
- **Suggestions**: the stamping recipe could say so for an empty repository.

### 2026-11-27 · 0.1, the ghost and the founding decisions · Fable

- **Task**: TODO 0.1 and the first of 0.5.
- **Opened**: `theGhost.md`, `docs/GHOST-IN-THE-KERNEL.md`, `docs/GLOSSARY.md`, `docs/HANDOFF.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-27 · 0.3, the roadmap · Fable

- **Task**: TODO 0.3.
- **Opened**: `docs/when/plan.md`, `docs/ROADMAP.md`, `TODO.md`, `docs/HANDOFF.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-27 · Ghost's answer on public offers, written as decisions · Fable

- **Task**: SH-007 to SH-009 from Ghost's words.
- **Opened**: `docs/HANDOFF.md`, `theGhost.md`, `docs/ROADMAP.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-27 · free, sheep goods only, no free text, written as decisions · Fable

- **Task**: SH-010 to SH-012 from Ghost's words.
- **Opened**: `docs/HANDOFF.md`, `theGhost.md`, `docs/ROADMAP.md`, `TODO.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-27 · the plan built out, the stack for Cloudflare · Fable

- **Task**: the roadmap's Phases 1 to 8, SH-013 to SH-015.
- **Opened**: `docs/when/plan.md`, `scripts/checks/todo.py`, `docs/modules.json`, `docs/ROADMAP.md`, `TODO.md`, Product-Market's `wrangler.jsonc` and decisions index.
- **Complaints**: an item that waits must leave its phase for the waiting phase, which is only said in `scripts/checks/todo.py` and the head of `TODO.md`.
- **Suggestions**: none

### 2026-11-27 · a map library and several sources · Fable

- **Task**: SH-016, SH-017 and the items they change.
- **Opened**: `docs/ROADMAP.md`, `TODO.md`, `theGhost.md`, `docs/HANDOFF.md`, `docs/GLOSSARY.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-27 · verified data, a live market, accounts · Fable

- **Task**: SH-018, SH-019 and the items they change.
- **Opened**: `theGhost.md`, `docs/ROADMAP.md`, `TODO.md`, `docs/HANDOFF.md`, `docs/GLOSSARY.md`.
- **Complaints**: the container was replaced mid-session; `docs/HANDOFF.md`'s "Starting a session cold" was enough to resume, except that a fresh `npm install -g npm@11` is not on the path until a new shell.
- **Suggestions**: say so in "Starting a session cold".

### 2026-11-28 · 0.4, the contract and the modules · Opus

- **Task**: TODO 0.4.
- **Opened**: `docs/CONTRACT.md`, `docs/modules.json`, `test/test_contract.py`, `test/test_modules.py`, `docs/ROADMAP.md`, `docs/HANDOFF.md`, `theGhost.md`.
- **Complaints**: renaming the contract touches five files beyond it, which the stamp comment does not say; the metrics table goes stale with any change to a document, and only the fast loop's failure says to run `scripts/metrics.py --write`.
- **Suggestions**: the stamp comment could list the files that name the contract.

