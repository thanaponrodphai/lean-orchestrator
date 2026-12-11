# Paste into the project's AGENTS.md / CLAUDE.md

## Loop
1. Branch per chunk from the integration branch
2. One commit per step: `intent:` → `spec:` → `plan:` → `test:` (seen failing) → `feat:` · small bug: failing test + fix in one commit
3. Doing something different from the plan → fill "differs from plan" in the same commit
4. Closing checks pass (real build, audit) → `merge --no-ff` with a message: what was done, review findings, untested items, refused commands
5. Ideas, bugs, leftovers → backlog file; **queue and state → `STATE.md`** (update at every merge)

## Approval
- The owner sees the plan before it happens, unless they handed work over in advance
- Always ask first: deleting/changing real data, push, rewriting git history
- Quote the owner's exact words and date in the plan's approval line

## Checks
- `<check command>` - types, lint, tests - must pass before saying done
- `<verify command>` - the app on throwaway data + browser tests; look at the screenshots
- A new check must be seen failing once before it is trusted

## Hooks (optional)
A hook that runs the check before every stop is useful when one session works alone. While a subagent owns the working tree it repeats the same red output into the supervising session on every reply - make it skip when a marker such as `.worker-active` exists, and have the supervisor create/remove the marker around a worker run.
