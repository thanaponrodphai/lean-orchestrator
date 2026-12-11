#!/usr/bin/env sh
# Links every skill in this repo into ~/.claude/skills (for working on the skills themselves).
set -e
repo="$(cd "$(dirname "$0")/.." && pwd)"
target="$HOME/.claude/skills"
mkdir -p "$target"
for skill in "$repo"/skills/*/*/; do
  name="$(basename "$skill")"
  [ -f "$skill/SKILL.md" ] || continue
  if [ -e "$target/$name" ] && [ ! -L "$target/$name" ]; then
    echo "skip $name: $target/$name exists and is not a link"
    continue
  fi
  ln -sfn "${skill%/}" "$target/$name"
  echo "linked $name"
done
