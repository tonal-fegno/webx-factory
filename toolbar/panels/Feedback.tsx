import { useCallback, useEffect, useState } from "react";
import { Icon } from "../icons";
import { reveal, describe } from "../lib/dom";
import { api, type Session } from "../lib/hub";
import { claudePrompt, screenshot, send, type SendResult } from "../lib/report";
import type { Draft } from "../lib/types";
import type { Highlight } from "../Toolbar";

const TYPES: Draft["type"][] = ["Bug", "UI", "Content", "Accessibility", "Performance", "Security"];
const PRIORITIES: Draft["priority"][] = ["Low", "Medium", "High"];
const blank: Draft = { title: "", note: "", type: "UI", priority: "Medium", source: "Feedback" };

type Fix = { status: string; by?: string; run?: { url: string } | null; pr?: { url: string; number: number } | null } | null;
type Sent = { key: string; title: string; url?: string; mode: string; author?: string; assignee?: string; view?: string; fix: Fix };

const FIX_LABEL: Record<string, string> = {
  queued: "AI fix queued…",
  running: "AI is fixing…",
  pr: "PR ready",
  merged: "Fixed (merged)",
  closed: "PR closed",
  failed: "AI fix failed",
  "no-change": "AI made no change",
};
const ACTIVE = new Set(["queued", "running"]);

