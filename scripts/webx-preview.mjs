#!/usr/bin/env node
// `npm run preview`: build the site WITH the WebX preview toolbar, then serve out/ with production
// headers plus the feedback relay on the same origin (so the site's CSP needs no change):
//
//   POST /__webx/feedback   save the bug to qa/feedback/WX-<n>.json (+ .jpg) and, when Zoho is configured, create a Zoho Sprints Bug
//   GET  /__webx/feedback   recent bugs (for the Feedback panel)
//   GET  /__webx/gates.json last `npm run gates` result (for the Gates panel)
//
//   npm run preview                     build + serve on :4173
//   npm run preview -- --no-build       serve the existing out/
//   npm run preview -- --host 0.0.0.0   let phones on the same Wi-Fi test it
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { serve, PORT, ensureDir } from "../qa/lib.mjs";
import { zohoConfigured, createBug, attachScreenshot } from "./zoho.mjs";

const args = process.argv.slice(2);
const host = args.includes("--host") ? args[args.indexOf("--host") + 1] : "localhost";
try {
  process.loadEnvFile(".env.local");
} catch {}

if (!args.includes("--no-build")) {
  console.log("› next build (with WebX toolbar)");
  const b = spawnSync("npx", ["next", "build"], { stdio: "inherit", env: { ...process.env, WEBX_TOOLBAR: "1" } });
  if (b.status !== 0) process.exit(1);
}

const DIR = ensureDir(path.resolve("qa/feedback"));
const INDEX = path.join(DIR, "index.json");
const readIndex = () => (fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, "utf8")) : []);

function json(res, code, data) {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}
function body(req, limit = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) reject(new Error("too large"));
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handle(req, res) {
  const url = new URL(req.url, "http://x");
  if (!url.pathname.startsWith("/__webx/")) return false;
  // Same-origin only: the toolbar on this site, not some other page in the tester's browser.
  if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return json(res, 403, { ok: false, mode: "offline", error: "cross-origin" }), true;

  if (url.pathname === "/__webx/gates.json") {
    const f = path.resolve("qa/report/report.json");
    if (!fs.existsSync(f)) return json(res, 200, { none: true }), true;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(fs.readFileSync(f));
    return true;
  }

  if (url.pathname === "/__webx/feedback" && req.method === "GET") return json(res, 200, readIndex().slice(0, 20)), true;

  if (url.pathname === "/__webx/feedback" && req.method === "POST") {
    let b;
    try {
      b = JSON.parse(await body(req));
    } catch (e) {
      return json(res, 400, { ok: false, mode: "offline", error: String(e.message) }), true;
    }
    const index = readIndex();
    const n = index.reduce((m, x) => Math.max(m, Number(x.key.slice(3)) || 0), 0) + 1;
    const key = `WX-${n}`;
    const shot = b.screenshot?.startsWith("data:image/jpeg;base64,") ? Buffer.from(b.screenshot.split(",")[1], "base64") : null;
    if (shot) fs.writeFileSync(path.join(DIR, `${key}.jpg`), shot);
    const record = {
      key,
      title: String(b.title).slice(0, 250),
      type: b.type,
      priority: b.priority,
      source: b.source,
      note: b.note,
      target: b.target ?? null,
      context: b.context,
      description: b.description,
      screenshot: shot ? `qa/feedback/${key}.jpg` : null,
      created: new Date().toISOString(),
      status: "open",
      zoho: null,
    };
    let mode = "local";
    let warning;
    if (zohoConfigured()) {
      try {
        const z = await createBug({ title: `[${key}] ${record.title}`, description: `${b.description}\n\nScreenshot: qa/feedback/${key}.jpg (WebX relay)`, priority: b.priority });
        record.zoho = z;
        mode = "zoho";
        if (shot && z.itemId) await attachScreenshot(z.itemId, `${key}.jpg`, shot).catch((e) => console.warn(`  screenshot not attached: ${e.message}`));
      } catch (e) {
        warning = `Zoho failed, saved locally: ${e.message}`;
        console.warn(`  ${warning}`);
      }
    }
    fs.writeFileSync(path.join(DIR, `${key}.json`), JSON.stringify(record, null, 2));
    fs.writeFileSync(INDEX, JSON.stringify([{ key, title: record.title, url: record.zoho?.url, mode, created: record.created }, ...index], null, 2));
    console.log(`› ${key} ${mode === "zoho" ? `→ Zoho ${record.zoho.itemNo || record.zoho.itemId}` : "saved"}: ${record.title}`);
    return json(res, 200, { ok: true, mode, key, url: record.zoho?.url, file: `qa/feedback/${key}.json`, warning }), true;
  }
  return json(res, 404, { error: "not found" }), true;
}

await serve(PORT, { handle, host });
console.log(`\nWebX preview at http://${host}:${PORT}  (toolbar on, production headers)`);
console.log(zohoConfigured() ? "Feedback → Zoho Sprints + qa/feedback/" : "Feedback → qa/feedback/ (Zoho not configured: see scripts/zoho.mjs)");
