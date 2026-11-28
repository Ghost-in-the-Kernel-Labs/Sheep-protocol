#!/usr/bin/env bash
# The nightly run (SH-020): the checks too slow for a gate. Run once a night by a scheduled cloud session, never by
# scripts/gate.sh. For each present stack, its nightly half: for TypeScript, mutation with every survivor explained
# (scripts/mutate.mjs, docs/MUTATION.md) and the weakened-test report (scripts/weakened.mjs). Its output goes to
# build/nightly.log; the terminal gets one `nightly:` verdict line. `GHOST_COLD=1` bypasses the mutation cache.
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
log=build/nightly.log
: > "$log"
started=$(date +%s)
stop() { echo "nightly: refused at $1 (build/nightly.log)" | tee -a "$log"; exit 1; }
if [ -f stacks/typescript/PRESENT ]; then
  [ "$(npm --version | cut -d. -f1)" -ge 11 ] || stop "npm $(npm --version), below 11"
  [ -d node_modules ] || npm ci --ignore-scripts >> "$log" 2>&1 || stop "npm ci"
  node scripts/weakened.mjs >> "$log" 2>&1 || true
  node scripts/mutate.mjs >> "$log" 2>&1 || stop "mutation: a surviving mutant with no line in docs/MUTATION.md"
fi
echo "nightly: passed; $(( ($(date +%s) - started) / 60 )) min" | tee -a "$log"
