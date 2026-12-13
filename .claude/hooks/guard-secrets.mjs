#!/usr/bin/env node
// PreToolUse hook: stops Claude Code from reading or changing secret files (.env, .env.local, keys)
// and from dumping the environment. Exit code 2 blocks the tool call and shows the reason to Claude.
// Allowed: .env.example / .env.sample (templates without values).
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const SECRET_FILE = /^(\.env(\..+)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)|\.npmrc|\.netrc)$/i;
const TEMPLATE = /^\.env\.(example|sample|template)$/i;
const isSecretPath = (p) => {
  const name = basename(String(p).replace(/["'`]/g, ""));
  return SECRET_FILE.test(name) && !TEMPLATE.test(name);
};

// A shell command touches a secret if any word in it names a secret file, or it dumps the environment.
const SECRET_WORD = /(^|[\s"'`=:/<>|;&(])(\.env(\.[\w.-]+)?|[\w.-]+\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)|\.npmrc|\.netrc)(?=$|[\s"'`;|&)>])/gi;
const ENV_DUMP = /(^|[;&|(]\s*|\$\(\s*)(printenv|env|export\s+-p|set|declare\s+-x)\s*($|[;&|)>])|\/proc\/[^\s]*\/environ|process\.env\b(?!\.)|os\.environ\b(?!\.get|\[)/i;

function check(tool, input) {
  const paths = [input.file_path, input.notebook_path, input.path].filter(Boolean);
  if (paths.some(isSecretPath)) return `${tool} on a secret file (${paths.join(", ")})`;
  if (tool === "Glob" || tool === "Grep") {
    const pattern = `${input.pattern ?? ""} ${input.glob ?? ""}`;
    if (/\.env(?!\.(example|sample|template))\b/i.test(input.glob ?? "") || (tool === "Glob" && /\.env\b(?!\.(example|sample|template))/i.test(pattern)))
      return `${tool} pattern that targets .env files`;
  }
  if (tool === "Bash" && typeof input.command === "string") {
    const cmd = input.command;
    for (const m of cmd.matchAll(SECRET_WORD)) if (!TEMPLATE.test(m[2])) return `shell command that names ${m[2]}`;
    if (ENV_DUMP.test(cmd)) return "shell command that prints environment variables";
  }
  return null;
}

let data = {};
try { data = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { process.exit(0); }
const reason = check(data.tool_name ?? "", data.tool_input ?? {});
if (reason) {
  process.stderr.write(
    `Blocked by .claude/hooks/guard-secrets.mjs: ${reason}. Secrets stay out of Claude's context. ` +
    `Ask the person to check or change the value themselves (for Zoho: npm run zoho:check).\n`,
  );
  process.exit(2);
}
