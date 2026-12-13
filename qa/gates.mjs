#!/usr/bin/env node
// WebX quality gates. Builds (unless --no-build), serves out/ with production headers, runs every gate,
// writes qa/report/report.md (+ screenshots and Lighthouse HTML) and exits 1 if any gate fails.
//
//   npm run gates                         all gates
//   npm run gates -- --skip lighthouse    skip some (comma list: contrast,toolbar,seo,headers,modern,responsive,a11y,lighthouse,doctor)
//   npm run gates -- --only seo,a11y      run only these
//   npm run gates -- --no-build           reuse the existing out/
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { REPORT, ensureDir, publicPages, serve } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] ?? "").split(",").filter(Boolean) : null; };
const skip = opt("--skip") ?? [];
const only = opt("--only");

const ALL = ["contrast", "toolbar", "seo", "headers", "modern", "responsive", "a11y", "lighthouse", "doctor"];
const selected = ALL.filter((g) => (!only || only.includes(g)) && !skip.includes(g));

if (!args.includes("--no-build")) {
  console.log("› next build");
  const b = spawnSync("npx", ["next", "build"], { stdio: "inherit" });
  if (b.status !== 0) { console.error("Build failed"); process.exit(1); }
}

fs.rmSync(REPORT, { recursive: true, force: true });
ensureDir(REPORT);
const server = await serve();
const pages = publicPages();
console.log(`› ${pages.length} public pages: ${pages.join(" ")}`);

const results = [];
for (const key of selected) {
  const mod = key === "contrast" ? await import("./contrast.mjs") : await import(`./gates/${key}.mjs`);
  const t0 = Date.now();
  process.stdout.write(`› ${mod.name} … `);
  let r;
  try {
    r = await mod.run({ pages });
  } catch (e) {
    r = { pass: false, summary: `crashed: ${e.message}`, details: [String(e.stack ?? e)] };
  }
  r.name = mod.name;
  r.secs = ((Date.now() - t0) / 1000).toFixed(1);
  results.push(r);
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.summary}  (${r.secs}s)`);
  if (!r.pass) for (const d of r.details.slice(0, 15)) console.log("    " + d);
}
server.close();

const ok = results.every((r) => r.pass);
const md = [
  `## ${ok ? "✅" : "❌"} WebX quality gates`,
  "",
  "| Gate | Result | Summary |",
  "| --- | --- | --- |",
  ...results.map((r) => `| ${r.name} | ${r.pass ? "✅ pass" : "❌ fail"} | ${r.summary} |`),
  "",
  ...results.filter((r) => r.details.length).flatMap((r) => [`<details><summary>${r.name}</summary>`, "", "```", ...r.details, "```", "", "</details>", ""]),
].join("\n");
fs.writeFileSync(`${REPORT}/report.md`, md);
// Read by the preview toolbar's Gates panel (via npm run preview).
let commit = "";
try { commit = spawnSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).stdout.trim(); } catch {}
fs.writeFileSync(`${REPORT}/report.json`, JSON.stringify({ ok, time: new Date().toISOString(), commit,
  results: results.map(({ name, pass, summary, secs }) => ({ name, pass, summary, secs })) }, null, 2));
console.log(`\n${ok ? "All gates passed" : "Some gates failed"}. Report: qa/report/report.md`);
process.exit(ok ? 0 : 1);
