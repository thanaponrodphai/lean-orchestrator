---
name: lean-orchestrator
description: Token-lean way to run long, multi-step project work - the main session stays a thin supervisor, cheaper subagents do whole chunks, a fresh agent reviews, state lives in a file not in the chat. Use when the user says "continue", "next round", "ทำต่อ", "ทำต่อตามคิว", asks to cut token use, or hands over a queue of features to work through on their own.
---

# Lean orchestrator

Long work in one chat gets expensive: the main context is resent on every reply and only grows. Keep the main session thin and let short-lived agents do the heavy reading and writing.

## Skills this one hands work to

This skill runs the process; other skills do the craft. Name them in the brief ("use the `test-driven-development` skill") so the subagent loads them itself. Use one only if it is installed - skip it silently otherwise.

| Loop step | Skill(s) |
|---|---|
| Intent - unclear ask | `interview-me`, `idea-refine` |
| Intent - rewriting something old | `legacy-rewrite` |
| Spec | `spec-driven-development` |
| Design gate - new screen, new look, colours, frames | `ui-skills-root`, `frontend-ui-engineering`, `baseline-ui`, `fixing-accessibility` + web search for real references (see "Design gate") |
| Plan | `planning-and-task-breakdown`, `anthropic-skills:ponytail` (simplest thing that works) |
| Code + test | `test-driven-development`, `incremental-implementation`, `source-driven-development` / context7 (current docs), `frontend-design` (new UI only, not a faithful port) |
| Stuck / failing | `debugging-and-error-recovery`, `buddhist-method` |
| Retro | `loop-retro`, `token-analyst` (real numbers from the logs) |
| Review | `round-review`, plus `security-and-hardening` when the chunk takes input or touches data |
| Deploy | `shipping-and-launch` |

## Roles

| Who | Model | Does | Never |
|---|---|---|---|
| **Head** (this session) | strongest (Opus) | picks the next chunk, writes briefs, reads short reports, checks risky code itself, closes and merges, updates the state file | reads big files or old code itself; edits files a worker is working on |
| **Worker** | mid (Sonnet) | one whole chunk end to end: docs, tests, code, checks, screenshots, commits on its branch | merges, pushes, switches branch |
| **Reviewer** | fresh agent, Sonnet; Opus when the chunk deletes or changes real data, or is realtime/security | read-only review of the chunk's diff, findings ranked with how each was confirmed | edits anything |
| **Fixer** | fresh Sonnet | fixes the review findings, a failing test first for each | touches git |
| **Chores** | Haiku | find files, summarise old code into a checklist, tidy lists | decisions |

## Token budget

Targets the retro checks against (rough, per chunk):

| Who | Budget | How |
|---|---|---|
| Head | **≤ 10k** of new context per chunk | read only reports; never open old code or big files; one brief, one check run, 2-4 screenshots |
| Fixer | ≤ 30k | the brief carries the exact findings (`file:line`, input → wrong result); it opens only those files |
| Worker | as small as the chunk allows | brief names the exact reference files and the finished chunk to copy; split chunks that need > ~150k |
| Reviewer | ≤ 100k | diff + 3-5 named risks, not "review everything" |

Over budget twice in a row → the retro must change something for it.

**Split before briefing, not after.** Count the chunk's heavy parts: a new realtime/sync path, a new page of UI, writes to real files or data, multi-device or multi-context e2e, a port of > ~1,000 old lines. Two or more → brief them as separate chunks on the same branch (e.g. server + logic + unit tests first, then UI + e2e + screenshots), each worker reading the previous one's plan instead of re-exploring. **The head splits - never tell a worker to "split yourself if needed"**: it can't see its own context size and won't (seen twice).

**Fixer scope.** Only the review's findings for this chunk. A pre-existing issue in shared code (a core handler, a shared route) is its own small fix - head-sized if ≤ 10 lines - not item 5 of the fixer's list.

### Route by size - don't send an agent to change one line

A cold agent costs 20-30k tokens before it changes anything (it reads the rules, finds the files, runs checks). So:

| Fix | Who |
|---|---|
| Location known, ≤ ~10 lines (typo, one condition, a missing guard) | **Head does it itself**: open only those lines (`offset`/`limit`), edit, run the one relevant test file, commit. ~2-5k |
| Several known spots, mechanical (rename, text, docs) | one **Haiku** agent with the exact list |
| Needs understanding, new tests, or many files | **Sonnet** fixer with the findings pasted |
| A whole feature | **Sonnet** worker |

