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

Last review: 589ed84 (2026-11-28, Tune-up pass 0)

## Entries

An entry is `### <date> · <task> · <model>` and these lines:

- **Task**: what the agent was asked.
- **Opened**: the files it opened, in order.
- **Complaints**: what slowed or misled it.
- **Suggestions**: what it would change.

### 2026-11-28 · 0.6, Tune-up pass 0 · Opus

- **Task**: TODO 0.6.
- **Opened**: `docs/when/tune-up.md`, `docs/NAVIGATION-LOG.md`, `docs/when/core-update.md`, `docs/HANDOFF.md`, `docs/AGENT.md`.
- **Complaints**: `docs/when/core-update.md` needs a clone of Ghost-Core, which a session scoped to this repository may not be allowed to read.
- **Suggestions**: the core update could say what a pass does when Core cannot be read: name it for Ghost and go on.

### 2026-11-28 · 1.1, the offer's type · Opus

- **Task**: TODO 1.1.
- **Opened**: `docs/FORUM.md`, `src/leaf/good.ts`, `test/unit/good.test.ts`, `stacks/typescript/README.md`, `docs/MUTATION.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 1.2, the answer's type · Opus

- **Task**: TODO 1.2.
- **Opened**: `docs/FORUM.md`, `src/leaf/offer.ts`.
- **Complaints**: the comment check and the metrics read git's list of files, so an untracked file passes `scripts/fast.sh` and fails the gate.
- **Suggestions**: `CLAUDE.md`'s fast-loop line could say to stage a new file before the fast loop.

### 2026-11-28 · 1.3, the site's type · Opus

- **Task**: TODO 1.3.
- **Opened**: `docs/FORUM.md`, `src/leaf/offer.ts`, `docs/HANDOFF.md`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 1.4, the fixtures and the reader · Opus

- **Task**: TODO 1.4.
- **Opened**: `src/leaf/offer.ts`, `src/leaf/site.ts`, `stacks/typescript/README.md`, `vitest.config.ts`, `tsconfig.json`.
- **Complaints**: the stack's rule that a unit test imports no `node:` module leaves the way to read a fixture unsaid.
- **Suggestions**: `stacks/typescript/README.md`'s Fast loop row could name the JSON import.

### 2026-11-28 · 1.5, the page and the command · Opus

- **Task**: TODO 1.5.
- **Opened**: `docs/modules.json`, `src/leaf/read.ts`, `knip.json`, `package.json`, `.gitignore`, `scripts/mutate.mjs`.
- **Complaints**: nothing says how a command of `src/cli` is run when node cannot run the sources and the lockfile has no Node types.
- **Suggestions**: `stacks/typescript/README.md` could name the build-then-run shape `npm run page` uses.
