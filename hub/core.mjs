// WebX Hub: the small backend behind the preview toolbar. Plain Node, no dependencies, so it runs anywhere
// (inside `npm run preview`, or standalone in Docker on Oracle Cloud / AWS / any VM). It keeps every secret
// (GitHub, Zoho, the session key) server-side; the browser only ever holds a signed session token.
//
//   GET  /__webx/session            who is this? { view: "team" | "client" | "visitor", user, perm, features }
//   GET  /__webx/auth/login         GitHub OAuth (popup) → /__webx/auth/callback → postMessage(token) to the site
//   GET  /__webx/feedback           recent bugs (team)
//   POST /__webx/feedback           new bug (team) or comment (client with the preview key)
//   GET  /__webx/feedback/WX-n.jpg  screenshot (team, or the fix workflow with ?k=<fix key>)
//   POST /__webx/fix                { key } → GitHub repository_dispatch "webx-fix" (team with write access)
//   GET  /__webx/fix/WX-n           fix workflow run + PR status
//   GET  /__webx/gates.json         last `npm run gates` (team)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { zohoConfigured, createBug, attachScreenshot, projectMembers } from "./zoho.mjs";

const b64u = (b) => Buffer.from(b).toString("base64url");
const KEY_RE = /^WX-\d{1,6}$/;
const PERM_RANK = { none: 0, read: 1, triage: 1, write: 2, maintain: 2, admin: 3 };

/**
 * @param {object} o
 * @param {string} o.secret                 signs sessions and preview keys (WEBX_HUB_SECRET)
 * @param {Record<string, {origins: string[], dataDir?: string}>} o.sites   repo "owner/name" → allowed site origins
 * @param {string} o.dataDir                where bugs are stored (one folder per repo unless the site sets dataDir)
 * @param {boolean} [o.trustLocal]          `npm run preview` on your own machine: no login needed, you are the team
 * @param {{clientId?: string, clientSecret?: string, token?: string}} [o.github]
 * @param {string} [o.publicUrl]            where this hub is reachable (for OAuth callback + screenshot links)
 * @param {string} [o.gatesFile]
 * @param {string} [o.githubApi]            GitHub API base (GitHub Enterprise, or a mock in tests)
 */
