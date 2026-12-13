import { useCallback, useEffect, useState } from "react";
import type { AxeResults, Result } from "axe-core";
import { HOST_ID, describe, reveal } from "../lib/dom";
import type { Highlight, Report } from "../Toolbar";

export type HouseIssue = { id: string; help: string; selectors: string[] };
export type AxeState = { running: boolean; result: AxeResults | null; house: HouseIssue[]; run: () => void; error?: string };

const IMPACT = { critical: 0, serious: 1, moderate: 2, minor: 3 } as Record<string, number>;

/** WebX house rules (CLAUDE.md) that axe does not check. */
function houseRules(): HouseIssue[] {
  const out: HouseIssue[] = [];
  const sel = (els: Element[]) => els.slice(0, 10).map((e) => describe(e).selector);
  const h1 = [...document.querySelectorAll("h1")].filter((e) => !e.closest(`#${HOST_ID}`));
  if (h1.length !== 1) out.push({ id: "one-h1", help: `Page has ${h1.length} <h1> elements (house rule: exactly one)`, selectors: sel(h1) });
  const sections = [...document.querySelectorAll("main section:not([aria-labelledby]):not([aria-label])")];
  if (sections.length) out.push({ id: "section-labelled", help: "Sections without aria-labelledby", selectors: sel(sections) });
  const forms = [...document.querySelectorAll("form:not([action]), form:not([method])")];
  if (forms.length) out.push({ id: "form-fallback", help: "Forms without method + action (must work without JS)", selectors: sel(forms) });
  return out;
}

export function useAxe(path: string, enabled = true): AxeState {
  const [state, setState] = useState<Omit<AxeState, "run">>({ running: false, result: null, house: [] });
  const run = useCallback(async () => {
    setState((s) => ({ ...s, running: true, error: undefined }));
    try {
      const axe = (await import("axe-core")).default;
      const result = await axe.run(
        { exclude: [`#${HOST_ID}`] },
        { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }, resultTypes: ["violations"] },
      );
      result.violations.sort((a, b) => (IMPACT[a.impact ?? "minor"] ?? 4) - (IMPACT[b.impact ?? "minor"] ?? 4));
      setState({ running: false, result, house: houseRules() });
    } catch (e) {
      setState((s) => ({ ...s, running: false, error: String(e) }));
    }
  }, []);
  // Re-check on every page, after reveal animations have had a moment to settle.
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 2500);
    return () => clearTimeout(t);
  }, [path, run, enabled]);
  return { ...state, run };
}

export function A11yPanel({ state, report, highlight }: { state: AxeState; report: Report; highlight: Highlight }) {
  const { result, house, running, run, error } = state;
  const show = (selector: string, label: string) => {
    const el = reveal(selector);
    if (el) requestAnimationFrame(() => highlight(describe(el).rect, label));
  };
  const reportRule = (v: Result) => {
    const first = v.nodes[0];
    const el = first ? reveal(String(first.target[0])) : null;
    report({
      source: "Accessibility",
      type: "Accessibility",
      priority: v.impact === "critical" || v.impact === "serious" ? "High" : "Medium",
      title: `A11y: ${v.help} (${v.nodes.length}× on ${location.pathname})`,
      note: [
        `axe rule ${v.id} (${v.impact}): ${v.description}`,
        `Docs: ${v.helpUrl}`,
        ...v.nodes.slice(0, 8).map((n) => `- ${n.target.join(" ")}\n  ${n.failureSummary?.replace(/\n/g, " ") ?? ""}`),
      ].join("\n"),
      target: el ? describe(el) : undefined,
    });
  };
  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className="grow muted">
          {running ? "Running axe-core…" : result ? `axe-core ${result.testEngine.version} · WCAG 2.2 AA + best practice · ${result.violations.length} rule(s) failing` : "Not run yet"}
        </span>
        <button type="button" className="btn small" onClick={run} disabled={running}>
          Re-run
        </button>
      </div>
      {error && <p className="bad">{error}</p>}
      {result && result.violations.length === 0 && house.length === 0 && <p className="empty good">No accessibility violations on this page.</p>}
      <ul className="list">
        {result?.violations.map((v) => (
          <li key={v.id} className="item">
            <div>
              <strong>{v.help}</strong>
            </div>
            <div className="meta">
              <span className={`pill ${v.impact}`}>{v.impact}</span>
              <span>{v.id}</span>
              <span>{v.nodes.length} element(s)</span>
              <a href={v.helpUrl} target="_blank" rel="noreferrer">
                How to fix
              </a>
              <span className="grow" />
              <button type="button" className="btn small" onClick={() => reportRule(v)}>
                Report bug
              </button>
            </div>
            <ul className="list" style={{ marginTop: 6 }}>
              {v.nodes.slice(0, 5).map((n, i) => (
                <li key={i} className="row" style={{ gap: 6 }}>
                  <button type="button" className="btn small" onClick={() => show(String(n.target[0]), v.id)}>
                    Show
                  </button>
                  <code className="grow muted" style={{ fontSize: 11, wordBreak: "break-all" }}>
                    {n.target.join(" ")}
                  </code>
                </li>
              ))}
            </ul>
          </li>
        ))}
        {house.map((h) => (
          <li key={h.id} className="item">
            <strong>{h.help}</strong>
            <div className="meta">
              <span className="pill moderate">house rule</span>
              <span className="grow" />
              <button
                type="button"
                className="btn small"
                onClick={() => report({ source: "Accessibility", type: "Accessibility", priority: "Medium", title: `${h.help} on ${location.pathname}`, note: h.selectors.join("\n") })}
              >
                Report bug
              </button>
            </div>
            {h.selectors.slice(0, 5).map((s) => (
              <div key={s} className="row" style={{ gap: 6, marginTop: 4 }}>
                <button type="button" className="btn small" onClick={() => show(s, h.id)}>
                  Show
                </button>
                <code className="muted" style={{ fontSize: 11 }}>{s}</code>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
}