export function FeedbackPanel({
  session,
  draft,
  setDraft,
  onPick,
  highlight,
}: {
  session: Session;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  onPick: () => void;
  highlight: Highlight;
}) {
  const client = session.view === "client";
  const d = draft ?? blank;
  const set = (p: Partial<Draft>) => setDraft({ ...d, ...p });
  const [name, setName] = useState(() => (typeof localStorage === "undefined" ? "" : (localStorage.getItem("webx-name") ?? "")));
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<SendResult | null>(null);
  const [recent, setRecent] = useState<Sent[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [membersError, setMembersError] = useState<string | null>(null);
  const zoho = !client && session.features.zoho;
  useEffect(() => {
    if (!zoho) return;
    api("/zoho/members")
      .then((r) => (r.ok ? r.json() : { members: [], error: `Hub error ${r.status}` }))
      .then((j: { members?: { id: string; name: string }[]; error?: string } | { id: string; name: string }[]) => {
        const list = Array.isArray(j) ? j : (j.members ?? []);
        setMembers(list);
        setMembersError(Array.isArray(j) ? null : (j.error ?? null));
      })
      .catch(() => setMembersError("Could not reach the hub"));
  }, [zoho]);

  const load = useCallback(() => {
    if (client) return;
    api("/feedback")
      .then((r) => (r.ok ? r.json() : []))
      .then(setRecent)
      .catch(() => {});
  }, [client]);
  useEffect(load, [load, result]);

  // Follow running AI fixes until a PR shows up (or the run fails).
  const active = recent.filter((s) => s.fix && ACTIVE.has(s.fix.status)).map((s) => s.key);
  const activeKey = active.join(",");
  useEffect(() => {
    if (!activeKey) return;
    const t = setInterval(async () => {
      const updates = await Promise.all(activeKey.split(",").map((k) => api(`/fix/${k}`).then((r) => (r.ok ? r.json() : null)).then((f) => [k, f] as const)));
      setRecent((rs) => rs.map((s) => ({ ...s, fix: updates.find(([k]) => k === s.key)?.[1] ?? s.fix })));
    }, 8000);
    return () => clearInterval(t);
  }, [activeKey]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!d.title.trim() || (client && !name.trim())) return;
    if (client) localStorage.setItem("webx-name", name.trim());
    setResult(null);
    setBusy("Taking screenshot…");
    let target = d.target;
    if (target) {
      const el = reveal(target.selector);
      if (el) target = { ...target, rect: describe(el).rect };
    }
    highlight(null);
    await new Promise((r) => setTimeout(r, 120));
    const shot = await screenshot({ ...d, target });
    setBusy(client ? "Sending…" : "Creating the bug…");
    const res = await send({ ...d, target, source: client ? "Client comment" : d.source }, shot, client ? name.trim() : undefined);
    setBusy(null);
    setResult(res);
    if (res.ok) setDraft(null);
  }

  async function fix(key: string) {
    setNote(null);
    const r = await api("/fix", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setNote(j.error ?? `Fix failed (${r.status})`);
    setRecent((rs) => rs.map((s) => (s.key === key ? { ...s, fix: j.fix } : s)));
  }

  async function copy(s: Sent) {
    const rec = await api(`/feedback/${s.key}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    await navigator.clipboard.writeText(claudePrompt(s.key, s.title, rec?.description ?? ""));
    setNote(`Copied. Paste it into Claude Code in this site's repo to fix ${s.key} on your machine.`);
  }

  return (
    <>
      {result?.ok && (
        <p className="note good" role="status">
          {client ? "Thanks! Your comment reached the team: " : result.mode === "zoho" ? "Created in Zoho Sprints: " : "Saved (Zoho not connected yet): "}
          {result.url ? (
            <a href={result.url} target="_blank" rel="noreferrer">
              {result.key}
            </a>
          ) : (
            <strong>{result.key}</strong>
          )}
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
              {d.target ? "Pick another element" : client ? "Point at it on the page" : "Pick element"}
            </span>
          </button>
          {d.target && (
            <button type="button" className="btn small" onClick={() => set({ target: undefined })}>
              Clear
            </button>
          )}
          <span className="grow" />
          {!client && (
            <span className="muted" style={{ fontSize: 12 }}>
              from {d.source}
            </span>
          )}
        </div>
        {d.target && (
          <div className="target">
            {d.target.selector}
            {d.target.section && <div className="muted">in {d.target.section}</div>}
          </div>
        )}
        {client && (
          <label>
            Your name
            <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
        )}
        <label>
          {client ? "Your comment (one line)" : "Title"}
          <input required value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={client ? "Can the phone number be bigger?" : "Hero heading overlaps the photo on mobile"} />
        </label>
        <label>
          {client ? "More detail (optional)" : "What's wrong? What should happen?"}
          <textarea value={d.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
        {!client && (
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
        )}
        {zoho && members.length === 0 && membersError && (
          <p className="muted" style={{ margin: 0, fontSize: 12 }} title={membersError}>
            Assign to is off: {membersError.length > 140 ? membersError.slice(0, 140) + "…" : membersError}
          </p>
        )}
        {members.length > 0 && (
          <label>
            Assign to
            <select value={d.assignee ?? ""} onChange={(e) => set({ assignee: e.target.value || undefined })}>
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          {client ? "A screenshot of this page goes with it, so we see what you see." : `Sent with it: screenshot, URL, ${innerWidth}×${innerHeight} viewport, browser, selector, recent console errors and web vitals.`}
        </p>
        <div className="row">
          <span className="grow muted" aria-live="polite">
            {busy}
          </span>
          <button type="submit" className="btn primary" disabled={!!busy || !d.title.trim() || (client && !name.trim())}>
            {client ? "Send comment" : session.features.zoho ? "Send to Zoho Sprints" : "Save bug"}
          </button>
        </div>
      </form>

      {!client && recent.length > 0 && (
        <>
          <h3>Recent</h3>
          {note && <p className="note">{note}</p>}
          <ul className="list">
            {recent.slice(0, 8).map((s) => (
              <li key={s.key} className="item">
                <div className="row" style={{ gap: 8 }}>
                  <span className="pill">{s.key}</span>
                  <span className="grow">{s.title}</span>
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noreferrer">
                      Zoho
                    </a>
                  )}
                </div>
                <div className="meta">
                  {s.author && <span>{s.view === "client" ? `client · ${s.author}` : s.author}</span>}
                  {s.assignee && <span>→ {s.assignee}</span>}
                  {s.fix && (
                    <span className={s.fix.status === "pr" || s.fix.status === "merged" ? "good" : s.fix.status === "failed" ? "bad" : "mid"}>
                      {FIX_LABEL[s.fix.status] ?? s.fix.status}
                    </span>
                  )}
                  {s.fix?.pr && (
                    <a href={s.fix.pr.url} target="_blank" rel="noreferrer">
                      PR #{s.fix.pr.number}
                    </a>
                  )}
                  {s.fix?.run && !s.fix.pr && (
                    <a href={s.fix.run.url} target="_blank" rel="noreferrer">
                      run
                    </a>
                  )}
                  <span className="grow" />
                  <button type="button" className="btn small" onClick={() => copy(s)} title="Fix it on your machine with Claude Code">
                    Copy for Claude
                  </button>
                  {session.features.fix && (!s.fix || ["failed", "closed", "no-change"].includes(s.fix.status)) && (
                    <button type="button" className="btn small primary" onClick={() => fix(s.key)} title="Claude Code fixes it in GitHub Actions and opens a PR">
                      Fix with AI
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {!session.features.fix && (
            <p className="muted" style={{ fontSize: 12 }}>
              Fix with AI needs a team login with write access and a GITHUB_TOKEN on the hub.
            </p>
          )}
        </>
      )}
    </>
  );
}
