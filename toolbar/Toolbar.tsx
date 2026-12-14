"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { CSS } from "./styles";
import { Icon } from "./icons";
import { HOST_ID, describe, isToolbar } from "./lib/dom";
import { useLogs, useVitals, fmtVital, THRESHOLDS } from "./lib/store";
import type { Draft, Target } from "./lib/types";
import { useSession, login, logout, setForcedView, clientLink, isForcedClient, type Session } from "./lib/hub";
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
  const session = useSession();
  // Public visitors of a preview (no key, no login, no login configured) see nothing at all.
  if (!session || (session.view === "visitor" && !session.features.login)) return null;
  return createPortal(<App session={session} />, root);
}

function App({ session }: { session: Session }) {
  const path = usePathname();
  const team = session.view === "team" || session.view === "offline";
  const client = session.view === "client";
  const [loginError, setLoginError] = useState<string | null>(null);
  useEffect(() => {
    if (!loginError) return;
    const t = setTimeout(() => setLoginError(null), 4000);
    return () => clearTimeout(t);
  }, [loginError]);
  const [tab, setTab] = useState<Tab | null>(null);
  const [hidden, setHidden] = useState(false);
  const [lastTool, setLastTool] = useState<Tab>("console");
  const { corner, drag, moved, dragHandlers } = useCorner();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [picking, setPicking] = useState(false);
  const [hl, setHl] = useState<{ rect: Target["rect"]; label?: string } | null>(null);

  const logs = useLogs();
  const vitals = useVitals();
  const axe = useAxe(path, team);
  const sec = useSecurity(path, team);
  const seo = useSeo(path, team);
  const imgs = useImages(path, team);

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
  const lcpRate = lcp ? (lcp.rating === "good" ? "good" : lcp.rating === "poor" ? "bad" : "mid") : null;
  const a11yCount = axe.result?.violations.length ?? null;
  // One health dot on the W instead of eight badges on the bar.
  const health: "good" | "mid" | "bad" | null = !team
    ? null
    : errors || a11yCount || seo.failing || sec.failing || lcpRate === "bad"
      ? "bad"
      : imgs.issues || lcpRate === "mid"
        ? "mid"
        : lcp || axe.result || seo.checks
          ? "good"
          : null;
  const isTool = tab !== null && tab !== "feedback";
  const toggle = (t: Tab) => setTab((cur) => (cur === t ? null : t));
  const openTools = () => setTab((cur) => (cur && cur !== "feedback" ? null : lastTool));
  const pickTool = (t: Tab) => {
    setLastTool(t);
    setTab(t);
  };
  const toolBtn = (t: Tab, icon: ReactNode, label: string, badge?: ReactNode) => (
    <button type="button" role="tab" className="tab" aria-selected={tab === t} aria-controls="wx-panel" onClick={() => pickTool(t)} title={TITLES[t]}>
      {icon}
      <span>{label}</span>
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
        <section className={`panel p-${corner}`} id="wx-panel" role={isTool ? "tabpanel" : "dialog"} aria-label={TITLES[tab]}>
          {isTool ? (
            <div className="ph tools">
              <div role="tablist" aria-label="Toolbar panels" className="strip">
                {toolBtn("console", Icon.console, "Console", errors > 0 && <span className="badge bad">{errors}</span>)}
                {toolBtn("speed", Icon.speed, "Speed", lcp && <span className={`badge ${lcpRate}`} title={`LCP ≤ ${THRESHOLDS.LCP[0]} ms is good`}>{fmtVital("LCP", lcp.value)}</span>)}
                {toolBtn("images", Icon.images, "Images", imgs.images && <span className={`badge ${imgs.issues ? "mid" : "good"}`}>{imgs.issues}</span>)}
                {toolBtn("seo", Icon.seo, "SEO", seo.checks && <span className={`badge ${seo.failing ? "bad" : "good"}`}>{seo.failing}</span>)}
                {toolBtn("a11y", Icon.a11y, "A11y", a11yCount !== null && <span className={`badge ${a11yCount ? "bad" : "good"}`}>{a11yCount}</span>)}
                {toolBtn("security", Icon.security, "Security", sec.checks && <span className={`badge ${sec.failing ? "bad" : "good"}`}>{sec.failing}</span>)}
                {toolBtn("gates", Icon.gates, "Gates")}
              </div>
              <button type="button" className="tab icon" aria-label="Close panel" onClick={() => setTab(null)}>
                {Icon.close}
              </button>
            </div>
          ) : (
            <div className="ph">
              <h2>{client ? "Leave a comment" : TITLES[tab]}</h2>
              <button type="button" className="tab icon" aria-label="Close panel" onClick={() => setTab(null)}>
                {Icon.close}
              </button>
            </div>
          )}
          <div className="pb">
            {tab === "feedback" && (
              <FeedbackPanel
                session={session}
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
          {isTool && (
            <div className="pf">
              <Who session={session} onError={setLoginError} />
              <span className="grow" />
              <button type="button" className="tab" onClick={() => setHidden(true)} title="Bring it back with Alt+Shift+W">
                Hide <kbd>Alt+Shift+W</kbd>
              </button>
            </div>
          )}
        </section>
      )}

      <nav className={`bar c-${corner}${drag ? " dragging" : ""}`} aria-label="WebX preview toolbar" style={drag ? { left: drag.x, top: drag.y, right: "auto", bottom: "auto" } : undefined}>
        <button
          type="button"
          className="logo"
          title={team ? "Tools · drag to move" : "WebX · drag to move · Alt+Shift+W hides it"}
          aria-label={team ? "Open preview tools" : "Hide WebX toolbar (Alt+Shift+W)"}
          aria-expanded={team ? isTool : undefined}
          {...dragHandlers}
          onClick={() => {
            if (moved.current) return;
            if (team) openTools();
            else setHidden(true);
          }}
        >
          W{health && <span className={`dot ${health}`} aria-label={`Page health: ${health === "good" ? "all good" : health === "mid" ? "warnings" : "problems found"}`} />}
        </button>
        {session.view === "visitor" ? (
          <button type="button" className="tab" onClick={() => login().then(setLoginError)}>
            Team login
          </button>
        ) : (
          <button type="button" className="tab cta" aria-expanded={tab === "feedback"} aria-controls="wx-panel" onClick={() => toggle("feedback")}>
            {Icon.feedback}
            <span>{client ? "Comment" : "Feedback"}</span>
          </button>
        )}
        {client && <Who session={session} onError={setLoginError} />}
      </nav>
      {loginError && (
        <p className={`toast p-${corner}`} role="status">
          {loginError}
        </p>
      )}
    </div>
  );
}