### Waste to cut, per role

- **Head:** re-reading reports or screenshots already seen; more than 2-4 screenshots; full test output (filter to the summary line); hook output repeated every reply (use the `.worker-active` marker); long replies to the owner - a short table beats paragraphs.
- **Worker:** reading the same old file more than once (take notes in the plan the first time); exploring the repo to find what the brief could have named; running the full e2e suite after every change - run the one spec file while iterating and the full suite once at the end; looking at every screenshot - desktop + phone of each new screen is enough.
- **Fixer:** reading the whole rules file and repo again - the brief gives the exact findings and files; re-running the full suite for each finding - the touched test file, then the full check once.
- **Reviewer:** reviewing everything - review the diff against 3-5 named risks; running suites to "see" - run only what confirms a suspected finding.
- **Everyone:** reports ≤ 15 lines, no code pasted.
- **Everyone:** run tests with a quiet reporter and read only the summary (`npx playwright test <spec> --reporter=line 2>&1 | tail -5`, `npm run check 2>&1 | tail -5`); full output only for a failing test, and then only that test's block.

## Design gate - no new UI without a mockup the owner picked

Passing tests, verify and review says nothing about whether a screen looks good or is pleasant to use. A new page, a redesign, a new theme/colours/frames, or any new visual element **must** go through this before code (a faithful port of an old screen copies the old look instead and skips it):

