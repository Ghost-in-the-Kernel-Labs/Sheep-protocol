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

Last review: b11fc48 (2026-11-28, Tune-up pass 1)

## Entries

An entry is `### <date> · <task> · <model>` and these lines:

- **Task**: what the agent was asked.
- **Opened**: the files it opened, in order.
- **Complaints**: what slowed or misled it.
- **Suggestions**: what it would change.

### 2026-11-28 · 1.6, Tune-up pass 1 · Opus

- **Task**: TODO 1.6.
- **Opened**: `docs/when/tune-up.md`, `docs/NAVIGATION-LOG.md`, `docs/HANDOFF.md`, `docs/AGENT.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · mutation to a nightly run · Opus

- **Task**: Ghost's word: mutation out of the gate, to a nightly run.
- **Opened**: `stacks/typescript/gate.sh`, `scripts/gate.sh`, `theGhost.md`, `docs/MUTATION.md`, `stacks/typescript/README.md`, `docs/SUPPLY-CHAIN.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.1, the store · Opus

- **Task**: TODO 2.1.
- **Opened**: `docs/FORUM.md`, `docs/modules.json`, `src/leaf/offer.ts`, `src/leaf/answer.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.2, the migration and its check · Opus

- **Task**: TODO 2.2.
- **Opened**: `src/leaf/stored.ts`, `scripts/fast.sh`, `scripts/checks/glossary.py`, `scripts/checks/common.py`, `test/test_glossary.py`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.3, post · Opus

- **Task**: TODO 2.3.
- **Opened**: `src/store/store.ts`, `src/leaf/offer.ts`, `src/leaf/stored.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.4, answer · Opus

- **Task**: TODO 2.4.
- **Opened**: `src/forum/post.ts`, `src/leaf/answer.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.5, sign · Opus

- **Task**: TODO 2.5.
- **Opened**: `src/forum/answer.ts`, `src/leaf/stored.ts`, `docs/FORUM.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.6, withdraw and expiry · Opus

- **Task**: TODO 2.6.
- **Opened**: `src/forum/sign.ts`, `src/forum/answer.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 2.7, the public view · Opus

- **Task**: TODO 2.7.
- **Opened**: `src/forum/answer.ts`, `src/page/page.ts`, `src/leaf/offer.ts`, `src/leaf/site.ts`.
- **Complaints**: none
- **Suggestions**: none
