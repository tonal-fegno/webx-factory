#!/usr/bin/env node
// Standalone WebX Hub (Docker / any VM). One hub serves every client site's preview toolbar.
//
//   node hub/server.mjs                 start (env below, or a .env file next to it)
//   node hub/server.mjs key owner/repo  print the client preview key for a site (?webx=<key>)
//
// Env:
//   WEBX_HUB_SECRET        long random string (signs sessions + preview keys). Required.
//   WEBX_HUB_URL           public https URL of this hub, e.g. https://hub.fegno.dev  (OAuth callback, screenshot links)
//   WEBX_SITES             JSON: {"owner/repo": {"origins": ["https://preview.client.com"]}, ...}
//   WEBX_DATA_DIR          where bugs + screenshots are kept (default ./data)
//   GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET   GitHub OAuth app (team login). Callback: $WEBX_HUB_URL/__webx/auth/callback
//   GITHUB_TOKEN           fine-grained token on the client repos: Contents RW (dispatch), Actions R, Pull requests R, Metadata R
//   ZOHO_*                 see hub/zoho.mjs
//   PORT                   default 8787
import http from "node:http";
import path from "node:path";
import { createHub } from "./core.mjs";

try {
  process.loadEnvFile(path.join(import.meta.dirname, ".env"));
} catch {}
const env = process.env;
if (!env.WEBX_HUB_SECRET) {
  console.error("WEBX_HUB_SECRET is required (openssl rand -base64 32)");
  process.exit(1);
}
const hub = createHub({
  secret: env.WEBX_HUB_SECRET,
  sites: JSON.parse(env.WEBX_SITES ?? "{}"),
  dataDir: path.resolve(env.WEBX_DATA_DIR ?? "data"),
  publicUrl: env.WEBX_HUB_URL?.replace(/\/$/, ""),
  githubApi: env.GITHUB_API_URL,
  github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET, token: env.GITHUB_TOKEN },
});

if (process.argv[2] === "key") {
  console.log(`?webx=${hub.previewKey(process.argv[3])}`);
  process.exit(0);
}

const port = Number(env.PORT ?? 8787);
http
  .createServer(async (req, res) => {
    if (req.url === "/healthz") return res.end("ok");
    if (!(await hub.handle(req, res))) {
      res.writeHead(404);
      res.end();
    }
  })
  .listen(port, () => console.log(`WebX Hub on :${port} · sites: ${Object.keys(JSON.parse(env.WEBX_SITES ?? "{}")).join(", ") || "none"} · login ${hub.oauth ? "on" : "off"} · fix ${hub.canFix ? "on" : "off"}`));
