// Shared helpers for the quality gates.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";

// `npx` is npx.cmd on Windows, and Node only runs .cmd files through a shell. Our args never contain spaces.
export function npx(args, opts = {}) {
  const win = process.platform === "win32";
  const r = spawnSync(win ? "npx.cmd" : "npx", args, { ...opts, shell: win });
  if (r.error) console.error(`Could not run npx ${args.join(" ")}: ${r.error.message}`);
  return r;
}

export const OUT = path.resolve("out");
export const REPORT = path.resolve("qa/report");
export const PORT = Number(process.env.PORT ?? 4173);
export const BASE = process.env.BASE ?? `http://localhost:${PORT}`;

/** Every exported page, as URL paths ("/", "/about/", ...). Pages with noindex are flagged. */
export function listPages() {
  const pages = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name.startsWith("_")) continue;
        walk(p);
      } else if (e.name === "index.html") {
        const url = "/" + path.relative(OUT, path.dirname(p)).split(path.sep).filter(Boolean).join("/");
        const html = fs.readFileSync(p, "utf8");
        pages.push({ url: url === "/" ? "/" : url + "/", file: p, noindex: /<meta name="robots" content="[^"]*noindex/.test(html) });
      }
    }
  })(OUT);
  return pages.sort((a, b) => a.url.localeCompare(b.url));
}

/** Pages a visitor can reach (no noindex). Gates run on these plus the 404 page. */
export function publicPages() {
  return listPages().filter((p) => !p.noindex).map((p) => p.url);
}

export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  const pw = "/opt/pw-browsers";
  if (fs.existsSync(pw)) for (const d of fs.readdirSync(pw)) if (/^chromium-\d+/.test(d)) candidates.push(`${pw}/${d}/chrome-linux/chrome`);
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) throw new Error("No Chrome found. Set CHROME_PATH to a Chrome/Chromium binary.");
  process.env.CHROME_PATH = found; // lighthouse's chrome-launcher reads this too
  return found;
}

/** Headers from vercel.json, so local checks use exactly what production will send. */
export function vercelHeaders({ local = true } = {}) {
  const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
  const rule = cfg.headers.find((h) => h.source === "/(.*)");
  const H = Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
  if (local) {
    // Plain http on localhost: HSTS and upgrade-insecure-requests would break local testing.
    delete H["Strict-Transport-Security"];
    if (H["Content-Security-Policy"]) H["Content-Security-Policy"] = H["Content-Security-Policy"].replace(/;\s*upgrade-insecure-requests/, "");
    // A preview built against a hosted WebX Hub must be allowed to call it.
    if (process.env.WEBX_HUB_URL && H["Content-Security-Policy"])
      H["Content-Security-Policy"] = H["Content-Security-Policy"].replace(/connect-src ([^;]*)/, `connect-src $1 ${new URL(process.env.WEBX_HUB_URL).origin}`);
  }
  return H;
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".json": "application/json", ".ico": "image/x-icon" };

/** Static server for out/ with production headers. Returns the http.Server.
 *  `handle(req, res)` may answer a request first (the preview relay uses it for /__webx/*); return true if it did. */
export function serve(port = PORT, { handle, host } = {}) {
  const H = vercelHeaders();
  const server = http.createServer(async (req, res) => {
    if (handle && (await handle(req, res, H))) return;
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(OUT, p);
    if (!f.startsWith(OUT)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    let code = 200;
    if (!fs.existsSync(f)) { f = path.join(OUT, "404.html"); code = 404; }
    const type = TYPES[path.extname(f)] ?? "application/octet-stream";
    // Compress text like Vercel does, so Lighthouse sees production-like transfer sizes.
    const br = /text|javascript|json|xml|svg/.test(type) && /\bbr\b/.test(req.headers["accept-encoding"] ?? "");
    res.writeHead(code, { ...H, "Content-Type": type, ...(br ? { "Content-Encoding": "br", Vary: "Accept-Encoding" } : {}) });
    const stream = fs.createReadStream(f);
    (br ? stream.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })) : stream).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once("error", (e) =>
      reject(e.code === "EADDRINUSE" ? new Error(`Port ${port} is busy (an old \`npm start\` or gates run?). Stop it, e.g. \`pkill -f qa/server.mjs\`, and run again.`) : e),
    );
    server.listen(port, host, () => resolve(server));
  });
}

export function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); return d; }
