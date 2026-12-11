# thana-skills

Claude Code skills for running long project work the token-lean way: a thin supervising session, Sonnet workers that do whole chunks, a fresh reviewer, state kept in a file - around the AI-native SDLC loop (intent → spec → plan → code + test → review → deploy → maintain).

## Layout

```
skills/
  productivity/   how work is run
  engineering/    how work is done and checked
.claude-plugin/   plugin manifest
scripts/          link-skills.sh / link-skills.ps1
```

Each skill is a folder with a `SKILL.md`.

## Install

```sh
npx skills add thanaponrodphai/lean-orchestrator
```

(works once the repo is public; for a private repo use the clone below)

Or clone and link (also the way to work on the skills):

```sh
git clone https://github.com/thanaponrodphai/lean-orchestrator.git ~/claude-skills
~/claude-skills/scripts/link-skills.sh            # macOS / Linux / Git Bash
```

```powershell
git clone https://github.com/thanaponrodphai/lean-orchestrator.git "$HOME\claude-skills"
& "$HOME\claude-skills\scripts\link-skills.ps1"   # Windows (junctions)
```

Update: `git -C ~/claude-skills pull` - links follow automatically.

## Reference

### productivity
- **[lean-orchestrator](skills/productivity/lean-orchestrator/SKILL.md)** - the hub. Head/worker/reviewer roles by model, state in a file, the development loop and inverted trust pyramid, and which skill each step hands work to.

### engineering
- **[round-review](skills/engineering/round-review/SKILL.md)** - independent read-only review of a finished chunk: three passes, severity, how each finding was confirmed.
- **[legacy-rewrite](skills/engineering/legacy-rewrite/SKILL.md)** - rewrite old code without silently dropping features: checklist first, "differs from before" table, old data still readable.

### Skills the hub calls when installed (not in this repo)
`interview-me`, `idea-refine`, `spec-driven-development`, `planning-and-task-breakdown`, `test-driven-development`, `incremental-implementation`, `source-driven-development`, `debugging-and-error-recovery`, `security-and-hardening`, `shipping-and-launch`, `buddhist-method`, `anthropic-skills:ponytail`, the `frontend-design` and `context7` plugins.
