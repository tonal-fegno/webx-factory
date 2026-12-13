import { useCallback, useEffect, useState } from "react";
import { HOST_ID, describe, reveal } from "../lib/dom";
import type { Highlight, Report } from "../Toolbar";

type Status = "pass" | "warn" | "fail" | "info";
export type SeoCheck = { name: string; status: Status; detail: string; selector?: string };
type Heading = { level: number; text: string; selector: string; skip: boolean };
type Snippet = { title: string; description: string; url: string };
export type SeoState = { checks: SeoCheck[] | null; headings: Heading[]; snippet: Snippet | null; failing: number; running: boolean; run: () => void };

const meta = (sel: string) => document.head.querySelector<HTMLMetaElement>(sel)?.content?.trim() ?? null;
const len = (s: string | null, lo: number, hi: number): Status => (!s ? "fail" : s.length < lo || s.length > hi ? "warn" : "pass");
const outside = (e: Element) => !e.closest(`#${HOST_ID}`);

async function status(url: string) {
  try {
    const r = await fetch(url, { method: "GET", cache: "no-store" });
    return { ok: r.ok, code: r.status, text: r.ok ? await r.text() : "" };
  } catch {
    return { ok: false, code: 0, text: "" };
  }
}

async function runSeo(): Promise<Pick<SeoState, "checks" | "headings" | "snippet">> {
  const c: SeoCheck[] = [];
  const title = document.title.trim();
  const desc = meta('meta[name="description"]');
  c.push({ name: "Title", status: len(title, 30, 60), detail: title ? `${title.length} chars (30–60): ${title}` : "missing" });
  c.push({ name: "Meta description", status: len(desc, 70, 160), detail: desc ? `${desc.length} chars (70–160): ${desc}` : "missing" });

  // Canonical
  const canons = [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')];
  if (canons.length === 0) c.push({ name: "Canonical", status: "fail", detail: "missing" });
  else if (canons.length > 1) c.push({ name: "Canonical", status: "fail", detail: `${canons.length} canonical tags` });
  else {
    const href = canons[0].getAttribute("href") ?? "";
    const abs = /^https?:\/\//.test(href);
    const samePath = new URL(canons[0].href).pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "");
    c.push({
      name: "Canonical",
      status: !abs ? "warn" : samePath ? "pass" : "warn",
      detail: `${canons[0].href}${!abs ? " (relative)" : ""}${samePath ? "" : " · points to a different path than this page"}`,
    });
  }

  // Indexing
  const robots = meta('meta[name="robots"]');
  c.push({ name: "Robots meta", status: robots && /noindex/i.test(robots) ? "warn" : "pass", detail: robots ?? "not set (indexable)" });
  const lang = document.documentElement.lang;
  c.push({ name: "<html lang>", status: lang ? "pass" : "fail", detail: lang || "missing" });
  c.push({ name: "Viewport meta", status: meta('meta[name="viewport"]') ? "pass" : "fail", detail: meta('meta[name="viewport"]') ?? "missing" });

  // Headings
  const hs = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(outside);
  const h1 = hs.filter((h) => h.tagName === "H1");
  c.push({
    name: "H1",
    status: h1.length === 1 ? "pass" : "fail",
    detail: h1.length === 1 ? (h1[0] as HTMLElement).innerText.replace(/\s+/g, " ").trim() : `${h1.length} H1 on this page (need exactly 1)`,
    selector: h1[0] ? describe(h1[0]).selector : undefined,
  });
  let prev = 0;
  const headings: Heading[] = hs.map((h) => {
    const level = Number(h.tagName[1]);
    const skip = prev > 0 && level > prev + 1;
    prev = level;
    return { level, text: (h as HTMLElement).innerText.replace(/\s+/g, " ").trim().slice(0, 90) || "(empty)", selector: describe(h).selector, skip };
  });
  const skips = headings.filter((h) => h.skip);
  c.push({ name: "Heading order", status: skips.length ? "warn" : "pass", detail: skips.length ? `${skips.length} skipped level(s), e.g. H${skips[0].level} "${skips[0].text}"` : `${headings.length} headings, no skipped levels`, selector: skips[0]?.selector });
  const empty = headings.filter((h) => h.text === "(empty)");
  if (empty.length) c.push({ name: "Empty headings", status: "fail", detail: `${empty.length} heading(s) with no text`, selector: empty[0].selector });

  // Social
  const og = ["og:title", "og:description", "og:image", "og:url", "og:type"].map((p) => [p, meta(`meta[property="${p}"]`)] as const);
  const missingOg = og.filter(([, v]) => !v).map(([p]) => p);
  c.push({ name: "Open Graph", status: missingOg.length ? (missingOg.includes("og:image") || missingOg.includes("og:title") ? "fail" : "warn") : "pass", detail: missingOg.length ? `missing ${missingOg.join(", ")}` : "title, description, image, url, type" });
  const ogImage = meta('meta[property="og:image"]');
  if (ogImage) {
    // Check it on this deployment: og:image points at the production domain, and the CSP blocks other origins anyway.
    const canonHost = canons[0] ? new URL(canons[0].href).host : location.host;
    const u = new URL(ogImage, location.href);
    const local = u.host === location.host || u.host === canonHost;
    const s = local ? await status(new URL(u.pathname, location.origin).href) : null;
    const w = meta('meta[property="og:image:width"]');
    const h = meta('meta[property="og:image:height"]');
    const size = w && h ? ` · ${w}×${h}` : "";
    c.push({
      name: "OG image",
      status: !s ? "info" : s.ok ? (/^https?:\/\//.test(ogImage) ? "pass" : "warn") : "fail",
      detail: `${ogImage}${size}${!s ? " · third-party, not fetched" : s.ok ? (local && u.host !== location.host ? ` · found at ${u.pathname} here` : "") : ` · ${u.pathname} ${s.code || "unreachable"}`}`,
    });
  }
  c.push({ name: "Twitter card", status: meta('meta[name="twitter:card"]') ? "pass" : "warn", detail: meta('meta[name="twitter:card"]') ?? "missing" });

  // Structured data
  const ld = [...document.querySelectorAll('script[type="application/ld+json"]')];
  const types: string[] = [];
  let broken = 0;
  for (const s of ld) {
    try {
      const j = JSON.parse(s.textContent ?? "");
      for (const x of [j, ...(j["@graph"] ?? [])].flat()) if (x?.["@type"]) types.push(String(x["@type"]));
    } catch {
      broken++;
    }
  }
  c.push({ name: "JSON-LD", status: broken ? "fail" : ld.length ? "pass" : "warn", detail: broken ? `${broken} block(s) not valid JSON` : ld.length ? [...new Set(types)].join(", ") || `${ld.length} block(s)` : "no structured data" });

  // Content
  const imgs = [...document.images].filter(outside);
  const noAlt = imgs.filter((i) => !i.hasAttribute("alt"));
  c.push({ name: "Image alt", status: noAlt.length ? "fail" : "pass", detail: noAlt.length ? `${noAlt.length} of ${imgs.length} images have no alt attribute` : `${imgs.length} images, all have alt`, selector: noAlt[0] ? describe(noAlt[0]).selector : undefined });
  const links = [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].filter(outside);
  const nameless = links.filter((a) => !a.innerText.trim() && !a.getAttribute("aria-label") && !a.querySelector("img[alt]:not([alt=''])"));
  const deadHash = links.filter((a) => a.getAttribute("href") === "#");
  const internal = links.filter((a) => a.origin === location.origin).length;
  c.push({
    name: "Links",
    status: nameless.length || deadHash.length ? "warn" : "pass",
    detail: `${internal} internal, ${links.length - internal} external${nameless.length ? ` · ${nameless.length} without text` : ""}${deadHash.length ? ` · ${deadHash.length} href="#"` : ""}`,
    selector: nameless[0] ? describe(nameless[0]).selector : undefined,
  });
  const words = (document.querySelector("main") as HTMLElement | null)?.innerText.split(/\s+/).filter(Boolean).length ?? 0;
  c.push({ name: "Word count", status: words < 150 ? "warn" : "info", detail: `${words} words in <main>${words < 150 ? " (thin content)" : ""}` });

  // Site files
  const [rb, sm] = await Promise.all([status("/robots.txt"), status("/sitemap.xml")]);
  c.push({ name: "robots.txt", status: rb.ok ? (/Disallow:\s*\/\s*$/m.test(rb.text) ? "warn" : "pass") : "fail", detail: rb.ok ? (/Disallow:\s*\/\s*$/m.test(rb.text) ? "blocks the whole site" : "found") : `missing (${rb.code})` });
  if (sm.ok) {
    const inMap = sm.text.includes(`${location.pathname}<`) || new RegExp(`<loc>[^<]*${location.pathname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc>`).test(sm.text);
    c.push({ name: "Sitemap", status: inMap ? "pass" : "warn", detail: inMap ? "found, lists this page" : "found, but this page is not in it" });
  } else c.push({ name: "Sitemap", status: "fail", detail: `missing (${sm.code})` });
  const icon = document.head.querySelector('link[rel~="icon"]');
  c.push({ name: "Favicon", status: icon ? "pass" : "warn", detail: icon?.getAttribute("href") ?? "missing" });

  const url = canons[0]?.href ?? location.href;
  return { checks: c, headings, snippet: { title: title || "(no title)", description: desc ?? "(no description: Google will pick text from the page)", url } };
}

export function useSeo(path: string, enabled = true): SeoState {
  const [s, setS] = useState<Pick<SeoState, "checks" | "headings" | "snippet">>({ checks: null, headings: [], snippet: null });
  const [running, setRunning] = useState(false);
  const run = useCallback(() => {
    setRunning(true);
    runSeo()
      .then(setS)
      .finally(() => setRunning(false));
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 1200); // Next updates <head> after a client-side navigation
    return () => clearTimeout(t);
  }, [path, run, enabled]);
  return { ...s, running, run, failing: s.checks?.filter((x) => x.status === "fail").length ?? 0 };
}

