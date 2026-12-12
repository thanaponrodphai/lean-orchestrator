---
name: loop-retro
description: Short retrospective after a chunk/round closes (or whenever a pattern of waste or repeated mistakes shows up) - measure where tokens and time went, find the 1-3 biggest wastes or recurring problems, and turn each into a concrete change to the skills, the project's checks, or the brief template. Use at the end of every lean-orchestrator loop, when the user asks why something cost so much, or on /loop-retro.
---

# Loop retro

The skills improve only if each loop feeds back into them. Keep the retro small: it must cost far less than what it saves.

## When

- After every merge in `lean-orchestrator` (step 6), before starting the next chunk
- Immediately when the same mistake happens twice, or one step clearly cost far more than it should

## Measure (from what you already have - don't re-read files)

Token numbers: run the `token-analyst` skill's `token-report.mjs` for this round (`--since` the round's start) and tag each agent's outcome as that skill says; append the row to the project's token ledger. The table below covers what the numbers don't show.

| Signal | Where it comes from |
|---|---|
| Subagent cost | the `<usage>` block of each task notification: tokens, tool uses, duration |
| Head cost | how many replies the head made this chunk, how much it read itself, whether hook output or big tool results landed in its context |
| Rework | review findings, fix rounds, tests never seen red, checks that failed after "done" |
| Friction | refused commands, tool errors (shell limits, encoding), waiting on the user |

## Find

Rank by cost × how often it will recur. Typical wastes:
- the head reading files a worker could have read
- a worker re-discovering what one line in the brief would have told it
- repeated noise in the head's context (hook output, long logs, re-sent reports)
- a review finding that a cheap check could have caught earlier
- a second agent where one would do, or one agent doing a job too small to brief

## Change (1-3 items, each concrete)

For each item pick the highest place that fixes it for good:
1. **A check** in the project (lint rule, test, hook) - the mistake becomes impossible or loud
2. **The brief template** or the hub skill - every future worker gets it
3. **A craft skill** (review, rewrite...) - the method changes
4. **The project's rules file** - only when 1-3 can't hold it

Make the change, then record it.

## Record

Append to `RETROS.md` in the skills repo (newest first), at most ~10 lines:

```
## YYYY-MM-DD - <kind of chunk>
- Cost: head <n> replies / <notes>; workers <tokens>, reviewers <tokens>
- Waste: <what>  ->  Change: <file changed, one line>
- Kept: <what worked and should stay>
```

**The skills repo may be public: never write project names, paths, people, or anything private in it.** Describe projects by kind ("a Next.js site with irreplaceable media").

Commit the skill changes with the record and push (the owner has allowed pushing this repo). Project-side changes (checks, rules) follow that project's own commit rules.