/** Who is using the toolbar: GitHub user (logout), local team (switch to the client view for demos), or client. */
function Who({ session, onError }: { session: Session; onError: (e: string | null) => void }) {
  if (session.view === "team" && session.user && session.user !== "local")
    return (
      <>
      {session.previewKey && (
        <button type="button" className="tab" title="Copy the link to send the client" onClick={() => navigator.clipboard.writeText(clientLink(session.previewKey!)).then(() => onError("Client link copied. Send it to the client."))}>
          Client link
        </button>
      )}
      <button type="button" className="tab" onClick={logout} title={`Signed in as ${session.user} (${session.perm}). Click to sign out.`}>
        {/* no avatar image: the preview's CSP only allows images from the site itself */}
        <span className="logo" aria-hidden="true" style={{ width: 22, height: 22, fontSize: 11 }}>
          {session.user[0].toUpperCase()}
        </span>
        <span className="lbl">{session.user}</span>
      </button>
      </>
    );
  if (session.view === "team")
    return (
      <>
        {session.previewKey && (
          <button
            type="button"
            className="tab"
            title="Copy the link to send the client: they can leave comments, nothing else"
            onClick={() => navigator.clipboard.writeText(clientLink(session.previewKey!)).then(() => onError("Client link copied. Send it to the client."))}
          >
            Client link
          </button>
        )}
        {session.user === "local" && (
          <button type="button" className="tab" onClick={() => setForcedView("client", session.previewKey)} title="See what a client sees">
            Client view
          </button>
        )}
      </>
    );
  if (session.view === "client")
    return session.features.login ? (
      <button type="button" className="tab" onClick={() => login().then(onError)}>
        Team login
      </button>
    ) : isForcedClient() ? (
      <button type="button" className="tab" onClick={() => setForcedView(null)} title="Back to the team view (only on your own machine)">
        Team view
      </button>
    ) : null;
  return null;
}

type Corner = "br" | "bl" | "tr" | "tl";
const CORNER_KEY = "webx-corner";

/** Drag the W to any corner; the choice is remembered per browser. A drag is not a click. */
function useCorner() {
  const [corner, setCorner] = useState<Corner>(() => {
    const c = typeof localStorage === "undefined" ? null : localStorage.getItem(CORNER_KEY);
    return c === "bl" || c === "tr" || c === "tl" ? c : "br";
  });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const moved = useRef(false);
  const dragHandlers = {
    onPointerDown(e: RPointerEvent<HTMLButtonElement>) {
      if (e.button !== 0) return;
      const bar = e.currentTarget.parentElement!.getBoundingClientRect();
      start.current = { x: e.clientX, y: e.clientY, dx: e.clientX - bar.left, dy: e.clientY - bar.top };
      moved.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: RPointerEvent<HTMLButtonElement>) {
      const s = start.current;
      if (!s) return;
      if (!moved.current && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return;
      moved.current = true;
      setDrag({ x: e.clientX - s.dx, y: e.clientY - s.dy });
    },
    onPointerUp(e: RPointerEvent<HTMLButtonElement>) {
      start.current = null;
      if (!moved.current) return;
      const c = `${e.clientY < innerHeight / 2 ? "t" : "b"}${e.clientX < innerWidth / 2 ? "l" : "r"}` as Corner;
      setCorner(c);
      localStorage.setItem(CORNER_KEY, c);
      setDrag(null);
      // the click that follows this pointerup must not toggle the panel
      setTimeout(() => (moved.current = false), 0);
    },
    onPointerCancel() {
      start.current = null;
      moved.current = false;
      setDrag(null);
    },
  };
  return { corner, drag, moved, dragHandlers };
}
