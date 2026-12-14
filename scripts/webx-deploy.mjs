#!/usr/bin/env node
// `npm run hub:deploy`: build the preview (site + toolbar) and put it, with the WebX Hub, on a VM behind HTTPS.
// One origin serves both (https://<domain>/ and /__webx/*), so the site's CSP needs no change.
//
//   npm run hub:deploy -- <vm-ip> --key <ssh-private-key>   first time (remembered in .webx-deploy.json)
//   npm run hub:deploy                                       again, after changes
//   options: --domain hub.example.com (default <ip>.sslip.io)  --user ubuntu  --no-build  --dry-run (bundle only)
//
// Secrets are read from .env.local on this machine and copied straight to the VM (hub.env, chmod 600):
//   WEBX_HUB_SECRET                      created here on the first deploy (keeps client links stable)
//   WEBX_HUB_GITHUB_CLIENT_ID / _SECRET  GitHub OAuth app for team login (callback https://<domain>/__webx/auth/callback)
//   GITHUB_TOKEN                         fine-grained token for Fix with AI
//   ZOHO_*                               Zoho Sprints
// In GitHub Actions (.github/workflows/hub-deploy.yml) the same values come from Actions secrets instead.
// The VM needs ports 80 and 443 open in its cloud firewall (Oracle: subnet security list). setup.sh does the rest.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { npx } from "../qa/lib.mjs";
import { createHub, repoFromGit } from "../hub/core.mjs";

const CONF = ".webx-deploy.json";
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const saved = fs.existsSync(CONF) ? JSON.parse(fs.readFileSync(CONF, "utf8")) : {};
const ip = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")) ?? saved.ip;
const key = opt("--key") ?? saved.key;
const user = opt("--user") ?? saved.user ?? "ubuntu";
if (!ip || !key) {
  console.error("Usage: npm run hub:deploy -- <vm-ip> --key <path to the VM's SSH private key> [--domain hub.example.com]");
  process.exit(1);
}
const domain = opt("--domain") ?? saved.domain ?? `${ip.replace(/\./g, "-")}.sslip.io`;
if (!process.env.CI) fs.writeFileSync(CONF, JSON.stringify({ ip, key, user, domain }, null, 2) + "\n");

// Secrets: .env.local on this machine. Create the hub secret once and keep it there.
const ENV = ".env.local";
try {
  process.loadEnvFile(ENV);
} catch {}
const env = process.env;
if (!env.WEBX_HUB_SECRET && env.CI) {
  // A new secret on every CI run would break every client link already sent.
  console.error("WEBX_HUB_SECRET is missing. Copy it from .env.local into the repo's Actions secrets.");
  process.exit(1);
}
if (!env.WEBX_HUB_SECRET) {
  env.WEBX_HUB_SECRET = crypto.randomBytes(32).toString("base64url");
  fs.appendFileSync(ENV, `\n# WebX Hub (created by npm run hub:deploy; changing it invalidates client links)\nWEBX_HUB_SECRET=${env.WEBX_HUB_SECRET}\n`);
}
const repo = env.WEBX_SITE ?? repoFromGit() ?? "local/site";
const url = `https://${domain}`;

if (!args.includes("--no-build")) {
  console.log("› next build (with WebX toolbar, hub on the same origin)");
  const b = npx(["next", "build"], { stdio: "inherit", env: { ...env, WEBX_TOOLBAR: "1", WEBX_SITE: repo, WEBX_HUB_URL: "" } });
  if (b.status !== 0) {
    console.error("Build failed");
    process.exit(1);
  }
}

// Bundle: hub code, compose file, Caddyfile, site, hub.env.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "webx-deploy-"));
const put = (rel, data, mode) => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), data, { mode });
};
for (const f of ["Dockerfile", "core.mjs", "zoho.mjs", "server.mjs"]) fs.cpSync(path.join("hub", f), path.join(dir, "hub", f));
fs.cpSync("hub/deploy/docker-compose.yml", path.join(dir, "docker-compose.yml"));
put("setup.sh", fs.readFileSync("hub/deploy/setup.sh", "utf8").replace(/\r\n/g, "\n"), 0o755);
fs.cpSync("out", path.join(dir, "site"), { recursive: true });
put("domain", domain + "\n");
put("Caddyfile", caddyfile());