export function createHub(o) {
  const gh = o.github ?? {};
  const oauth = !!(gh.clientId && gh.clientSecret);
  const canFix = !!gh.token;

  // ── signing ────────────────────────────────────────────────────────────────
  const sign = (data, ttlSec) => {
    const body = b64u(JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + ttlSec }));
    return `${body}.${crypto.createHmac("sha256", o.secret).update(body).digest("base64url")}`;
  };
  const verify = (tok) => {
    if (!tok || !tok.includes(".")) return null;
    const [body, sig] = tok.split(".");
    const want = crypto.createHmac("sha256", o.secret).update(body).digest("base64url");
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
    try {
      const d = JSON.parse(Buffer.from(body, "base64url").toString());
      return d.exp > Date.now() / 1000 ? d : null;
    } catch {
      return null;
    }
  };
  /** The key a client needs in the preview link (?webx=…) to leave comments. Stable per repo. */
  const previewKey = (repo) => crypto.createHmac("sha256", o.secret).update(`preview:${repo}`).digest("base64url").slice(0, 16);

  // ── storage ────────────────────────────────────────────────────────────────
  const dirFor = (repo) => {
    const d = o.sites[repo]?.dataDir ?? path.join(o.dataDir, repo.replace("/", "__"));
    fs.mkdirSync(d, { recursive: true });
    return d;
  };
  const readJSON = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback);
  const index = (repo) => readJSON(path.join(dirFor(repo), "index.json"), []);
  const record = (repo, key) => (KEY_RE.test(key) ? readJSON(path.join(dirFor(repo), `${key}.json`), null) : null);
  const save = (repo, rec) => {
    fs.writeFileSync(path.join(dirFor(repo), `${rec.key}.json`), JSON.stringify(rec, null, 2));
    const idx = index(repo).filter((x) => x.key !== rec.key);
    const entry = { key: rec.key, title: rec.title, url: rec.zoho?.url, mode: rec.zoho ? "zoho" : "local", author: rec.author, assignee: rec.assignee?.name, view: rec.view, created: rec.created, fix: rec.fix ?? null };
    fs.writeFileSync(path.join(dirFor(repo), "index.json"), JSON.stringify([entry, ...idx].sort((a, b) => b.created.localeCompare(a.created)), null, 2));
  };

  // ── GitHub ─────────────────────────────────────────────────────────────────
  async function github(p, { method = "GET", body, token = gh.token } = {}) {
    const r = await fetch(`${o.githubApi ?? "https://api.github.com"}${p}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "webx-hub" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 204) return null;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`GitHub ${method} ${p} → ${r.status} ${j.message ?? ""}`);
    return j;
  }

  // ── request helpers ────────────────────────────────────────────────────────
  const isLocalOrigin = (origin) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
  function siteFor(req) {
    const repo = String(req.headers["x-webx-site"] ?? "");
    const site = o.sites[repo];
    if (!site) return null;
    const origin = req.headers.origin;
    // No Origin header = same-origin GET (or the OAuth popup): allowed. Otherwise it must be one of the site's origins.
    if (origin && !site.origins.includes(origin) && !(site.origins.includes("local") && isLocalOrigin(origin))) return null;
    return { repo, ...site };
  }
  function who(req, site) {
    const auth = String(req.headers.authorization ?? "");
    const s = verify(auth.startsWith("Bearer ") ? auth.slice(7) : "");
    if (s && s.repo === site.repo) return { view: "team", user: s.login, avatar: s.avatar, perm: s.perm };
    const asClient = req.headers["x-webx-view"] === "client"; // demo the client view on your own machine
    if (o.trustLocal && !oauth && !asClient) return { view: "team", user: "local", avatar: null, perm: "admin" };
    const k = String(req.headers["x-webx-key"] ?? "");
    if (k && k === previewKey(site.repo)) return { view: "client", user: null, perm: "none" };
    return { view: "visitor", user: null, perm: "none" };
  }
  const cors = (req, res) => {
    if (req.headers.origin) {
      res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Webx-Site, X-Webx-Key, X-Webx-View");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    }
  };
  const json = (res, code, data) => {
    res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(data));
    return true;
  };
  const html = (res, code, body) => {
    res.writeHead(code, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'" });
    res.end(body);
    return true;
  };
  const readBody = (req, limit = 25 * 1024 * 1024) =>
    new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on("data", (c) => ((size += c.length) > limit ? reject(new Error("too large")) : chunks.push(c)));
      req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      req.on("error", reject);
    });

  // ── routes ─────────────────────────────────────────────────────────────────
  async function handle(req, res) {
    const url = new URL(req.url, "http://x");
    if (!url.pathname.startsWith("/__webx/")) return false;
    const route = url.pathname.slice("/__webx".length);
    try {
      // OAuth (popup window, so no site headers here: the site travels in the signed state)
      if (route === "/auth/login") {
        if (!oauth) return html(res, 400, "GitHub login is not configured on this hub (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET).");
        const repo = url.searchParams.get("site") ?? "";
        const origin = url.searchParams.get("origin") ?? "";
        const site = o.sites[repo];
        if (!site || !(site.origins.includes(origin) || (site.origins.includes("local") && isLocalOrigin(origin)))) return html(res, 403, "Unknown site or origin.");
        const state = sign({ repo, origin, n: crypto.randomBytes(8).toString("hex") }, 600);
        const cb = `${o.publicUrl ?? `http://${req.headers.host}`}/__webx/auth/callback`;
        res.writeHead(302, { Location: `https://github.com/login/oauth/authorize?${new URLSearchParams({ client_id: gh.clientId, redirect_uri: cb, state, allow_signup: "false" })}` });
        res.end();
        return true;
      }
      if (route === "/auth/callback") {
        const st = verify(url.searchParams.get("state") ?? "");
        if (!st) return html(res, 400, "Login expired, close this window and try again.");
        const t = await (
          await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: { Accept: "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ client_id: gh.clientId, client_secret: gh.clientSecret, code: url.searchParams.get("code") }),
          })
        ).json();
        if (!t.access_token) return html(res, 400, `GitHub login failed: ${t.error_description ?? t.error ?? "no token"}`);
        const user = await github("/user", { token: t.access_token });
        // Repo permission is checked with the hub's own token, so the user's login needs no scopes at all.
        let perm = "none";
        try {
          perm = (await github(`/repos/${st.repo}/collaborators/${user.login}/permission`)).permission ?? "none";
        } catch {
          perm = "none";
        }
        const payload =
          PERM_RANK[perm] >= 1
            ? { type: "webx-auth", token: sign({ login: user.login, avatar: user.avatar_url, perm, repo: st.repo }, 12 * 3600), user: user.login, perm }
            : { type: "webx-auth", error: `${user.login} has no access to ${st.repo}` };
        return html(res, 200, `<!doctype html><meta charset="utf-8"><title>WebX login</title><p>${payload.error ?? "Signed in. You can close this window."}</p>
<script>const p = ${JSON.stringify(payload).replace(/</g, "\\u003c")};
window.opener && window.opener.postMessage(p, ${JSON.stringify(st.origin)});
if (location.origin === ${JSON.stringify(st.origin)} && "BroadcastChannel" in window) new BroadcastChannel("webx-login").postMessage(p);
setTimeout(() => window.close(), 600);</script>`);
      }

      cors(req, res);
      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return true;
      }

      // Screenshots for the fix workflow (GitHub runner, no session): signed, short-lived link
      const shot = route.match(/^\/feedback\/(WX-\d+)\.jpg$/);
      if (shot && url.searchParams.get("k")) {
        const k = verify(url.searchParams.get("k"));
        const f = k && k.shot === shot[1] ? path.join(dirFor(k.repo), `${shot[1]}.jpg`) : null;
        if (!f || !fs.existsSync(f)) return json(res, 404, { error: "not found" });
        res.writeHead(200, { "Content-Type": "image/jpeg" });
        res.end(fs.readFileSync(f));
        return true;
      }

      const site = siteFor(req);
      if (!site) return json(res, 403, { error: "unknown site or origin" });
      const me = who(req, site);
      const team = me.view === "team";
      const writer = team && PERM_RANK[me.perm] >= 2;

      if (route === "/session" && req.method === "GET") {
        // The team gets the client key, to share the comment link with the client.
        return json(res, 200, { ...me, previewKey: team ? previewKey(site.repo) : undefined, features: { login: oauth, fix: canFix && writer, zoho: zohoConfigured() } });
      }

      if (route === "/gates.json") {
        if (!team || !o.gatesFile || !fs.existsSync(o.gatesFile)) return json(res, 200, { none: true });
        return json(res, 200, JSON.parse(fs.readFileSync(o.gatesFile, "utf8")));
      }

      // Zoho project members for "Assign to" (team only; names and emails stay away from clients).
      if (route === "/zoho/members" && req.method === "GET") {
        if (!team || !zohoConfigured()) return json(res, 200, { members: [] });
        try {
          const members = (await projectMembers()).map(({ id, name }) => ({ id, name }));
          return json(res, 200, { members, error: members.length ? undefined : "Zoho returned no members for this project" });
        } catch (e) {
          console.warn(`  Zoho members: ${e.message}`);
          return json(res, 200, { members: [], error: e.message.slice(0, 300) });
        }
      }

      if (route === "/feedback" && req.method === "GET") return json(res, 200, team ? index(site.repo).slice(0, 20) : []);

      if (shot && req.method === "GET") {
        const f = path.join(dirFor(site.repo), `${shot[1]}.jpg`);
        if (!team || !fs.existsSync(f)) return json(res, 404, { error: "not found" });
        res.writeHead(200, { "Content-Type": "image/jpeg" });
        res.end(fs.readFileSync(f));
        return true;
      }

      const one = route.match(/^\/feedback\/(WX-\d+)$/);
      if (one && req.method === "GET") {
        const rec = team ? record(site.repo, one[1]) : null;
        return rec ? json(res, 200, rec) : json(res, 404, { error: "not found" });
      }

      if (route === "/feedback" && req.method === "POST") {
        if (me.view === "visitor") return json(res, 401, { ok: false, mode: "offline", error: "Open the preview link you were sent (it has a ?webx= key), or sign in." });
        const b = JSON.parse(await readBody(req));
        const author = team ? me.user : String(b.author ?? "").trim().slice(0, 80);
        if (!author) return json(res, 400, { ok: false, mode: "offline", error: "Please add your name." });
        const n = index(site.repo).reduce((m, x) => Math.max(m, Number(x.key.slice(3)) || 0), 0) + 1;
        const key = `WX-${n}`;
        const dir = dirFor(site.repo);
        const img = typeof b.screenshot === "string" && b.screenshot.startsWith("data:image/jpeg;base64,") ? Buffer.from(b.screenshot.split(",")[1], "base64") : null;
        if (img) fs.writeFileSync(path.join(dir, `${key}.jpg`), img);
        const rec = {
          key,
          title: String(b.title ?? "").slice(0, 250),
          type: b.type,
          priority: b.priority,
          assignee: null,
          source: b.source,
          note: String(b.note ?? "").slice(0, 8000),
          target: b.target ?? null,
          context: b.context ?? null,
          description: String(b.description ?? "").slice(0, 12000),
          screenshot: img ? `${key}.jpg` : null,
          author,
          view: me.view,
          created: new Date().toISOString(),
          status: "open",
          zoho: null,
          fix: null,
        };
        let warning;
        if (zohoConfigured()) {
          try {
            // Only the team assigns, and only to someone who is in the project.
            if (team && b.assignee) rec.assignee = (await projectMembers().catch(() => [])).find((m) => m.id === String(b.assignee)) ?? null;
            rec.zoho = await createBug({ title: `[${key}] ${rec.title}`, description: `${rec.description}\n\nReported by ${author} (${me.view})`, priority: rec.priority, assignee: rec.assignee?.id });
            if (img && rec.zoho.itemId) await attachScreenshot(rec.zoho.itemId, `${key}.jpg`, img).catch((e) => console.warn(`  screenshot not attached: ${e.message}`));
          } catch (e) {
            warning = `Zoho failed, saved on the hub: ${e.message}`;
            console.warn(`  ${warning}`);
          }
        }
        save(site.repo, rec);
        console.log(`› ${key} from ${author} (${me.view})${rec.zoho ? ` → Zoho ${rec.zoho.itemNo || rec.zoho.itemId}` : ""}: ${rec.title}`);
        return json(res, 200, { ok: true, mode: rec.zoho ? "zoho" : "local", key, url: rec.zoho?.url, warning });
      }

      if (route === "/fix" && req.method === "POST") {
        if (!writer) return json(res, 403, { error: "Fix with AI needs a team login with write access to the repo." });
        if (!canFix) return json(res, 400, { error: "The hub has no GITHUB_TOKEN, so it can't start the fix workflow." });
        const { key } = JSON.parse(await readBody(req, 10_000));
        const rec = record(site.repo, key);
        if (!rec) return json(res, 404, { error: `${key} not found` });
        const { screenshot, context, ...rest } = rec;
        const bug = { ...rest, context: context ? { ...context, errors: (context.errors ?? []).slice(0, 10) } : null };
        if (screenshot && o.publicUrl) bug.screenshot_url = `${o.publicUrl}/__webx/feedback/${key}.jpg?k=${encodeURIComponent(sign({ repo: site.repo, shot: key }, 3600))}`;
        await github(`/repos/${site.repo}/dispatches`, { method: "POST", body: { event_type: "webx-fix", client_payload: { key, requested_by: me.user, bug } } });
        rec.fix = { status: "queued", by: me.user, at: new Date().toISOString() };
        save(site.repo, rec);
        console.log(`› ${key} Fix with AI requested by ${me.user}`);
        return json(res, 200, { ok: true, fix: rec.fix });
      }

      const fixStatus = route.match(/^\/fix\/(WX-\d+)$/);
      if (fixStatus && req.method === "GET") {
        if (!team) return json(res, 403, { error: "team only" });
        const key = fixStatus[1];
        const rec = record(site.repo, key);
        if (!rec?.fix) return json(res, 200, { status: "none" });
        if (!canFix) return json(res, 200, rec.fix);
        const runs = await github(`/repos/${site.repo}/actions/workflows/webx-fix.yml/runs?event=repository_dispatch&per_page=30`).catch(() => ({ workflow_runs: [] }));
        const run = runs.workflow_runs.find((r) => r.display_title === `WebX fix ${key}` && r.created_at >= rec.fix.at.slice(0, 19));
        const branch = `fix/${key.toLowerCase()}-`;
        const pulls = await github(`/repos/${site.repo}/pulls?state=all&per_page=50&sort=created&direction=desc`).catch(() => []);
        const pr = pulls.find((p) => p.head.ref.startsWith(branch));
        const status = pr ? (pr.merged_at ? "merged" : pr.state === "closed" ? "closed" : "pr") : run ? (run.status === "completed" ? (run.conclusion === "success" ? "no-change" : "failed") : "running") : "queued";
        rec.fix = { ...rec.fix, status, run: run ? { url: run.html_url, status: run.status, conclusion: run.conclusion } : rec.fix.run ?? null, pr: pr ? { url: pr.html_url, number: pr.number } : null };
        if (pr) rec.status = pr.merged_at ? "fixed" : "in-review";
        save(site.repo, rec);
        return json(res, 200, rec.fix);
      }

      return json(res, 404, { error: "not found" });
    } catch (e) {
      console.error(`hub ${req.method} ${url.pathname}:`, e.message);
      return json(res, 500, { ok: false, mode: "offline", error: e.message });
    }
  }

  return { handle, previewKey, oauth, canFix };
}

/** owner/name from the git remote (github.com URLs only). */
export function repoFromGit(cwd = process.cwd()) {
  try {
    const cfg = fs.readFileSync(path.join(cwd, ".git/config"), "utf8");
    const m = cfg.match(/url\s*=\s*\S*github\.com[/:]([^/\s]+\/[^/\s]+?)(?:\.git)?\s*$/m);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}
