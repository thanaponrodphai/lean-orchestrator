# Retros

What each loop taught, newest first. Each entry changed something in this repo or in the project's checks. Projects are described by kind only (this repo is public).

## 2026-12-12 - two-device camera feature on an existing realtime room

- Cost: worker 223k / 86 tool uses / 24 min (budget ~150k); reviewer (Opus) 91k (within 100k); fixer 115k+ across two sessions (budget 30k); head small (reports + 2 screenshots, no code read).
- Waste: worker over budget for the second chunk in a row - one brief held realtime sync + camera UI + file save + two-context e2e, and the worker re-ran e2e many times  ->  Change: SKILL.md "Split before briefing": two or more heavy parts = separate chunks.
- Waste: fixer got 5 findings including an unrelated pre-existing body-size cap in a shared handler; then the session ended mid-fix and the resumed fixer re-read everything  ->  Change: SKILL.md "Fixer scope": shared-code issues are their own small fix.
- Waste: acceptance boxes in the spec left unticked and full verify not re-run after a test change; close-round caught it  ->  Kept the gate; the head now runs full verify itself before close-round.
- Kept: reviewer focused on 5 named risks, no important findings, all minor ones fixed test-first; tests red first; reused the existing realtime room instead of a second mechanism.

## 2026-12-12 - read-only port of a large page (calendar, covers, custom books)

- Cost: worker 339k tokens / 122 tool uses / 30 min (budget ~150k); head ~10k (2 screenshots, one check).
- Waste: one chunk covered a ~2,000-line old UI plus seed data plus a shared-player change  ->  Change: budget rule "split chunks needing > ~150k" made concrete: brief names the files to read and the finished chunk to copy; worker iterates with one spec file, full suite once.
- Waste: risk of sending agents for one-line fixes (~20-30k each)  ->  Change: "Route by size" table - the head fixes known ≤10-line issues itself.
- Kept: tests seen red first on all new files; screenshots checked desktop + phone.

## 2026-12-12 - rewriting a personal Next.js site page by page (rounds 1-10, before and after lean-orchestrator)

- Cost: the head session reached ~530k tokens in context, resent on every reply - by far the largest cost. Workers 95-165k each, reviewers 110-180k, a web read 20k.
- Waste: the head read old code and wrote features itself for 9 rounds  ->  Change: `lean-orchestrator` (thin head, Sonnet workers, fresh session every 2-3 chunks, state in a file).
- Waste: a worker wrote tests first but never ran them red; the review then found real bugs  ->  Change: brief template says "run and seen failing"; the fixer brief repeats it per finding.
- Waste: a "check before stop" hook printed the same red type errors into the head's context on every reply while a worker was mid-way (~8 times)  ->  Change: hub step "while a worker owns the tree, a red check is expected"; projects should make such hooks quiet while a worker runs (see templates/rules-snippet.md).
- Waste: very long shell heredocs failed on Windows and ate backslashes in regexes  ->  Change: brief template says write files with the editor tools.
- Waste: a reviewer judged against a stale copy of the rules injected into its context  ->  Change: `round-review` reads rules from disk.
- Waste: a rewrite silently dropped an old feature; stricter validation rejected data the old code had written  ->  Change: `legacy-rewrite` (checklist first, differs-from-before table, old rows must still validate).
- Kept: independent review every round found real bugs each time (data loss paths, realtime divergence, security holes); tests red first; screenshots actually looked at.

## 2026-12-12 - new pages shipped looking like generic AI output (photobooth, music page)

- Cost: photobooth worker ~220k tokens; passed check, verify, review and head screenshot glance - owner rejected UI, colours, frames and UX outright.
- Waste: head briefed "build page X" with no design direction, no outside references, no mockup; the owner's standing words ("no AI slop", "not the old theme") never reached the worker; missing features (both cameras before start, frame previews, many frames, naming who joined, music page reached from the player menu) slipped because nothing checked the flow  ->  Change: "Design gate" in lean-orchestrator - head writes direction + owner's words, design worker researches real references and makes 2-3 mockups, owner picks, code copies the mockup, reviewer checks UX against it and its design suggestions are applied.
- Kept: faithful ports skip the gate (they copy the old look).

## Owner score 20/100 (rewrite project, music + photobooth redesign rounds)

- Problems: workers past the context budget three times (limit was only text in the brief); design results matched the brief's list but not the mockup's layout; a popup in the old style passed because only the first screen was screenshotted; the head's own palette guesses were rejected twice before using online and owner-supplied references.
- Changes: `token-watch.mjs` alarm (seen red, then fixed a false alarm on finished agents); head splits chunks; every interactive state screenshotted and compared with the mockup; appearance leftovers go to the owner; quiet test output; Anthropic cost guidance table in token-analyst.
- Check next round: no worker over its limit; owner finds no mismatch the head did not report first.
