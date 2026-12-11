# Review

Every chunk is reviewed before merge. Big or risky chunks (new page, deleting or changing real data, realtime, auth): a fresh agent with the `round-review` skill. Small chunks: the author re-reads the diff with the same three passes.

1. **Bugs** - wrong results, races, stale state, error paths, phone layout
2. **Security and data** - auth on every route, input validation, paths, deletes/overwrites of real data, secrets
3. **Spec** - every acceptance criterion has a test; every change from before is in the spec's table

Severity: important (blocks merge) · minor · pre-existing · nit.
Findings go into the merge message: what was fixed, what was not and why.
