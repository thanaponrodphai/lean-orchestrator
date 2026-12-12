#!/usr/bin/env node
// Watch running subagents and exit as soon as one passes a context limit.
// The head starts this in the background next to each worker; the exit is the alarm
// (the worker cannot see its own context size, so a limit written in the brief is not enforced).
// Usage: node token-watch.mjs [project-dir] [--limit 150000] [--every 30]
//   Exits 0 with "OVER <limit>: <agent> context <n>" when a subagent log written since the watch
//   started (so finished agents never trigger it) and modified in the last
//   10 minutes reports a context above the limit. Follows only the first worker that writes after
//   it starts; exits 3 when that worker stops writing for 5 minutes, 2 when nothing runs for 15.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name, d) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : d;
};
const limit = flag("--limit", 150000);
const every = flag("--every", 30) * 1000;
const positional = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const projectDir = path.resolve(positional[0] ?? process.cwd());
const logRoot = path.join(os.homedir(), ".claude", "projects", projectDir.replace(/[^a-zA-Z0-9]/g, "-"));
const started = Date.now();
let target = null; // the first subagent log written after the watch began: this watch follows only that worker

function lastContext(file) {
  const lines = fs.readFileSync(file, "utf8").trimEnd().split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const u = JSON.parse(lines[i])?.message?.usage;
      if (u) return (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
    } catch { /* partial line */ }
  }
  return 0;
}

function describe(file) {
  try { return JSON.parse(fs.readFileSync(file.replace(/\.jsonl$/, ".meta.json"), "utf8")).description ?? path.basename(file); }
  catch { return path.basename(file); }
}

function tick() {
  let newest = 0;
  for (const s of fs.existsSync(logRoot) ? fs.readdirSync(logRoot) : []) {
    const sub = path.join(logRoot, s, "subagents");
    if (!fs.existsSync(sub)) continue;
    for (const f of fs.readdirSync(sub).filter((n) => n.endsWith(".jsonl"))) {
      const file = path.join(sub, f);
      const m = fs.statSync(file).mtimeMs;
      newest = Math.max(newest, m);
      if (m < started || Date.now() - m > 10 * 60 * 1000) continue; // only logs written since the watch began
      if (!target) target = file;
      if (file !== target) continue;
      const ctx = lastContext(file);
      if (ctx > limit) {
        console.log(`OVER ${limit}: ${describe(file)} context ${ctx}`);
        process.exit(0);
      }
    }
  }
  if (target && Date.now() - fs.statSync(target).mtimeMs > 5 * 60 * 1000) {
    console.log(`done: ${describe(target)} stopped writing (worker finished)`);
    process.exit(3);
  }
  if (Date.now() - Math.max(newest, started) > 15 * 60 * 1000) {
    console.log("no subagent activity for 15 minutes");
    process.exit(2);
  }
}

tick();
setInterval(tick, every);
