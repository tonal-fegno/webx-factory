// Runs as an inline script before any Next.js code (strategy="beforeInteractive"), so errors thrown
// during hydration are caught too. Keeps the last 500 entries on window.__webx for the Console panel.
// Written as a function and stringified: it must stay self-contained (no imports, no closures).
import type { LogEntry, WebxGlobal } from "./lib/types";

function boot() {
  if (window.__webx) return;
  const W: WebxGlobal = {
    logs: [],
    n: 0,
    subs: new Set(),
    add(e) {
      const entry = { ...e, t: Date.now(), path: location.pathname } as LogEntry;
      W.logs.push(entry);
      if (W.logs.length > 500) W.logs.shift();
      W.n++;
      W.subs.forEach((f) => f());
    },
  };
  window.__webx = W;
  const fmt = (args: unknown[]) =>
    args
      .map((x) => {
        if (x instanceof Error) return x.stack || x.message;
        if (x && typeof x === "object") {
          try {
            return JSON.stringify(x);
          } catch {
            return String(x);
          }
        }
        return String(x);
      })
      .join(" ")
      .slice(0, 2000);
  (["error", "warn"] as const).forEach((k) => {
    const orig = console[k];
    console[k] = (...args: unknown[]) => {
      W.add({ kind: k, msg: fmt(args) });
      orig.apply(console, args);
    };
  });
  addEventListener(
    "error",
    (ev) => {
      const t = ev.target as (HTMLElement & { src?: string; href?: string; currentSrc?: string }) | null;
      if (t && t !== (window as unknown) && (t.src || t.href)) {
        W.add({ kind: "resource", msg: `Failed to load ${t.tagName.toLowerCase()}: ${t.currentSrc || t.src || t.href}` });
      } else {
        W.add({ kind: "error", msg: ev.message, src: ev.filename ? `${ev.filename}:${ev.lineno}:${ev.colno}` : undefined, stack: ev.error?.stack });
      }
    },
    true,
  );
  addEventListener("unhandledrejection", (ev) => {
    const r = ev.reason;
    W.add({ kind: "error", msg: `Unhandled promise rejection: ${r?.message ?? String(r)}`, stack: r?.stack });
  });
  document.addEventListener("securitypolicyviolation", (ev) => {
    W.add({
      kind: "csp",
      msg: `CSP blocked ${ev.blockedURI || "inline code"} (${ev.effectiveDirective})`,
      src: ev.sourceFile ? `${ev.sourceFile}:${ev.lineNumber}` : undefined,
    });
  });
  // ── Failed API calls: keep request + response so a bug report can carry a cURL. Secrets are redacted here,
  // before anything is stored, so they never reach the panel, the screenshot or Zoho.
  const MAX = 10_000;
  const SECRET_HEADER = /^(authorization|proxy-authorization|cookie|set-cookie|x-api-key|api-key|x-auth.*|.*token.*|.*secret.*|x-csrf.*|x-xsrf.*)$/i;
  const SECRET_KEY = /pass(word)?|passwd|token|secret|api[-_]?key|authorization|cookie|session|otp|cvv|card[-_]?number/i;
  const R = "[redacted]";
  const cut = (s: string) => (s.length > MAX ? s.slice(0, MAX) + `… (${s.length} chars)` : s);
  const redactUrl = (u: string) => {
    try {
      const x = new URL(u, location.href);
      x.searchParams.forEach((_, k) => SECRET_KEY.test(k) && x.searchParams.set(k, R));
      return x.href.replace(/%5Bredacted%5D/g, R);
    } catch {
      return u;
    }
  };
  const redactBody = (s: string) => {
    try {
      const walk = (v: unknown): unknown =>
        Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, SECRET_KEY.test(k) ? R : walk(x)])) : v;
      return cut(JSON.stringify(walk(JSON.parse(s)), null, 2));
    } catch {
      return cut(s.replace(/((?:pass(?:word)?|token|secret|api[-_]?key|session)[^=&\s]*=)[^&\s]+/gi, `$1${R}`));
    }
  };
  const headerObj = (h: Headers | [string, string][] | Record<string, string> | undefined | null) => {
    const out: Record<string, string> = {};
    if (!h) return out;
    const each = (k: string, v: string) => (out[k.toLowerCase()] = SECRET_HEADER.test(k) ? R : v);
    if (h instanceof Headers) h.forEach((v, k) => each(k, v));
    else if (Array.isArray(h)) h.forEach(([k, v]) => each(k, v));
    else Object.entries(h).forEach(([k, v]) => each(k, String(v)));
    return out;
  };
  const bodyText = (b: unknown): string | undefined =>
    b == null ? undefined : typeof b === "string" ? redactBody(b) : b instanceof URLSearchParams ? redactBody(b.toString()) : b instanceof FormData ? "[FormData]" : b instanceof Blob ? `[Blob ${b.size} bytes]` : "[binary body]";

  const origFetch = window.fetch;
  window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const t0 = performance.now();
    const quiet = url.includes("/__webx/");
    const req = () => ({
      method,
      url: redactUrl(url),
      headers: headerObj((init?.headers as Headers | Record<string, string> | undefined) ?? (input instanceof Request ? input.headers : undefined)),
      body: bodyText(init?.body),
    });
    return origFetch.call(this, input, init).then(
      (r) => {
        if (!r.ok && !quiet) {
          const ms = Math.round(performance.now() - t0);
          const res = { status: r.status, statusText: r.statusText, headers: headerObj(r.headers) };
          r.clone()
            .text()
            .then(
              (t) => redactBody(t),
              () => undefined,
            )
            .then((body) => W.add({ kind: "network", msg: `${method} ${redactUrl(url)} → ${r.status}`, ms, http: { req: req(), res: { ...res, body } } }));
        }
        return r;
      },
      (e: Error) => {
        if (!quiet && e.name !== "AbortError") W.add({ kind: "network", msg: `${method} ${redactUrl(url)} failed: ${e.message}`, http: { req: req() } });
        throw e;
      },
    );
  };

  // XMLHttpRequest (axios and older libraries).
  const XO = XMLHttpRequest.prototype.open;
  const XH = XMLHttpRequest.prototype.setRequestHeader;
  const XS = XMLHttpRequest.prototype.send;
  type Tracked = XMLHttpRequest & { __wx?: { method: string; url: string; headers: [string, string][]; t0: number } };
  XMLHttpRequest.prototype.open = function (this: Tracked, method: string, url: string | URL, ...rest: unknown[]) {
    this.__wx = { method: String(method).toUpperCase(), url: String(url), headers: [], t0: 0 };
    return (XO as (...a: unknown[]) => void).call(this, method, url, ...rest);
  } as typeof XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.setRequestHeader = function (this: Tracked, k: string, v: string) {
    this.__wx?.headers.push([k, v]);
    return XH.call(this, k, v);
  };
  XMLHttpRequest.prototype.send = function (this: Tracked, body?: Document | XMLHttpRequestBodyInit | null) {
    const x = this.__wx;
    if (x && !x.url.includes("/__webx/")) {
      x.t0 = performance.now();
      this.addEventListener("loadend", () => {
        if (this.status >= 200 && this.status < 400) return;
        const req = { method: x.method, url: redactUrl(x.url), headers: headerObj(x.headers), body: bodyText(body) };
        const headers: [string, string][] = this.getAllResponseHeaders().trim().split(/[\r\n]+/).filter(Boolean).map((l) => {
          const i = l.indexOf(":");
          return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
        });
        const text = this.responseType === "" || this.responseType === "text" ? this.responseText : this.responseType === "json" ? JSON.stringify(this.response) : `[${this.responseType} response]`;
        W.add({
          kind: "network",
          msg: this.status ? `${x.method} ${redactUrl(x.url)} → ${this.status}` : `${x.method} ${redactUrl(x.url)} failed (network error)`,
          ms: Math.round(performance.now() - x.t0),
          http: { req, res: this.status ? { status: this.status, statusText: this.statusText, headers: headerObj(headers), body: text ? redactBody(text) : undefined } : undefined },
        });
      });
    }
    return XS.call(this, body);
  };
}

export const CAPTURE_SCRIPT = `(${boot.toString()})();`;