const hubEnv = {
  WEBX_HUB_SECRET: env.WEBX_HUB_SECRET,
  WEBX_HUB_URL: url,
  WEBX_SITES: JSON.stringify({ [repo]: { origins: [url] } }),
  GITHUB_CLIENT_ID: env.WEBX_HUB_GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: env.WEBX_HUB_GITHUB_CLIENT_SECRET,
  GITHUB_TOKEN: env.GITHUB_TOKEN,
  ...Object.fromEntries(Object.entries(env).filter(([k]) => k.startsWith("ZOHO_"))),
};
put("hub.env", Object.entries(hubEnv).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", 0o600);

if (args.includes("--dry-run")) {
  console.log(`Bundle (not uploaded): ${dir}`);
  process.exit(0);
}

console.log(`› uploading to ${user}@${ip}`);
const tgz = path.join(os.tmpdir(), `webx-${Date.now()}.tgz`);
run("tar", ["-czf", tgz, "-C", dir, "."]);
fs.rmSync(dir, { recursive: true, force: true });
const ssh = ["-i", key, "-o", "StrictHostKeyChecking=accept-new"];
run("scp", [...ssh, tgz, `${user}@${ip}:/tmp/webx.tgz`]);
fs.rmSync(tgz, { force: true });
run("ssh", [...ssh, `${user}@${ip}`, "mkdir -p ~/webx/site && find ~/webx/site -mindepth 1 -delete && tar -xzf /tmp/webx.tgz -C ~/webx && rm /tmp/webx.tgz && chmod 600 ~/webx/hub.env && bash ~/webx/setup.sh"]);

const hub = createHub({ secret: env.WEBX_HUB_SECRET, sites: {} });
console.log(`\nWebX preview + hub at ${url}  (first HTTPS certificate can take a minute)`);
console.log(`  team login:  ${hubEnv.GITHUB_CLIENT_ID ? "GitHub" : "not set up (WEBX_HUB_GITHUB_CLIENT_ID / _SECRET in .env.local)"}`);
console.log(`  Fix with AI: ${hubEnv.GITHUB_TOKEN ? "on" : "off (GITHUB_TOKEN)"} · Zoho: ${hubEnv.ZOHO_REFRESH_TOKEN ? "on" : "off"}`);
console.log(`  client link: ${url}/?webx=${hub.previewKey(repo)}`);
console.log(`  OAuth app callback: ${url}/__webx/auth/callback`);

function run(cmd, a) {
  const r = spawnSync(cmd, a, { stdio: "inherit" });
  if (r.error || r.status !== 0) {
    console.error(`\n${cmd} failed${r.error ? `: ${r.error.message}` : ""}`);
    process.exit(1);
  }
}

/** Caddy config: the hub under /__webx/, the static site with the same headers as vercel.json everywhere else. */
function caddyfile() {
  const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
  const q = (v) => `"${String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  const rules = (cfg.headers ?? []).map((rule, i) => {
    const match = rule.source === "/(.*)" ? "*" : `@h${i}`;
    const def = match === "*" ? "" : `\t\t@h${i} path ${rule.source.replace(/\(\.\*\)$/, "*")}\n`;
    return `${def}\t\theader ${match} {\n${rule.headers.map((h) => `\t\t\t${h.key} ${q(h.value)}`).join("\n")}\n\t\t}`;
  });
  return `{$WEBX_DOMAIN} {
\tencode zstd gzip
\thandle /__webx/* {
\t\treverse_proxy hub:8787
\t}
\thandle {
\t\troot * /srv
${rules.join("\n")}
\t\ttry_files {path} {path}/index.html
\t\tfile_server
\t}
\thandle_errors 404 {
\t\troot * /srv
\t\trewrite * /404.html
\t\tfile_server
\t}
}
`;
}
