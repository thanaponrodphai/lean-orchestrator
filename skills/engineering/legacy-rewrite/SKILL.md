---
name: legacy-rewrite
description: Rewrite an old page, feature or module on a new base without silently dropping anything - feature checklist from the old code first, a "differs from before" table in the spec, tests derived from the checklist. Use when porting, migrating or rewriting existing code (JS to TS, old framework to new, "rewrite this page"), or when a rewrite is reported to have lost a feature.
---

# Legacy rewrite

The classic failure: the new version looks better and quietly lacks things the old one did. Users notice; tests don't, because nobody wrote them.

## Workflow

1. **Freeze the old code.** Keep it in the repo read-only (e.g. `_legacy/`), never imported. It is the reference, not a dependency.
2. **Checklist before code.** Read the old version end to end and list every behaviour a user could notice: screens, buttons and their labels, texts (verbatim), animations, keyboard and touch, deep links, defaults, limits, empty and error states, what is saved and where. Put it in the intent as checkboxes.
3. **Differs-from-before table in the spec.** Columns: old | new | why. Every intended change goes here - security fixes, removed features, new limits, renamed routes. Anything not in the table must behave as before.
4. **Data stays.** Same schema, same storage format, old rows readable without conversion. Test with rows written the way the old code wrote them (old separators, old encodings, old optional fields). Stricter validation must still accept what old data contains.
5. **Tests from the checklist.** Each checklist item maps to a test or to a table row explaining why it changed. Run them before the new code exists and see them fail.
6. **Compare screenshots** of the new version against the old behaviour on desktop and phone.
7. **Close:** tick the checklist; anything unticked is either in the table or listed as not done.

## Rules

- Copy data (question lists, texts, configs) from the old file mechanically, not by retyping.
- A feature removed on purpose is a table row with a reason, never a silent omission.
- Odd old behaviour (tie-breaks, ordering, rounding) is kept unless the table says otherwise - users rely on it.
