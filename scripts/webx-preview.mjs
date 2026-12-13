#!/usr/bin/env node
// `npm run preview`: build the site WITH the WebX preview toolbar, then serve out/ with production headers
// and the WebX Hub on the same origin (/__webx/*), so the site's CSP needs no change.
//
// On your own machine you are the team: no login. Put GITHUB_CLIENT_ID/SECRET in .env.local to try the real
// GitHub login, GITHUB_TOKEN to enable "Fix with AI", ZOHO_* to create Zoho Sprints bugs. Bugs go to qa/feedback/.
//
//   npm run preview                     build + serve on :4173
//   npm run preview -- --no-build       serve the existing out/
//   npm run preview -- --host 0.0.0.0   let phones on the same Wi-Fi test it
import path from "node:path";
import crypto from "node:crypto";
import { serve, PORT, npx } from "../qa/lib.mjs";
import { createHub, repoFromGit } from "../hub/core.mjs";

const args = process.argv.slice(2);
const host = args.includes("--host") ? args[args.indexOf("--host") + 1] : "localhost";
try {
  process.loadEnvFile(".env.local");
} catch {}
const repo = process.env.WEBX_SITE ?? repoFromGit() ?? "local/site";

if (!args.includes("--no-build")) {
  console.log("› next build (with WebX toolbar)");
  const b = npx(["next", "build"], { stdio: "inherit", env: { ...process.env, WEBX_TOOLBAR: "1", WEBX_SITE: repo } });
  if (b.status !== 0) { console.error("Build failed"); process.exit(1); }
}

const env = process.env;
const hub = createHub({
  secret: env.WEBX_HUB_SECRET ?? crypto.randomBytes(32).toString("hex"),
  sites: { [repo]: { origins: ["local", ...(env.WEBX_ORIGINS?.split(",") ?? [])], dataDir: path.resolve("qa/feedback") } },
  dataDir: path.resolve("qa/feedback"),
  trustLocal: true,
  publicUrl: env.WEBX_HUB_URL,
  gatesFile: path.resolve("qa/report/report.json"),
  github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET, token: env.GITHUB_TOKEN },
});

await serve(PORT, { handle: hub.handle, host });
const base = `http://${host}:${PORT}`;
console.log(`\nWebX preview at ${base}  (toolbar on, production headers, site ${repo})`);
console.log(`  team view:   ${hub.oauth ? "GitHub login" : "automatic on this machine"}${hub.canFix ? " · Fix with AI on" : " · Fix with AI off (no GITHUB_TOKEN)"}`);
console.log(`  open:        ${base}  (team view)`);
console.log(`  client view: ${base}/?webx=${hub.previewKey(repo)}&webx-view=client  (what a client sees; "Team view" in the bar switches back)`);