1. **Head writes the design direction**, not just "make page X": who uses it and how (the flow step by step), mood and references, what must NOT happen (the owner's own words - e.g. "no AI slop", "don't reuse the site's default theme"), states to cover (empty, waiting for the other person, error, phone).
2. **Design worker researches outside references** (web search: real products of that kind - e.g. real photobooth apps and photo-strip frames, music apps), lists 5-10 with what to take from each, then builds **2-3 clearly different mockups** as static HTML (desktop + phone, real-looking content, every state) using the design skills above. No generic gradient-pill-card look.
3. **Publish the mockups as one private artifact page**; the owner picks/changes one. Quote their choice in the plan.
4. The code worker's brief carries the chosen mockup file as the reference; the head compares the final screenshots side by side with the mockup. The reviewer also reviews UX/visual against the mockup, and **its design suggestions are applied** (or the reason for not applying is written in the plan).

## State lives in files, not in the chat

- A **state file** in the repo (e.g. `ROUNDS.md`, or whatever the project uses): queue, status per chunk, things the owner must check by hand at the end. Update it at every merge.
- The project's rules file (`AGENTS.md` / `CLAUDE.md`) points to it, so any new session can pick up from it.
- Every 2-3 chunks, or when the context is large: tell the user to `/clear` and say "continue". Nothing is lost - it is all in git and the state file.

## The development loop (default)

Every chunk goes round the AI-native SDLC loop. Use the project's own sequence if its rules file defines one; otherwise this is the default, one commit per step:

1. **Intent** - the problem, the outcome, and a checklist of what exists today (when rewriting, list every feature of the old version so nothing is dropped silently)
2. **Spec** - requirements, acceptance criteria, and a "differs from before" table: every change from the old behaviour with its reason
3. **Plan** - files that change, order of work, risks and how each is guarded, proof (which tests show it works), an approval line quoting the owner's actual words and date; later sections "differs from plan" and "not done / not tested", filled in honestly
4. **Code + test** - tests first, **run and seen failing**, then code until green
5. **Review** - a fresh read-only agent; fixes go back through step 4
6. **Deploy** - the real build and the project's closing checks, then merge (pushing or a real deploy only when the owner says so)
7. **Maintain -> new intent** - leftovers, bugs and ideas go to the backlog/state file and become the next chunk's intent

Inside step 4, trust the checks in this order (inverted trust pyramid) and fix a mistake at the highest layer that can catch it:

1. **Architecture** - make the wrong thing impossible to write (types, one module owning a concern)
2. **Lint / types / unit tests** - one check command, must be green before anyone says "done"
3. **Verify** - the app running on throwaway data, browser tests, and screenshots actually looked at (layout bugs pass tests)
4. **Prose rules** - the rules file; add a rule only when 1-3 cannot catch the mistake
5. **Human review** - the owner, at the end, with a checklist of what only a person can try (real devices, real data, real services)

A new check must be seen failing once before it is trusted. Never claim more than a check proves.

## Loop

0. **First time in a project:** no state file yet → copy `templates/STATE.md` (and `templates/REVIEW.md`, `templates/rules-snippet.md` if the project has no loop/review rules) from the skills repo, fill them with the owner, point the rules file at the state file. Find the skills repo with `git -C ~/.claude/skills/lean-orchestrator rev-parse --show-toplevel` (the skill is a link into it).
1. **Status:** `git status`, current branch, read the state file. Resume a half-done chunk instead of starting a new one.
2. **Open:** branch for the chunk; mark it in progress in the state file.
3. **Brief the worker** (background). Keep it short; point to files instead of pasting them:
   > Project `<path>`. Read `<rules file>`, `<state file>`, `<review rules>` and a finished chunk as the model (`<example>`). You are the worker for `<chunk>` on branch `<branch>` (already checked out).
   > Goal: `<1-5 lines>`. Not in scope: `<cut>`.
   > Reference: `<old code / designs>`. Use what exists: `<APIs, shared parts>`.
   > Steps, one commit each: `<the project's own sequence, or: intent -> spec -> plan (see the development loop)>` -> tests, **run and seen failing** -> code -> `<check command>` -> `<browser/e2e command>` -> look at screenshots (desktop + phone) and fix -> commit. Check current library docs (context7) before using an API you are unsure of.
   > Never: `<project's forbidden paths and actions>`; push/merge/switch branch.
   > Report briefly, no code: commits, tests seen red, check results, what the screenshots show, differences from plan, what is untested.
   **Design chunks - check every state, not the first screen:** the worker's e2e must screenshot every interactive state (menus, dialogs, pickers, empty, error) on desktop + phone, and the head looks at each one side by side with the mockup before showing the owner. Any "kept the old look" / "moved to ideas" about appearance in a report goes to the owner as a question, never passes silently (a menu in the old style slipped through this way). **Start the context alarm with every worker:** `node <skills-repo>/skills/productivity/token-analyst/token-watch.mjs <project-dir> --limit <L>` with L = 80000 for fix lists / re-skins, 100000 for one new feature, never above 120000 (a cold worker already sits at 40-50k before its first edit, so lower limits only add hand-overs; the real lever is splitting the chunk so it fits) in the background (exits when any running subagent passes the limit). A limit written only in the brief is not enforced. When it fires: tell the worker (SendMessage) to commit what's done, write what's left in the plan and report; the next part goes to a fresh worker that reads the plan. Wait for the notification - do not poll, do not touch its files. A red check meanwhile is normal: don't react to it, and if the project's stop-hook supports a `.worker-active` marker, create it before the worker starts and remove it when the report arrives.
4. **Head check (short):** run the check command; open 2-4 key screenshots; read code yourself only where it deletes or changes real files or data. If tests were never seen red, record that in the chunk's docs - never hide it.
5. **Review -> fix:** reviewer brief = scope (`git diff <base>...<branch>`), the project's review rules from disk, the 3-5 riskiest things for this chunk. Hand the full report to a fresh fixer. Head runs the check and commits.
6. **Close:** the project's closing checks (real build, audit...), merge with a message that says what was done, review results, what is untested, refused commands. Update the state file and the owner's end-checklist.
7. **Retro:** run the `loop-retro` skill - note the `<usage>` of each agent this chunk, pick the 1-3 biggest wastes or repeated problems, change a check/brief/skill, record it in the skills repo's `RETROS.md`, push. Keep it to a few minutes.
8. **Fresh context:** every 2-3 chunks, or once the head has read a lot, tell the owner to `/clear` and say "continue".
9. **End of queue:** one report to the owner with the end-checklist and how to verify.

## Always ask the owner first

Deleting or changing real data, pushing, rewriting git history, anything that was refused permission (say what was refused - never work around it). An advance hand-over ("continue and I'll check at the end") covers the loop, not these.

**A worker may not decide to drop or weaken something the owner expects** - a lock/passcode, a feature, an entry point, a behaviour every similar page has. Writing it in the spec's "differs from before" table is not consent. When a worker hits a blocker that pushes it that way (e.g. "the setting lives in real data I can't touch"), it stops that part and reports; the head asks the owner with the options (e.g. "add the setting yourself, then I lock it"), and merges nothing that ships the weaker version meanwhile. Before every merge the head reads the spec's differs-from-before table and asks about any row that removes or weakens something.

## When not to use

Small tasks: briefing a cold agent costs more than doing it. Delegate only chunks big enough to brief in a few lines.
