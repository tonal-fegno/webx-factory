import { useState } from "react";
import type { LogEntry } from "../lib/types";
import type { Report } from "../Toolbar";
import { httpReport, toCurl } from "../lib/http";

const FILTERS = { all: "All", error: "Errors", warn: "Warnings", network: "Network" } as const;
type Filter = keyof typeof FILTERS;

export function ConsolePanel({ logs, report }: { logs: LogEntry[]; report: Report }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const shown = logs
    .filter((l) => filter === "all" || (filter === "network" ? ["network", "resource", "csp"].includes(l.kind) : l.kind === filter))
    .slice(-200)
    .reverse();
  return (
    <>
      <div className="row" style={{ marginBottom: 10 }}>
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} type="button" className="btn small" aria-pressed={filter === f} style={filter === f ? { borderColor: "var(--acc2)" } : undefined} onClick={() => setFilter(f)}>
            {FILTERS[f]}
          </button>
        ))}
        <span className="grow" />
        <span className="muted">{logs.length} since load</span>
      </div>
      {shown.length === 0 ? (
        <p className="empty">Nothing here. JS errors, warnings, failed requests and CSP blocks show up live.</p>
      ) : (
        <ul className="list">
          {shown.map((l, i) => (
            <li key={`${l.t}-${i}`} className="item">
              <div className="msg">{l.msg.length > 600 ? l.msg.slice(0, 600) + "…" : l.msg}</div>
              <div className="meta">
                <span className={`pill ${l.kind}`}>{l.kind}</span>
                <span>{new Date(l.t).toLocaleTimeString()}</span>
                <span>{l.path}</span>
                {l.ms != null && <span>{l.ms} ms</span>}
                {l.src && <span title={l.src}>{l.src.split("/").pop()}</span>}
                <span className="grow" />
                {l.http && (
                  <>
                    <button type="button" className="btn small" aria-expanded={open === l.t} onClick={() => setOpen(open === l.t ? null : l.t)}>
                      {open === l.t ? "Hide details" : "Details"}
                    </button>
                    <button
                      type="button"
                      className="btn small"
                      onClick={() =>
                        navigator.clipboard.writeText(toCurl(l.http!)).then(() => {
                          setCopied(l.t);
                          setTimeout(() => setCopied(null), 1500);
                        })
                      }
                    >
                      {copied === l.t ? "Copied" : "Copy cURL"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn small"
                  onClick={() =>
                    report({
                      source: "Console",
                      type: l.kind === "csp" ? "Security" : "Bug",
                      priority: l.kind === "error" || (l.http?.res?.status ?? 0) >= 500 ? "High" : "Medium",
                      title: l.http
                        ? `${l.http.req.method} ${new URL(l.http.req.url, location.href).pathname} ${l.http.res ? `returns ${l.http.res.status}` : "fails"} on ${l.path}`.slice(0, 120)
                        : `${l.kind === "warn" ? "Warning" : "Error"} on ${l.path}: ${l.msg.split("\n")[0].slice(0, 90)}`,
                      note: l.http
                        ? httpReport(l.http).slice(0, 7000)
                        : [l.msg, l.src && `Source: ${l.src}`, l.stack && `Stack:\n${l.stack}`].filter(Boolean).join("\n\n").slice(0, 4000),
                    })
                  }
                >
                  Report bug
                </button>
              </div>
              {l.http && open === l.t && <pre className="http">{httpReport(l.http)}</pre>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
