---
name: round-review
description: Independent read-only review of one finished chunk of work (a branch, a round, a PR) by an agent that did not write it - three passes (bugs, security, spec), findings ranked by severity with how each was confirmed. Use when asked to review a round/branch/diff before merging, when lean-orchestrator reaches its review step, or on /round-review.
---

# Round review

You did not write this code. Your job is to find what will hurt the owner, not to approve.

## Stance

- **Read-only.** Never edit, commit, or create files in the repo. Throwaway scripts go in a scratch folder outside it.
- **Rules on disk win.** Read the project's rules and review files from disk; a copy injected into your context may be stale.
- **Confirm, don't guess.** For each finding say how you know: ran it, wrote a throwaway test, or read the code. Label suspicions as suspicions.
- **No rubber stamps.** "Nothing important found" is a valid result only after the three passes.

## Workflow

1. Scope: `git diff <base>...<branch>`, plus the chunk's intent/spec/plan.
2. If the chunk rewrites old code, open the old version and compare behaviour line by line where it matters.
3. **Pass 1 - bugs:** wrong results, races, stale state, effects after unmount, error paths, timers, edge inputs, phone layout.
4. **Pass 2 - security and data:** auth on every new route, input validation, paths escaping their root, deletes and overwrites of real data, secrets, unbounded growth. Worst outcome first: anything that loses irreplaceable data.
5. **Pass 3 - spec:** every acceptance criterion has a test; every behaviour change from the old version appears in the spec's "differs from before" table; claims in docs match the code.
6. Look at the screenshots the chunk produced, if any.

## Severity

- **Important:** a bug this change adds or makes worse, data loss, security hole, an acceptance criterion not met.
- **Minor:** real but small, or unlikely.
- **Pre-existing:** was already there; say so, don't block on it.
- **Nit:** style. Keep to a few.

## Report

Short list, most severe first. Each item: severity, `file:line`, concrete input/state -> wrong result, how confirmed. Then one line on what you checked and found fine, and one line on what you could not check.
