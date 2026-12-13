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
  const origFetch = window.fetch;
  window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    const t0 = performance.now();
    const quiet = url.includes("/__webx/");
    return origFetch.call(this, input, init).then(
      (r) => {
        if (!r.ok && !quiet) W.add({ kind: "network", msg: `${method} ${url} → ${r.status}`, ms: Math.round(performance.now() - t0) });
        return r;
      },
      (e: Error) => {
        if (!quiet && e.name !== "AbortError") W.add({ kind: "network", msg: `${method} ${url} failed: ${e.message}` });
        throw e;
      },
    );
  };
}

export const CAPTURE_SCRIPT = `(${boot.toString()})();`;
