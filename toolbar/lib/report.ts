import { HOST_ID } from "./dom";
import { api } from "./hub";
import { vitalsSnapshot } from "./store";
import type { Draft } from "./types";

export type Context = {
  url: string;
  page: string;
  viewport: string;
  dpr: number;
  browser: string;
  os: string;
  colorScheme: string;
  reducedMotion: boolean;
  commit: string;
  time: string;
  vitals: Record<string, string>;
  errors: string[];
};

function browserName() {
  const ua = navigator.userAgent;
  const names: [RegExp, string][] = [
    [/Edg\/(\d+)/, "Edge"],
    [/OPR\/(\d+)/, "Opera"],
    [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
    [/(?:Firefox|FxiOS)\/(\d+)/, "Firefox"],
    [/(?:Chrome|CriOS)\/(\d+)/, "Chrome"],
    [/Version\/(\d+).*Safari/, "Safari"],
  ];
  for (const [re, name] of names) {
    const m = ua.match(re);
    if (m) return `${name} ${m[1]}`;
  }
  return ua.slice(0, 80);
}
function osName() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Mac OS X/.test(ua)) return "macOS";
  if (/Windows/.test(ua)) return "Windows";
  if (/Linux/.test(ua)) return "Linux";
  return "unknown";
}

export function collectContext(): Context {
  return {
    url: location.href,
    page: location.pathname,
    viewport: `${innerWidth}×${innerHeight}`,
    dpr: devicePixelRatio,
    browser: browserName(),
    os: osName(),
    colorScheme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    commit: process.env.NEXT_PUBLIC_WEBX_COMMIT ?? "",
    time: new Date().toISOString(),
    vitals: vitalsSnapshot(),
    errors: (window.__webx?.logs ?? [])
      .filter((l) => l.kind !== "warn")
      .slice(-10)
      .map((l) => `[${l.kind}] ${l.msg.split("\n")[0].slice(0, 300)}`),
  };
}

/** Plain-text body for the Zoho item. The fix-feedback agent reads exactly these fields. */
export function toMarkdown(d: Draft, c: Context) {
  const lines = [
    d.note.trim() || "(no description)",
    "",
    "--- WebX preview toolbar ---",
    `Page: ${c.url}`,
    `Viewport: ${c.viewport} @${c.dpr}x · ${c.browser} on ${c.os} · ${c.colorScheme}${c.reducedMotion ? " · reduced motion" : ""}`,
    c.commit ? `Commit: ${c.commit}` : "",
    `Raised from: ${d.source} panel · ${d.type} · ${d.priority}`,
  ];
  if (d.target) {
    lines.push(`Element: ${d.target.selector}`);
    if (d.target.section) lines.push(`Section: ${d.target.section}`);
    lines.push(`Element HTML: ${d.target.snippet}`);
  }
  if (Object.keys(c.vitals).length) lines.push(`Vitals: ${Object.entries(c.vitals).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  if (c.errors.length) lines.push("Recent console errors:", ...c.errors.map((e) => `  ${e}`));
  return lines.filter((l) => l !== "").join("\n");
}

/**
 * Screenshot of what the tester sees right now (viewport only, toolbar hidden), with the marked
 * element outlined. Rendered from the DOM in the browser, so no permission prompt and no server.
 */
export async function screenshot(d: Draft): Promise<string | null> {
  try {
    const { domToCanvas } = await import("modern-screenshot");
    const sx = scrollX;
    const sy = scrollY;
    // <picture>/srcset don't survive the SVG snapshot: pin each image to the file the browser actually chose.
    const imgs = [...document.images].filter((i) => i.currentSrc);
    imgs.forEach((i) => i.setAttribute("data-wx-src", i.currentSrc));
    for (const i of document.images) if (!i.complete && i.loading === "lazy") i.loading = "eager";
    const canvas = await domToCanvas(document.documentElement, {
      width: innerWidth,
      height: innerHeight,
      scale: 1,
      // modern-screenshot waits for every <img> to load, including lazy ones far below the fold
      timeout: 3000,
      filter: (n) => !(n instanceof Element && n.id === HOST_ID),
      onCloneEachNode: (n) => {
        if (n instanceof HTMLSourceElement) n.removeAttribute("srcset");
        if (n instanceof HTMLImageElement && n.dataset.wxSrc) {
          n.removeAttribute("srcset");
          n.removeAttribute("sizes");
          n.src = n.dataset.wxSrc;
          n.removeAttribute("data-wx-src");
        }
        // restoreScrollPosition shifts the page up by the scroll offset; position:fixed elements must stay put
        if (n instanceof HTMLElement && n.style.position === "fixed") n.style.translate = `${sx}px ${sy}px`;
      },
      features: { restoreScrollPosition: true },
    }).finally(() => imgs.forEach((i) => i.removeAttribute("data-wx-src")));
    if (d.target) {
      const ctx = canvas.getContext("2d")!;
      const { x, y, w, h } = d.target.rect;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ff3d71";
      ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
    }
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch (e) {
    console.warn("[webx] screenshot failed", e);
    return null;
  }
}

export type SendResult = { ok: true; mode: "zoho" | "local"; key: string; url?: string; file?: string; warning?: string } | { ok: false; mode: "offline"; error: string };

/** Send to the WebX Hub (same origin in npm run preview, or the hosted hub). Without a relay (e.g. a Vercel preview), download the bug instead. */
export async function send(d: Draft, shot: string | null, author?: string): Promise<SendResult> {
  const context = collectContext();
  const description = toMarkdown(d, context);
  const payload = { ...d, description, context, screenshot: shot, author };
  try {
    const r = await api("/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (r.ok) return await r.json();
    if (r.status !== 404 && r.status !== 405) {
      const j = await r.json().catch(() => null);
      return { ok: false, mode: "offline", error: j?.error ?? `Hub error ${r.status}` };
    }
  } catch {
    /* no relay */
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `webx-bug-${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  await navigator.clipboard?.writeText(`${d.title}\n\n${description}`).catch(() => {});
  return { ok: false, mode: "offline", error: "No preview relay here. Bug saved as a .json download and copied to the clipboard." };
}

/** Prompt for fixing locally: paste into Claude Code (VS Code, terminal) in the site's repo. */
export function claudePrompt(key: string, title: string, description: string) {
  return [`/fix-feedback ${key}`, "", `If qa/feedback/${key}.json is not on this machine, here is the bug:`, "", `Title: ${title}`, description].join("\n");
}