export function SeoPanel({ state, report, highlight }: { state: SeoState; report: Report; highlight: Highlight }) {
  const { checks, headings, snippet, running, run } = state;
  const show = (selector: string, label: string) => {
    const el = reveal(selector);
    if (el) requestAnimationFrame(() => highlight(describe(el).rect, label));
  };
  const u = snippet ? new URL(snippet.url) : null;
  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className="grow muted">{running ? "Checking…" : checks ? `${state.failing} failing · ${location.pathname}` : "Not run yet"}</span>
        <button type="button" className="btn small" onClick={run} disabled={running}>
          Re-run
        </button>
      </div>
      {snippet && u && (
        <div className="serp">
          <div className="muted" style={{ fontSize: 12 }}>
            {u.host}
            {u.pathname.replace(/\/$/, "").split("/").filter(Boolean).map((p) => ` › ${p}`)}
          </div>
          <div className="serp-t">{snippet.title.length > 60 ? snippet.title.slice(0, 58) + "…" : snippet.title}</div>
          <div className="serp-d">{snippet.description.length > 160 ? snippet.description.slice(0, 157) + "…" : snippet.description}</div>
        </div>
      )}
      <table className="checks">
        <tbody>
          {checks?.map((x) => (
            <tr key={x.name}>
              <td style={{ width: 60 }}>
                <span className={`pill ${x.status}`}>{x.status}</span>
              </td>
              <td style={{ width: 130 }}>{x.name}</td>
              <td className="muted" style={{ wordBreak: "break-word" }}>
                {x.detail}
              </td>
              <td style={{ width: 110, whiteSpace: "nowrap", textAlign: "right" }}>
                {x.selector && (
                  <button type="button" className="btn small" onClick={() => show(x.selector!, x.name)}>
                    Show
                  </button>
                )}{" "}
                {(x.status === "fail" || x.status === "warn") && (
                  <button
                    type="button"
                    className="btn small"
                    onClick={() =>
                      report({
                        source: "SEO",
                        type: "Content",
                        priority: x.status === "fail" ? "High" : "Low",
                        title: `SEO: ${x.name} on ${location.pathname}`,
                        note: `SEO check "${x.name}" is ${x.status}: ${x.detail}`,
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
      <h3>Heading outline</h3>
      <ul className="list" style={{ gap: 2 }}>
        {headings.map((h) => (
          <li key={h.selector}>
            <button type="button" className="outline" style={{ paddingLeft: (h.level - 1) * 14 }} onClick={() => show(h.selector, `h${h.level}`)}>
              <span className={`pill ${h.skip ? "warn" : ""}`}>H{h.level}</span> {h.text}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
