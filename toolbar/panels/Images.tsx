import { useCallback, useEffect, useState } from "react";
import { HOST_ID, describe, reveal } from "../lib/dom";
import type { Highlight, Report } from "../Toolbar";

type Level = "good" | "mid" | "bad";
export type Img = {
  src: string;
  kind: "img" | "css";
  format: string;
  bytes: number | null;
  natural: string;
  rendered: string;
  ratio: number | null; // natural width / (rendered width × DPR)
  selector: string;
  issues: string[];
  level: Level;
};
export type ImagesState = { images: Img[] | null; issues: number; running: boolean; run: () => void };

const MODERN = ["avif", "webp", "svg"];
const BIG = 200 * 1024;
const HUGE = 500 * 1024;

function formatOf(url: string) {
  if (url.startsWith("data:")) return url.slice(5, url.indexOf(";")).replace("image/", "").replace("svg+xml", "svg") || "data";
  const ext = new URL(url, location.href).pathname.split(".").pop()?.toLowerCase() ?? "";
  return ext === "jpeg" ? "jpg" : ext || "?";
}
export const kb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function scan(): Img[] {
  const dpr = devicePixelRatio || 1;
  const timing = new Map<string, number>();
  for (const r of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
    const b = r.encodedBodySize || r.transferSize;
    if (b) timing.set(r.name, b);
  }
  const bytesOf = (u: string) => (u.startsWith("data:") ? Math.round((u.length - u.indexOf(",") - 1) * 0.75) : timing.get(new URL(u, location.href).href) ?? null);
  const out: Img[] = [];

  for (const el of document.images) {
    if (el.closest(`#${HOST_ID}`)) continue;
    const src = el.currentSrc || el.src;
    if (!src) continue;
    const r = el.getBoundingClientRect();
    const format = formatOf(src);
    const bytes = el.complete ? bytesOf(src) : null;
    const ratio = el.naturalWidth && r.width ? el.naturalWidth / (r.width * dpr) : null;
    const issues: string[] = [];
    if (!MODERN.includes(format)) issues.push(`${format.toUpperCase()}: serve AVIF/WebP (npm run images)`);
    if (bytes != null && bytes > BIG) issues.push(`${kb(bytes)} file`);
    if (r.width && ratio != null && ratio > 1.6 && format !== "svg") issues.push(`${ratio.toFixed(1)}× bigger than shown: add srcset/sizes`);
    if (r.width && ratio != null && ratio < 0.75 && format !== "svg") issues.push("smaller than shown: looks blurry");
    if (r.width && (!el.getAttribute("width") || !el.getAttribute("height"))) issues.push("no width/height: layout shift");
    const inView = r.top < innerHeight && r.bottom > 0 && r.width > 0;
    if (inView && el.loading === "lazy" && scrollY === 0) issues.push("lazy-loaded above the fold: slows LCP");
    if (!r.width) issues.push("not displayed (hidden or other breakpoint)");
    else if (!el.complete) issues.push("not loaded yet (scroll to it)");
    const bad = (bytes != null && bytes > HUGE) || issues.some((i) => i.startsWith("PNG") || i.startsWith("JPG") || i.startsWith("GIF") || i.startsWith("BMP"));
    out.push({
      src,
      kind: "img",
      format,
      bytes,
      natural: el.naturalWidth ? `${el.naturalWidth}×${el.naturalHeight}` : "–",
      rendered: `${Math.round(r.width)}×${Math.round(r.height)}`,
      ratio,
      selector: describe(el).selector,
      issues,
      level: bad ? "bad" : issues.some((i) => !i.startsWith("not ")) ? "mid" : "good",
    });
  }

  // CSS background images
  const seen = new Set(out.map((i) => i.src));
  for (const el of document.querySelectorAll<HTMLElement>("body *")) {
    if (el.closest(`#${HOST_ID}`)) continue;
    const bg = getComputedStyle(el).backgroundImage;
    if (!bg || bg === "none" || !bg.includes("url(")) continue;
    for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      const src = new URL(m[1], location.href).href;
      if (seen.has(src)) continue;
      seen.add(src);
      const format = formatOf(src);
      const bytes = bytesOf(src);
      const r = el.getBoundingClientRect();
      const issues: string[] = [];
      if (!MODERN.includes(format) && !src.startsWith("data:")) issues.push(`${format.toUpperCase()}: serve AVIF/WebP`);
      if (bytes != null && bytes > BIG) issues.push(`${kb(bytes)} file`);
      out.push({ src, kind: "css", format, bytes, natural: "–", rendered: `${Math.round(r.width)}×${Math.round(r.height)}`, ratio: null, selector: describe(el).selector, issues, level: issues.length ? (bytes != null && bytes > HUGE ? "bad" : "mid") : "good" });
    }
  }
  const order = { bad: 0, mid: 1, good: 2 };
  return out.toSorted((a, b) => order[a.level] - order[b.level] || (b.bytes ?? 0) - (a.bytes ?? 0));
}

