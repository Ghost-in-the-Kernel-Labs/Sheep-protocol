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

Last review: 5e8f4c3 (2026-11-28, Tune-up pass 2)

## Entries

An entry is `### <date> · <task> · <model>` and these lines:

- **Task**: what the agent was asked.
- **Opened**: the files it opened, in order.
- **Complaints**: what slowed or misled it.
- **Suggestions**: what it would change.

### 2026-11-28 · 2.8, Tune-up pass 2 · Opus

- **Task**: TODO 2.8.
- **Opened**: `docs/when/tune-up.md`, `docs/NAVIGATION-LOG.md`, `docs/HANDOFF.md`, `docs/AGENT.md`.
- **Complaints**: a worker restart killed a cold nightly run in the foreground mid-mutation.
- **Suggestions**: run `scripts/nightly.sh` in the background, as `docs/when/long-run.md` says for long output.

### 2026-11-28 · 3.1, the Worker reading · Opus

- **Task**: TODO 3.1.
- **Opened**: `docs/modules.json`, `src/forum/view.ts`, `src/page/page.ts`.
- **Complaints**: `web` may not import `store`, though its function takes one; the type has to pass through `forum`.
- **Suggestions**: none

### 2026-11-28 · 3.2, the forms · Opus

- **Task**: TODO 3.2.
- **Opened**: `src/web/web.ts`, `src/page/page.ts`, `src/forum/post.ts`, `src/forum/answer.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 3.3, the map · Opus

- **Task**: TODO 3.3.
- **Opened**: `docs/DEPENDENCY-REVIEW.md`, `scripts/review_scan.py`, `docs/REVIEWED-VERSIONS.md`, `.claude/agents/patch-reviewer.md`, `src/page/page.ts`, `src/web/web.ts`.
- **Complaints**: `docs/DEPENDENCY-REVIEW.md` says a new package is reviewed whole, not how to feed one to `scripts/review_scan.py`, which wants an old archive; an empty package tarball worked.
- **Suggestions**: say so in Step 1.

### 2026-11-28 · 3.4, the headers · Opus

- **Task**: TODO 3.4.
- **Opened**: `src/web/web.ts`, `test/unit/web.test.ts`.
- **Complaints**: none
- **Suggestions**: none

### 2026-11-28 · 3.5, wrangler.jsonc · Opus

- **Task**: TODO 3.5.
- **Opened**: `scripts/checks/migrations.py`, `test/test_migrations.py`.
- **Complaints**: none
- **Suggestions**: none
