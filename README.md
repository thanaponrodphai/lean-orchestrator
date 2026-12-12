# jonro-skills

Claude Code skills for running long project work the token-lean way: a thin supervising session, Sonnet workers that do whole chunks, a fresh reviewer, state kept in a file - around the AI-native SDLC loop (intent → spec → plan → code + test → review → deploy → maintain), with a short retro after every loop that feeds back into these skills.

The skills are tested on real work: every retro that changes something is recorded in [RETROS.md](RETROS.md).

## Install

```sh
npx skills add thanaponrodphai/jonro-skills
```

Or clone and link (updates with `git pull`, and the way to work on the skills):

```sh
git clone https://github.com/thanaponrodphai/jonro-skills.git ~/claude-skills
~/claude-skills/scripts/link-skills.sh            # macOS / Linux / Git Bash
```

```powershell
git clone https://github.com/thanaponrodphai/jonro-skills.git "$HOME\claude-skills"
& "$HOME\claude-skills\scripts\link-skills.ps1"   # Windows (junctions, no admin)
```

Update: `git -C ~/claude-skills pull` - links follow automatically.

## Start a project

1. Open Claude Code in the project and say "ทำต่อ" / "continue" (or `/lean-orchestrator`).
2. With no state file yet, the hub copies [templates/](templates/) into the project with you: `STATE.md` (queue), `REVIEW.md`, and a loop/approval snippet for `AGENTS.md` / `CLAUDE.md`.
3. Put the first chunks in the queue. From then on: "continue" runs the next chunk; `/clear` + "continue" every 2-3 chunks.

## Layout

```
skills/
  productivity/   how work is run
  engineering/    how work is done and checked
templates/        files a project needs to use the loop
RETROS.md         what each loop changed in these skills
.claude-plugin/   plugin manifest
scripts/          link-skills.sh / link-skills.ps1
```

## Reference

### productivity
- **[lean-orchestrator](skills/productivity/lean-orchestrator/SKILL.md)** - the hub. Roles by model, state in a file, the development loop and inverted trust pyramid, which skill each step hands work to.
- **[loop-retro](skills/productivity/loop-retro/SKILL.md)** - after each loop: where tokens and time went, the 1-3 biggest wastes, a concrete change to a check, brief or skill, recorded in RETROS.md.
- **[token-analyst](skills/productivity/token-analyst/SKILL.md)** - real token numbers from Claude Code session logs (head + every subagent) via `token-report.mjs`, tied to outcomes (accepted / rework / rejected); per-project ledger plus general lessons fed back into the skills.

### engineering
- **[round-review](skills/engineering/round-review/SKILL.md)** - independent read-only review of a finished chunk: three passes, severity, how each finding was confirmed.
- **[legacy-rewrite](skills/engineering/legacy-rewrite/SKILL.md)** - rewrite old code without silently dropping features: checklist first, "differs from before" table, old data still readable.

### Skills the hub calls when installed (not in this repo)
`interview-me`, `idea-refine`, `spec-driven-development`, `planning-and-task-breakdown`, `test-driven-development`, `incremental-implementation`, `source-driven-development`, `debugging-and-error-recovery`, `security-and-hardening`, `shipping-and-launch`, `buddhist-method`, `anthropic-skills:ponytail`, the `frontend-design` and `context7` plugins. Missing ones are skipped.
