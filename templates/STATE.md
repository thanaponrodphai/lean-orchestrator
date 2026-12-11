# Queue and state

The memory of ongoing work. A new session reads this and carries on. Update at every merge.

## Status

| # | Chunk | Status |
|---|---|---|
| 001 | <first chunk> | next |

Hand-over from the owner: <exact words and date, e.g. "continue through the queue and tell me at the end">

## How work runs

The `lean-orchestrator` skill. Project specifics: loop and closing steps in `<rules file>`, review rules in `REVIEW.md`, a finished chunk to copy the shape from: `<path, once one exists>`.
Never touch: `<secrets, real data, generated folders>`.

## For the owner to check at the end

- <things only a person can try: real devices, real data, real services>
- nothing pushed / main untouched (if that is the agreement)
