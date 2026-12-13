"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { CSS } from "./styles";
import { Icon } from "./icons";
import { HOST_ID, describe, isToolbar } from "./lib/dom";
import { useLogs, useVitals, fmtVital, THRESHOLDS } from "./lib/store";
import type { Draft, Target } from "./lib/types";
import { FeedbackPanel } from "./panels/Feedback";
import { ConsolePanel } from "./panels/Console";
import { SpeedPanel } from "./panels/Speed";
import { A11yPanel, useAxe } from "./panels/A11y";
import { SecurityPanel, useSecurity } from "./panels/Security";
import { GatesPanel } from "./panels/Gates";
import { SeoPanel, useSeo } from "./panels/Seo";
import { ImagesPanel, useImages } from "./panels/Images";

type Tab = "feedback" | "console" | "speed" | "images" | "seo" | "a11y" | "security" | "gates";
const TITLES: Record<Tab, string> = {
  feedback: "Report an issue",
  console: "Console",
  speed: "Speed",
  images: "Images on this page",
  seo: "SEO",
  a11y: "Accessibility",
  security: "Security",
  gates: "Quality gates (Lighthouse)",
};

let shadow: ShadowRoot | null = null;
function getShadow() {
  if (!shadow) {
    const host = document.createElement("div");
    host.id = HOST_ID;
    document.body.appendChild(host);
    shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = CSS;
    shadow.appendChild(style);
  }
  return shadow;
}

export type Report = (d: Partial<Draft> & { source: string }) => void;
export type Highlight = (rect: Target["rect"] | null, label?: string) => void;

export default function Toolbar() {
  const [root] = useState(getShadow);
  return createPortal(<App />, root);
}

