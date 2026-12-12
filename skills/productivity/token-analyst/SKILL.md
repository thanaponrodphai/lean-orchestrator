---
name: token-analyst
description: Measure real token use from Claude Code session logs (head and every subagent), tie it to what each piece of work produced (accepted, reworked, rejected), and turn the biggest wastes into changes - so token use gets more efficient every round. Two levels - a per-project ledger for that project's habits, and general lessons fed back into the skills. Use after each round/chunk (loop-retro calls it), when the user asks where tokens went or how to spend fewer, or when a session feels expensive.
---

# Token analyst

Goal: **more accepted work per token**, not just fewer tokens. A cheap round the owner rejects is 100% waste; an expensive round that is right the first time may be fine.

## 1. Measure - numbers from the logs, never guesses

```
node <skills-repo>/skills/productivity/token-analyst/token-report.mjs <project-dir> [--since YYYY-MM-DD] [--session <id>] [--json]
```

While a worker runs, `token-watch.mjs <project-dir> --limit 150000` (background) exits the moment a running subagent's context passes the limit - the alarm the head acts on. Re-reading a big context every turn is the main cost (turns x context), so stopping at the limit and handing over to a fresh worker is cheaper than letting it grow.

It reads `~/.claude/projects/<project-slug>/*.jsonl` (head) and `<session>/subagents/*.jsonl` (each agent, named by its task description) and prints per row: model, turns, output, fresh input (uncached + cache writes), cache reads, peak context.

How cost behaves (use this to reason, not prices - they change):
- **Every turn re-reads the whole context.** Cost ≈ turns × average context. A worker at 200k context doing 60 turns reads ~10M tokens. Long agents cost quadratically; splitting one 60-turn chunk into two 30-turn chunks roughly halves the re-reads.
- Cache reads are cheap per token but dominate by volume; fresh input and output are the expensive per-token part. Opus costs several times Sonnet, Sonnet several times Haiku.
- The head's context is re-read on every head reply for the whole session: one big file read by the head is paid again on every later reply until `/clear`.

## 2. Tie tokens to outcomes

For each agent row in the round, tag the outcome:

| Tag | Meaning |
|---|---|
| `accepted` | work merged and not redone |
| `rework` | fix rounds, review findings that a cheaper check could have caught, re-reads of the same files |
| `rejected` | the owner threw it out (wrong design, wrong feature, misunderstood ask) |
| `overhead` | briefing, reviews, research - needed, but should stay small |

Key numbers: tokens per accepted chunk; share of `rework` + `rejected`; head share of the total; peak context of the largest worker.

## 3. Find the levers (rank by tokens saved × how often it recurs)

| Symptom in the numbers | Usual cause | Lever |
|---|---|---|
| worker peak > ~150k, many turns | chunk too big, re-reading files | split the chunk; brief names exact files; notes in the plan instead of re-reading |
| head peak keeps growing | head reads files/screenshots/logs itself | delegate reading; `/clear` every 2-3 chunks; filter output to summary lines |
| `rejected` > 0 | no agreement before building (design, scope) | gate before code: mockup / spec the owner sees (see lean-orchestrator "Design gate") |
| big `rework` | checks too weak, tests not seen red | add the check that would have caught it |
| Opus rows doing routine work | wrong model routing | Sonnet for workers, Haiku for lookups; Opus only for head and risky reviews |
| many small agents | briefing cost > the work | head does ≤10-line fixes itself |

## 4. Record - two levels

**Project ledger** (in the project repo, e.g. `TOKENS.md`, or a section in its state file) - one row per round, newest first:

```
| date | round | head | workers | reviewers | total processed | outcome | biggest waste -> change |
```
Plus the project's own habits ("this repo's e2e suite is heavy: run one spec while iterating"). This stays in the project and may name it.

**General lessons** go to the skills repo: change the skill/brief/template that causes the waste, and add one line to `RETROS.md` via `loop-retro`. **The skills repo may be public - no project names, paths or personal details;** describe the project by kind.

A lesson moves from project to skills when it would apply to a different project too.

## 5. Check the change worked

Next round, compare the same numbers (tokens per accepted chunk, rework share, peaks). If a change did not move them in two rounds, revert or replace it - don't let rules pile up.

## What Anthropic's own guidance says (applied here)

Sources: Claude Code docs "Manage costs effectively" and "Best practices", Anthropic engineering "How we built our multi-agent research system" and "Effective context engineering for AI agents".

| Guidance | How this loop applies it |
|---|---|
| Multi-agent work costs ~4-15x a single chat; for routine tasks one session is cheaper | Delegate only whole chunks; fixes of known spots stay with the head; skip reviewer+fixer chains for re-skins with no data path (head checks the data part itself) |
| Vague, short briefs make subagents misread the task or redo work | Brief names files, the exact acceptance check (for design: screenshots of every state side by side with the mockup) and the report format |
| Keep verbose output out of context; filter command output before the model reads it | Workers run test commands with a quiet reporter and only the summary line (`--reporter=line`, `| tail -5`); never paste full logs |
| Subagents should store work outside and return light references | Work lives in git + the plan file; reports <= 10-15 lines |
| Clear context between unrelated tasks; compact with a focus | Head tells the owner to `/clear` after each merge; state is in the state file |
| Lower effort / cheaper model for simple work | Mechanical chunks (rename, docs, generated variants) -> Haiku or the head with a script; Sonnet for features; Opus only for review of real-data/realtime |
| A fork reuses the parent's prompt cache | Only worth it when the head's context is small and the task needs it; a big head context makes a fork expensive - prefer a fresh, tightly briefed worker |
| Context size grows the cost of every turn | `token-watch.mjs` alarm at the limit; split before briefing |
