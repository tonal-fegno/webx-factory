import { useCallback, useEffect, useState } from "react";
import type { Report } from "../Toolbar";

type Status = "pass" | "warn" | "fail" | "info";
export type Check = { group: string; name: string; status: Status; detail: string };
export type SecState = { checks: Check[] | null; failing: number; running: boolean; run: () => void };

const SECRETS: [string, RegExp][] = [
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Stripe secret key", /\b[sr]k_live_[0-9a-zA-Z]{20,}/],
  ["OpenAI key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{30,}/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36}\b/],
  ["Slack token", /\bxox[baprs]-[A-Za-z0-9-]{20,}/],
  ["Zoho OAuth token", /\b1000\.[a-f0-9]{32}\.[a-f0-9]{32}\b/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
];

const HEADERS: [string, string, (v: string | null, https: boolean) => [Status, string]][] = [
  ["Content-Security-Policy", "CSP", (v) => {
    if (!v) return ["fail", "missing: any injected script can run"];
    const weak = [/script-src[^;]*'unsafe-eval'/.test(v) && "'unsafe-eval' in script-src", /(default|script)-src[^;]*\s\*(\s|;|$)/.test(v) && "wildcard source"].filter(Boolean);
    return weak.length ? ["warn", weak.join(", ")] : ["pass", v.length > 90 ? v.slice(0, 90) + "…" : v];
  }],
  ["Strict-Transport-Security", "HSTS", (v, https) => (v ? ["pass", v] : https ? ["fail", "missing"] : ["info", "not sent over http (normal locally; vercel.json sets it)"])],
  ["X-Content-Type-Options", "nosniff", (v) => (v?.toLowerCase() === "nosniff" ? ["pass", v] : ["fail", v ?? "missing"])],
  ["X-Frame-Options", "Clickjacking", (v) => (v ? ["pass", v] : ["warn", "missing (ok if CSP frame-ancestors is set)"])],
  ["Referrer-Policy", "Referrer-Policy", (v) => (v ? ["pass", v] : ["warn", "missing"])],
  ["Permissions-Policy", "Permissions-Policy", (v) => (v ? ["pass", v.length > 90 ? v.slice(0, 90) + "…" : v] : ["warn", "missing"])],
  ["Cross-Origin-Opener-Policy", "COOP", (v) => (v ? ["pass", v] : ["warn", "missing"])],
];

async function runChecks(): Promise<Check[]> {
  const out: Check[] = [];
  const https = location.protocol === "https:";

  // 1. Response headers of this page
  try {
    const r = await fetch(location.href, { cache: "no-store" });
    for (const [h, label, test] of HEADERS) {
      const [status, detail] = test(r.headers.get(h), https);
      out.push({ group: "Headers", name: label, status, detail });
    }
    const csp = r.headers.get("Content-Security-Policy") ?? "";
    if (csp && !/frame-ancestors/.test(csp) && !r.headers.get("X-Frame-Options")) out.push({ group: "Headers", name: "frame-ancestors", status: "fail", detail: "page can be framed" });
    const server = r.headers.get("Server");
    const powered = r.headers.get("X-Powered-By");
    if (powered) out.push({ group: "Headers", name: "X-Powered-By", status: "warn", detail: `${powered} (reveals the stack)` });
    if (server && /\d/.test(server)) out.push({ group: "Headers", name: "Server", status: "warn", detail: `${server} (version visible)` });
  } catch (e) {
    out.push({ group: "Headers", name: "Fetch page", status: "warn", detail: String(e) });
  }

  // 2. Transport
  out.push({ group: "Transport", name: "HTTPS", status: https ? "pass" : location.hostname === "localhost" ? "info" : "fail", detail: https ? "page served over HTTPS" : "page served over http" });
  const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const mixed = [
    ...res.filter((r) => r.name.startsWith("http:")).map((r) => r.name),
    ...[...document.querySelectorAll("[src^='http:'], link[href^='http:'], form[action^='http:']")].map((e) => e.getAttribute("src") ?? e.getAttribute("href") ?? e.getAttribute("action") ?? ""),
  ];
  if (https) out.push({ group: "Transport", name: "Mixed content", status: mixed.length ? "fail" : "pass", detail: mixed.length ? [...new Set(mixed)].slice(0, 5).join(", ") : "no http:// resources" });
  const insecureLinks = [...document.querySelectorAll("a[href^='http:']")].length;
  if (insecureLinks) out.push({ group: "Transport", name: "http:// links", status: "warn", detail: `${insecureLinks} link(s) to http:// pages` });

  // 3. Secrets shipped to the browser (inline scripts, RSC payload, same-origin JS chunks)
  const sources: [string, string][] = [...document.querySelectorAll("script:not([src])")].map((s, i) => [`inline script #${i + 1}`, s.textContent ?? ""]);
  const urls = new Set<string>();
  for (const s of document.querySelectorAll<HTMLScriptElement>("script[src]")) urls.add(s.src);
  for (const r of res) if (r.initiatorType === "script" || /\.js(\?|$)/.test(r.name)) urls.add(r.name);
  const same = [...urls].filter((u) => u.startsWith(location.origin));
  const texts = await Promise.all(same.map((u) => fetch(u).then((r) => (r.ok ? r.text() : "")).catch(() => "")));
  same.forEach((u, i) => sources.push([new URL(u).pathname, texts[i]]));
  const found: string[] = [];
  for (const [where, text] of sources)
    for (const [name, re] of SECRETS) {
      const m = text.match(re);
      if (m) found.push(`${name} in ${where}: ${m[0].slice(0, 8)}…`);
    }
  out.push({
    group: "Secrets",
    name: "Exposed keys",
    status: found.length ? "fail" : "pass",
    detail: found.length ? found.slice(0, 6).join("\n") : `scanned ${sources.length} scripts (${same.length} JS files)`,
  });
  const cookies = document.cookie ? document.cookie.split(";").length : 0;
  out.push({ group: "Secrets", name: "Cookies readable by JS", status: cookies ? "warn" : "pass", detail: cookies ? `${cookies} cookie(s) without HttpOnly` : "none" });
  const storageKeys = Object.keys(localStorage).filter((k) => /token|secret|key|auth|password/i.test(k));
  if (storageKeys.length) out.push({ group: "Secrets", name: "localStorage", status: "warn", detail: `sensitive-looking keys: ${storageKeys.join(", ")}` });

  // 4. Page hygiene
  const csp = (window.__webx?.logs ?? []).filter((l) => l.kind === "csp");
  out.push({ group: "Page", name: "CSP violations", status: csp.length ? "fail" : "pass", detail: csp.length ? csp.slice(-3).map((l) => l.msg).join("\n") : "none since load" });
  const blank = [...document.querySelectorAll("a[target=_blank]")].filter((a) => /opener/.test(a.getAttribute("rel") ?? "") && !/noopener/.test(a.getAttribute("rel") ?? ""));
  if (blank.length) out.push({ group: "Page", name: "rel=opener", status: "warn", detail: `${blank.length} link(s) give the new tab window.opener` });
  const pwForms = [...document.querySelectorAll("form")].filter((f) => f.querySelector("input[type=password]") && f.action.startsWith("http:"));
  if (pwForms.length) out.push({ group: "Page", name: "Password form over http", status: "fail", detail: `${pwForms.length} form(s)` });
  const iframes = [...document.querySelectorAll("iframe:not([sandbox])")].filter((f) => !(f as HTMLIFrameElement).src.startsWith(location.origin));
  if (iframes.length) out.push({ group: "Page", name: "Third-party iframes", status: "info", detail: iframes.map((f) => new URL((f as HTMLIFrameElement).src, location.href).host).join(", ") });
  return out;
}

export function useSecurity(path: string, enabled = true): SecState {
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [running, setRunning] = useState(false);
  const run = useCallback(() => {
    setRunning(true);
    runChecks()
      .then(setChecks)
      .finally(() => setRunning(false));
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 1500);
    return () => clearTimeout(t);
  }, [path, run, enabled]);
  return { checks, running, run, failing: checks?.filter((c) => c.status === "fail").length ?? 0 };
}

export function SecurityPanel({ state, report }: { state: SecState; report: Report }) {
  const { checks, running, run } = state;
  const groups = [...new Set(checks?.map((c) => c.group))];
  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className="grow muted">{running ? "Checking…" : checks ? `${state.failing} failing · checked on ${location.pathname}` : "Not run yet"}</span>
        <button type="button" className="btn small" onClick={run} disabled={running}>
          Re-run
        </button>
      </div>
      {groups.map((g) => (
        <div key={g}>
          <h3>{g}</h3>
          <table className="checks">
            <tbody>
              {checks!
                .filter((c) => c.group === g)
                .map((c) => (
                  <tr key={c.name}>
                    <td style={{ width: 70 }}>
                      <span className={`pill ${c.status}`}>{c.status}</span>
                    </td>
                    <td style={{ width: 150 }}>{c.name}</td>
                    <td className="muted" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {c.detail}
                    </td>
                    <td style={{ width: 70 }}>
                      {(c.status === "fail" || c.status === "warn") && (
                        <button
                          type="button"
                          className="btn small"
                          onClick={() =>
                            report({
                              source: "Security",
                              type: "Security",
                              priority: c.status === "fail" ? "High" : "Low",
                              title: `Security: ${c.name} on ${location.pathname}`,
                              note: `${c.group} check "${c.name}" is ${c.status}: ${c.detail}`,
                            })
                          }
                        >
                          Report
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
