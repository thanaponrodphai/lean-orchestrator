# lean-orchestrator

A Claude Code skill: run long project work token-lean. A thin supervising session, Sonnet workers that do whole chunks, a fresh reviewer, state kept in a file. Includes the default AI-native SDLC loop (intent → spec → plan → code + test → review → deploy → maintain) and the inverted trust pyramid.

## Install on another computer

```sh
git clone <repo-url> ~/.claude/skills/lean-orchestrator
```

Windows (PowerShell): `git clone <repo-url> "$HOME\.claude\skills\lean-orchestrator"`

Update later: `git -C ~/.claude/skills/lean-orchestrator pull`

## Use

In a project, type "ทำต่อ" / "continue" or `/lean-orchestrator`. The project needs a rules file (`AGENTS.md` or `CLAUDE.md`) and a state file (e.g. `ROUNDS.md`) that the rules file points to.