export function useImages(path: string, enabled = true): ImagesState {
  const [images, setImages] = useState<Img[] | null>(null);
  const [running, setRunning] = useState(false);
  const run = useCallback(() => {
    setRunning(true);
    // let the browser paint the "Scanning" state before the (sync) DOM walk
    requestAnimationFrame(() => {
      setImages(scan());
      setRunning(false);
    });
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 2000);
    return () => clearTimeout(t);
  }, [path, run, enabled]);
  return { images, running, run, issues: images?.filter((i) => i.level !== "good").length ?? 0 };
}

export function ImagesPanel({ state, report, highlight }: { state: ImagesState; report: Report; highlight: Highlight }) {
  const { images, running, run } = state;
  const list = images ?? [];
  const known = list.filter((i) => i.bytes != null);
  const total = known.reduce((s, i) => s + (i.bytes ?? 0), 0);
  const byFormat = new Map<string, { n: number; b: number }>();
  for (const i of list) {
    const cur = byFormat.get(i.format) ?? { n: 0, b: 0 };
    byFormat.set(i.format, { n: cur.n + 1, b: cur.b + (i.bytes ?? 0) });
  }
  const show = (i: Img) => {
    const el = reveal(i.selector);
    if (el) requestAnimationFrame(() => highlight(describe(el).rect, `${i.format} · ${i.bytes != null ? kb(i.bytes) : "?"}`));
  };
  const name = (u: string) => (u.startsWith("data:") ? "inline data: image" : decodeURIComponent(new URL(u).pathname.split("/").pop() ?? u));
  const reportImg = (i: Img) => {
    const el = reveal(i.selector);
    report({
      source: "Images",
      type: "Performance",
      priority: i.level === "bad" ? "High" : "Medium",
      title: `Image ${name(i.src)} on ${location.pathname}: ${i.issues[0] ?? "check"}`,
      note: [`File: ${i.src}`, `Format ${i.format} · ${i.bytes != null ? kb(i.bytes) : "size unknown"} · natural ${i.natural} · shown ${i.rendered} @${devicePixelRatio}x`, ...i.issues.map((x) => `- ${x}`)].join("\n"),
      target: el ? describe(el) : undefined,
    });
  };
  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className="grow muted">{running ? "Scanning…" : images ? `${list.length} images · ${kb(total)}${known.length < list.length ? ` (+${list.length - known.length} not loaded)` : ""} · ${state.issues} with issues` : "Not run yet"}</span>
        <button type="button" className="btn small" onClick={run} disabled={running}>
          Re-scan
        </button>
      </div>
      {list.length > 0 && (
        <div className="row" style={{ gap: 6, marginBottom: 10 }}>
          {[...byFormat.entries()].map(([f, v]) => (
            <span key={f} className={`pill ${MODERN.includes(f) ? "pass" : "warn"}`} title={kb(v.b)}>
              {f} × {v.n}
            </span>
          ))}
        </div>
      )}
      {images && list.length === 0 && <p className="empty">No images on this page.</p>}
      <ul className="list">
        {list.map((i) => (
          <li key={i.src + i.selector} className="item imgrow">
            {/* eslint-disable-next-line @next/next/no-img-element -- dev tool thumbnail of a file already on the page */}
            <img src={i.src} alt="" width={44} height={44} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="row" style={{ gap: 6 }}>
                <span className={`pill ${i.level === "good" ? "pass" : i.level === "bad" ? "fail" : "warn"}`}>{i.format}</span>
                <strong className="grow" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={i.src}>
                  {name(i.src)}
                </strong>
                <span className={i.bytes != null && i.bytes > HUGE ? "bad" : i.bytes != null && i.bytes > BIG ? "mid" : ""}>{i.bytes != null ? kb(i.bytes) : "–"}</span>
              </div>
              <div className="meta">
                <span>{i.kind === "css" ? "CSS background" : `file ${i.natural}`}</span>
                <span>shown {i.rendered}</span>
                {i.ratio != null && <span className={i.ratio > 1.6 || i.ratio < 0.75 ? "mid" : ""}>{i.ratio.toFixed(1)}× @{devicePixelRatio}x</span>}
              </div>
              {i.issues.length > 0 && <div className="meta">{i.issues.join(" · ")}</div>}
            </div>
            <div style={{ display: "grid", gap: 4 }}>
              <button type="button" className="btn small" onClick={() => show(i)}>
                Show
              </button>
              {i.level !== "good" && (
                <button type="button" className="btn small" onClick={() => reportImg(i)}>
                  Report
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
