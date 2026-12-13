import { useEffect, useState } from "react";
import { Icon } from "../icons";
import { reveal, describe } from "../lib/dom";
import { screenshot, send, type SendResult } from "../lib/report";
import type { Draft } from "../lib/types";
import type { Highlight } from "../Toolbar";

const TYPES: Draft["type"][] = ["Bug", "UI", "Content", "Accessibility", "Performance", "Security"];
const PRIORITIES: Draft["priority"][] = ["Low", "Medium", "High"];
const blank: Draft = { title: "", note: "", type: "UI", priority: "Medium", source: "Feedback" };

type Sent = { key: string; title: string; url?: string; mode: string };

export function FeedbackPanel({
  draft,
  setDraft,
  onPick,
  highlight,
}: {
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  onPick: () => void;
  highlight: Highlight;
}) {
  const d = draft ?? blank;
  const set = (p: Partial<Draft>) => setDraft({ ...d, ...p });
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<SendResult | null>(null);
  const [recent, setRecent] = useState<Sent[]>([]);

  useEffect(() => {
    fetch("/__webx/feedback", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then(setRecent)
      .catch(() => {});
  }, [result]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!d.title.trim()) return;
    setResult(null);
    setBusy("Taking screenshot…");
    // Bring the marked element back into view so the screenshot shows it
    let target = d.target;
    if (target) {
      const el = reveal(target.selector);
      if (el) target = { ...target, rect: describe(el).rect };
    }
    highlight(null);
    await new Promise((r) => setTimeout(r, 120));
    const shot = await screenshot({ ...d, target });
    setBusy("Creating the bug…");
    const res = await send({ ...d, target }, shot);
    setBusy(null);
    setResult(res);
    if (res.ok) setDraft(null);
  }

  return (
    <>
      {result?.ok && (
        <p className="note good" role="status">
          {result.mode === "zoho" ? "Created in Zoho Sprints: " : "Saved locally (Zoho not connected yet): "}
          {result.url ? (
            <a href={result.url} target="_blank" rel="noreferrer">
              {result.key}
            </a>
          ) : (
            <strong>{result.key}</strong>
          )}
          {result.file && <span className="muted"> · {result.file}</span>}
          {result.warning && <span className="mid"> · {result.warning}</span>}
        </p>
      )}
      {result && !result.ok && (
        <p className="note bad" role="alert">
          {result.error}
        </p>
      )}
      <form className="form" onSubmit={submit}>
        <div className="row">
          <button type="button" className="btn" onClick={onPick}>
            <span className="row" style={{ gap: 6 }}>
              <span style={{ width: 14, height: 14, display: "inline-flex" }}>{Icon.pick}</span>
              {d.target ? "Pick another element" : "Pick element"}
            </span>
          </button>
          {d.target && (
            <button type="button" className="btn small" onClick={() => set({ target: undefined })}>
              Clear
            </button>
          )}
          <span className="grow" />
          <span className="muted" style={{ fontSize: 12 }}>
            from {d.source}
          </span>
        </div>
        {d.target && (
          <div className="target">
            {d.target.selector}
            {d.target.section && <div className="muted">in {d.target.section}</div>}
          </div>
        )}
        <label>
          Title
          <input required value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder="Hero heading overlaps the photo on mobile" />
        </label>
        <label>
          What&apos;s wrong? What should happen?
          <textarea value={d.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
        <div className="two">
          <label>
            Type
            <select value={d.type} onChange={(e) => set({ type: e.target.value as Draft["type"] })}>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select value={d.priority} onChange={(e) => set({ priority: e.target.value as Draft["priority"] })}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          Sent with it: screenshot, URL, {innerWidth}×{innerHeight} viewport, browser, selector, recent console errors and web vitals.
        </p>
        <div className="row">
          <span className="grow muted" aria-live="polite">
            {busy}
          </span>
          <button type="submit" className="btn primary" disabled={!!busy || !d.title.trim()}>
            Send to Zoho Sprints
          </button>
        </div>
      </form>
      {recent.length > 0 && (
        <>
          <h3>Recent</h3>
          <ul className="list">
            {recent.slice(0, 5).map((s) => (
              <li key={s.key} className="row" style={{ gap: 8 }}>
                <span className="pill">{s.key}</span>
                <span className="grow">{s.title}</span>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    open
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
