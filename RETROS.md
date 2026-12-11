# Retros

What each loop taught, newest first. Each entry changed something in this repo or in the project's checks. Projects are described by kind only (this repo is public).

## 2026-12-12 - rewriting a personal Next.js site page by page (rounds 1-10, before and after lean-orchestrator)

- Cost: the head session reached ~530k tokens in context, resent on every reply - by far the largest cost. Workers 95-165k each, reviewers 110-180k, a web read 20k.
- Waste: the head read old code and wrote features itself for 9 rounds  ->  Change: `lean-orchestrator` (thin head, Sonnet workers, fresh session every 2-3 chunks, state in a file).
- Waste: a worker wrote tests first but never ran them red; the review then found real bugs  ->  Change: brief template says "run and seen failing"; the fixer brief repeats it per finding.
- Waste: a "check before stop" hook printed the same red type errors into the head's context on every reply while a worker was mid-way (~8 times)  ->  Change: hub step "while a worker owns the tree, a red check is expected"; projects should make such hooks quiet while a worker runs (see templates/rules-snippet.md).
- Waste: very long shell heredocs failed on Windows and ate backslashes in regexes  ->  Change: brief template says write files with the editor tools.
- Waste: a reviewer judged against a stale copy of the rules injected into its context  ->  Change: `round-review` reads rules from disk.
- Waste: a rewrite silently dropped an old feature; stricter validation rejected data the old code had written  ->  Change: `legacy-rewrite` (checklist first, differs-from-before table, old rows must still validate).
- Kept: independent review every round found real bugs each time (data loss paths, realtime divergence, security holes); tests red first; screenshots actually looked at.
