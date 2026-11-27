# Sheep Protocol

A matching forum where known businesses (restaurants, textile mills, packers) post buy-side offers for lamb, wool and other sheep goods, and producers answer them to form offtake agreements, with a public map of solar sites that pay for sheep grazing. No cryptocurrency; every party is an identified entity.

## Status

No feature exists yet. The project is stamped from Ghost-Core 5628169 and its stack is wired; the founding
decisions are SH-001 to SH-006 in `theGhost.md`. The next item is TODO 0.4, the contract, and `docs/HANDOFF.md` holds
the questions that wait on Ghost.

## Running the fast loop

    bash scripts/fast.sh

Every document check and unit test, with nothing installed; `scripts/save.sh` saves a session's work on its own
branch, `scripts/gate.sh --fast` is the check before a landing (`scripts/commit.sh`), `scripts/ship.sh` the only push
to `main`, and the full `scripts/gate.sh` runs at each tune-up (C-040).
