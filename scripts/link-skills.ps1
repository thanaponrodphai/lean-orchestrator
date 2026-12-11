# Links every skill in this repo into ~/.claude/skills on Windows (junctions need no admin rights).
$repo = Split-Path -Parent $PSScriptRoot
$target = Join-Path $HOME ".claude\skills"
New-Item -ItemType Directory -Force $target | Out-Null
Get-ChildItem (Join-Path $repo "skills") -Directory | ForEach-Object { Get-ChildItem $_.FullName -Directory } | ForEach-Object {
  if (-not (Test-Path (Join-Path $_.FullName "SKILL.md"))) { return }
  $link = Join-Path $target $_.Name
  if (Test-Path $link) {
    $item = Get-Item $link -Force
    if (-not $item.LinkType) { Write-Output "skip $($_.Name): $link exists and is not a link"; return }
    $item.Delete()
  }
  New-Item -ItemType Junction -Path $link -Target $_.FullName | Out-Null
  Write-Output "linked $($_.Name)"
}