function App() {
  const path = usePathname();
  const [tab, setTab] = useState<Tab | null>(null);
  const [hidden, setHidden] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [picking, setPicking] = useState(false);
  const [hl, setHl] = useState<{ rect: Target["rect"]; label?: string } | null>(null);

  const logs = useLogs();
  const vitals = useVitals();
  const axe = useAxe(path);
  const sec = useSecurity(path);
  const seo = useSeo(path);
  const imgs = useImages(path);

  const report: Report = useCallback((d) => {
    setDraft({ title: "", note: "", type: "Bug", priority: "Medium", ...d });
    setTab("feedback");
  }, []);
  const highlight: Highlight = useCallback((rect, label) => setHl(rect ? { rect, label } : null), []);

  // Alt+Shift+W shows/hides the whole toolbar; Esc closes the panel or stops picking.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.code === "KeyW") setHidden((h) => !h);
      if (e.key === "Escape") {
        setPicking(false);
        setHl(null);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  // Element picker: hover outlines, click selects, the page never sees the click.
  useEffect(() => {
    if (!picking) return;
    const target = (e: Event) => {
      const el = e.composedPath()[0];
      return el instanceof Element && !isToolbar(el) ? el : null;
    };
    const move = (e: PointerEvent) => {
      const el = target(e);
      if (el) setHl({ rect: describe(el).rect, label: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "") });
    };
    const block = (e: Event) => {
      if (!target(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      const el = target(e);
      if (!el) return;
      block(e);
      const t = describe(el);
      setPicking(false);
      setHl({ rect: t.rect, label: t.selector });
      setDraft((d) => ({ title: "", note: "", type: "UI", priority: "Medium", source: "Feedback", ...d, target: t }));
      setTab("feedback");
    };
    document.documentElement.style.cursor = "crosshair";
    addEventListener("pointermove", move, true);
    addEventListener("click", click, true);
    addEventListener("pointerdown", block, true);
    addEventListener("mousedown", block, true);
    return () => {
      document.documentElement.style.cursor = "";
      removeEventListener("pointermove", move, true);
      removeEventListener("click", click, true);
      removeEventListener("pointerdown", block, true);
      removeEventListener("mousedown", block, true);
    };
  }, [picking]);

  // Clear a highlight when the page scrolls (its rect is stale then).
  useEffect(() => {
    if (!hl || picking) return;
    const clear = () => setHl(null);
    const t = setTimeout(() => addEventListener("scroll", clear, { once: true, passive: true }), 400);
    return () => {
      clearTimeout(t);
      removeEventListener("scroll", clear);
    };
  }, [hl, picking]);

  if (hidden) return null;

  const errors = logs.filter((l) => l.kind !== "warn").length;
  const lcp = vitals.LCP;
  const toggle = (t: Tab) => setTab((cur) => (cur === t ? null : t));
  const tabBtn = (t: Tab, icon: ReactNode, label: string, badge?: ReactNode) => (
    <button type="button" role="tab" className="tab" aria-selected={tab === t} aria-controls="wx-panel" onClick={() => toggle(t)} title={TITLES[t]}>
      {icon}
      <span className="lbl">{label}</span>
      {badge}
    </button>
  );

  return (
    <div className="wx">
      {hl && (
        <div className="hl" style={{ left: hl.rect.x - 2, top: hl.rect.y - 2, width: hl.rect.w + 4, height: hl.rect.h + 4 }}>
          {hl.label && <span>{hl.label}</span>}
        </div>
      )}
      {picking && <div className="pickhint" role="status">Click the element with the problem · Esc to cancel</div>}

      {tab && (
        <section className="panel" id="wx-panel" role="tabpanel" aria-label={TITLES[tab]}>
          <div className="ph">
            <h2>{TITLES[tab]}</h2>
            <button type="button" className="tab" aria-label="Close panel" onClick={() => setTab(null)}>
              {Icon.close}
            </button>
          </div>
          <div className="pb">
            {tab === "feedback" && (
              <FeedbackPanel
                draft={draft}
                setDraft={setDraft}
                onPick={() => {
                  setPicking(true);
                  setTab(null);
                }}
                highlight={highlight}
              />
            )}
            {tab === "console" && <ConsolePanel logs={logs} report={report} />}
            {tab === "speed" && <SpeedPanel vitals={vitals} report={report} />}
            {tab === "images" && <ImagesPanel state={imgs} report={report} highlight={highlight} />}
            {tab === "seo" && <SeoPanel state={seo} report={report} highlight={highlight} />}
            {tab === "a11y" && <A11yPanel state={axe} report={report} highlight={highlight} />}
            {tab === "security" && <SecurityPanel state={sec} report={report} />}
            {tab === "gates" && <GatesPanel />}
          </div>
        </section>
      )}

      <nav className="bar" aria-label="WebX preview toolbar">
        <button type="button" className="logo" title="WebX preview toolbar · Alt+Shift+W hides it" aria-label="Hide WebX toolbar (Alt+Shift+W)" onClick={() => setHidden(true)}>
          W
        </button>
        <div role="tablist" aria-label="Toolbar panels" className="row" style={{ gap: 2, flexWrap: "nowrap" }}>
          {tabBtn("feedback", Icon.feedback, "Feedback")}
          <span className="sep" />
          {tabBtn("console", Icon.console, "Console", errors > 0 && <span className="badge bad">{errors}</span>)}
          {tabBtn(
            "speed",
            Icon.speed,
            "Speed",
            lcp && <span className={`badge ${lcp.rating === "good" ? "good" : lcp.rating === "poor" ? "bad" : "mid"}`} title={`LCP ≤ ${THRESHOLDS.LCP[0]} ms is good`}>{fmtVital("LCP", lcp.value)}</span>,
          )}
          {tabBtn("images", Icon.images, "Images", imgs.images && <span className={`badge ${imgs.issues ? "mid" : "good"}`}>{imgs.issues}</span>)}
          {tabBtn("seo", Icon.seo, "SEO", seo.checks && <span className={`badge ${seo.failing ? "bad" : "good"}`}>{seo.failing}</span>)}
          {tabBtn("a11y", Icon.a11y, "A11y", axe.result && <span className={`badge ${axe.result.violations.length ? "bad" : "good"}`}>{axe.result.violations.length}</span>)}
          {tabBtn("security", Icon.security, "Security", sec.checks && <span className={`badge ${sec.failing ? "bad" : "good"}`}>{sec.failing}</span>)}
          {tabBtn("gates", Icon.gates, "Gates")}
        </div>
      </nav>
    </div>
  );
}
