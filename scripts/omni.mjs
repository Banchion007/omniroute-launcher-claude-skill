#!/usr/bin/env node
// Helper for the omniroute-launcher skill. Works on Windows, macOS and Linux.
// Usage: node omni.mjs check | install-shortcut | remove-shortcut
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const win = process.platform === "win32";
const binDir = path.join(os.homedir(), ".local", "bin");
const shortcut = path.join(binDir, win ? "claude-omni.cmd" : "claude-omni");
const MARK = "omniroute-launcher skill";

// Only fixed command strings are passed here. A shell is needed for .cmd files on Windows.
function run(command) {
  const r = spawnSync(command, { shell: true, encoding: "utf8", timeout: 60000, windowsHide: true });
  return { ok: r.status === 0, out: String(r.stdout ?? "") };
}
function version(command) {
  const r = run(command);
  const m = r.ok && r.out.match(/^\d+\.\d+\.\d+/m);
  return m ? m[0] : null;
}
function nodeOk() {
  const [a, b, c] = process.versions.node.split(".").map(Number);
  if (a === 22) return b > 22 || (b === 22 && c >= 2);
  return a >= 24 && a < 27;
}
function onPath() {
  const same = (p) => {
    const full = path.resolve(p);
    return win ? full.toLowerCase() : full;
  };
  return (process.env.PATH ?? "").split(path.delimiter).filter(Boolean).some((p) => same(p) === same(binDir));
}
const pathHelp = win
  ? `[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path","User") + ";$env:USERPROFILE\\.local\\bin", "User")`
  : `Add this line to ~/.zshrc or ~/.bashrc: export PATH="$HOME/.local/bin:$PATH"`;

function ours() {
  try {
    return fs.readFileSync(shortcut, "utf8").includes(MARK);
  } catch {
    return false;
  }
}
// true, false, or null when the list could not be read
function hasProvider() {
  const r = run("omniroute providers list --json");
  if (!r.ok) return null;
  const start = r.out.search(/^\{/m);
  if (start < 0) return null;
  try {
    const list = JSON.parse(r.out.slice(start)).providers;
    return Array.isArray(list) ? list.length > 0 : null;
  } catch {
    return null;
  }
}
const print = (o) => console.log(JSON.stringify(o, null, 2));

function check() {
  const omniroute = version("omniroute --version");
  const s = {
    node: process.versions.node,
    node_ok: nodeOk(),
    omniroute,
    claude_code: version("claude --version"),
    provider_connected: omniroute ? hasProvider() : false,
    shortcut: ours() ? shortcut : null,
    on_path: onPath(),
    routed_now: /^https?:\/\/(127\.0\.0\.1|localhost):20128\b/.test(process.env.ANTHROPIC_BASE_URL ?? ""),
  };
  s.next = !s.node_ok ? "update_node"
    : !s.omniroute ? "install_omniroute"
    : !s.claude_code ? "install_claude_code"
    : s.provider_connected === false ? "add_provider"
    : !s.shortcut || !s.on_path ? "install_shortcut"
    : "ready";
  if (s.provider_connected === null) {
    s.note = "Could not read the provider list. Run: omniroute launch claude --doctor";
  }
  print(s);
}

function install() {
  if (fs.existsSync(shortcut) && !ours()) {
    print({ ok: false, error: `${shortcut} already exists and was not made by this skill. Left unchanged.` });
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(binDir, { recursive: true });
  const body = win
    ? `@echo off\r\nrem Made by the ${MARK}\r\nomniroute launch claude -- %*\r\n`
    : `#!/bin/sh\n# Made by the ${MARK}\nexec omniroute launch claude -- "$@"\n`;
  fs.writeFileSync(shortcut, body, { mode: 0o755 });
  const ok = onPath();
  print({ ok: true, shortcut, on_path: ok, ...(ok ? {} : { path_help: pathHelp }) });
}

function remove() {
  if (!fs.existsSync(shortcut)) return print({ ok: true, removed: false, note: "No shortcut found." });
  if (!ours()) {
    print({ ok: false, error: `${shortcut} was not made by this skill. Left unchanged.` });
    process.exitCode = 1;
    return;
  }
  fs.unlinkSync(shortcut);
  print({ ok: true, removed: true, shortcut });
}

const commands = { check, "install-shortcut": install, "remove-shortcut": remove };
const command = commands[process.argv[2]];
if (command) command();
else {
  console.error("Usage: node omni.mjs check | install-shortcut | remove-shortcut");
  process.exitCode = 2;
}
