#!/usr/bin/env node
// Token report from Claude Code session logs - real numbers, no estimates.
// Usage: node token-report.mjs [project-dir] [--since YYYY-MM-DD] [--session <id>] [--json]
//   project-dir: the repo you work in (default: cwd). Its logs live in
//   ~/.claude/projects/<dir with every non-alphanumeric char replaced by "-">/
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const asJson = args.includes("--json");
const since = flag("--since");
const onlySession = flag("--session");
const positional = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const projectDir = path.resolve(positional[0] ?? process.cwd());

const slug = projectDir.replace(/[^a-zA-Z0-9]/g, "-");
const logRoot = path.join(os.homedir(), ".claude", "projects", slug);
if (!fs.existsSync(logRoot)) {
  console.error(`No logs at ${logRoot}`);
  process.exit(1);
}

// One log file -> totals. Assistant messages carry message.usage; the same
// message id can appear on several lines (one per content block), count it once.
function readLog(file) {
  const t = { turns: 0, input: 0, cacheWrite: 0, cacheRead: 0, output: 0, peak: 0, models: {}, first: null, last: null };
  const seen = new Set();
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.includes('"usage"')) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const m = rec.message;
    if (!m?.usage || m.role !== "assistant") continue;
    if (since && rec.timestamp && rec.timestamp < since) continue;
    const id = m.id ?? rec.uuid;
    if (seen.has(id)) continue;
    seen.add(id);
    const u = m.usage;
    const ctx = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
    t.turns++;
    t.input += u.input_tokens ?? 0;
    t.cacheWrite += u.cache_creation_input_tokens ?? 0;
    t.cacheRead += u.cache_read_input_tokens ?? 0;
    t.output += u.output_tokens ?? 0;
    t.peak = Math.max(t.peak, ctx);
    if (m.model) t.models[m.model] = (t.models[m.model] ?? 0) + 1;
    if (rec.timestamp) {
      t.first ??= rec.timestamp;
      t.last = rec.timestamp;
    }
  }
  return t;
}

const mainModel = (t) => Object.entries(t.models).sort((a, b) => b[1] - a[1])[0]?.[0]?.replace(/^claude-/, "") ?? "?";
const k = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n));

const sessions = [];
for (const name of fs.readdirSync(logRoot)) {
  if (!name.endsWith(".jsonl")) continue;
  const id = name.slice(0, -6);
  if (onlySession && id !== onlySession) continue;
  const head = readLog(path.join(logRoot, name));
  const agents = [];
  const subDir = path.join(logRoot, id, "subagents");
  if (fs.existsSync(subDir)) {
    for (const f of fs.readdirSync(subDir)) {
      if (!f.endsWith(".jsonl")) continue;
      const t = readLog(path.join(subDir, f));
      if (!t.turns) continue;
      let meta = {};
      try { meta = JSON.parse(fs.readFileSync(path.join(subDir, f.replace(/\.jsonl$/, ".meta.json")), "utf8")); } catch {}
      agents.push({ description: meta.description ?? f, type: meta.agentType ?? "?", ...t });
    }
  }
  if (!head.turns && !agents.length) continue;
  agents.sort((a, b) => (a.first ?? "").localeCompare(b.first ?? ""));
  sessions.push({ id, head, agents });
}
sessions.sort((a, b) => (a.head.first ?? "").localeCompare(b.head.first ?? ""));

if (asJson) {
  console.log(JSON.stringify(sessions, null, 2));
  process.exit(0);
}

// "processed" = everything the model read or wrote this turn (input + cache write + cache read + output).
// Cache reads are billed far cheaper than the rest, so both columns matter.
const row = (label, t) =>
  [label.slice(0, 44).padEnd(44), mainModel(t).padEnd(12), String(t.turns).padStart(5), k(t.output).padStart(7),
   k(t.input + t.cacheWrite).padStart(8), k(t.cacheRead).padStart(8), k(t.peak).padStart(7)].join(" ");
const header = ["who".padEnd(44), "model".padEnd(12), "turns".padStart(5), "out".padStart(7), "fresh-in".padStart(8), "cache-rd".padStart(8), "peak".padStart(7)].join(" ");

let grand = { out: 0, fresh: 0, read: 0 };
for (const s of sessions) {
  console.log(`\nsession ${s.id.slice(0, 8)}  ${s.head.first?.slice(0, 16) ?? ""} -> ${s.head.last?.slice(11, 16) ?? ""}`);
  console.log(header);
  console.log(row("HEAD (main session)", s.head));
  for (const a of s.agents) console.log(row("  " + a.description, a));
  for (const t of [s.head, ...s.agents]) {
    grand.out += t.output;
    grand.fresh += t.input + t.cacheWrite;
    grand.read += t.cacheRead;
  }
}
console.log(`\nTOTAL  out ${k(grand.out)} · fresh-in ${k(grand.fresh)} · cache-read ${k(grand.read)}`);
console.log("fresh-in = uncached input + cache writes (full price or more) · cache-read = cheap re-reads of context · peak = largest single-turn context");
