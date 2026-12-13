import { fmtVital, useResources, vitalTarget, THRESHOLDS, TOOLBAR_START, type Metric, type VitalName } from "../lib/store";
import type { Report } from "../Toolbar";

const ORDER: VitalName[] = ["LCP", "CLS", "INP", "FCP", "TTFB"];
const HINT: Record<VitalName, string> = {
  LCP: "Largest Contentful Paint",
  CLS: "Cumulative Layout Shift",
  INP: "Interaction to Next Paint (click something)",
  FCP: "First Contentful Paint",
  TTFB: "Time to First Byte",
};
const SLOW_MS = 600;

const kb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(2)} MB` : `${Math.round(b / 1024)} KB`);
function kind(r: PerformanceResourceTiming) {
  const u = r.name.split("?")[0];
  if (/\.(avif|webp|png|jpe?g|gif|svg|ico)$/.test(u) || r.initiatorType === "img") return "Images";
  if (/\.(woff2?|ttf|otf)$/.test(u)) return "Fonts";
  if (/\.css$/.test(u)) return "CSS";
  if (/\.m?js$/.test(u) || r.initiatorType === "script") return "JS";
  if (r.initiatorType === "fetch" || r.initiatorType === "xmlhttprequest") return "Fetch";
  return "Other";
}
const size = (r: PerformanceResourceTiming) => r.transferSize || r.encodedBodySize || 0;
const short = (u: string) => {
  try {
    const x = new URL(u);
    return (x.origin === location.origin ? "" : x.host) + x.pathname;
  } catch {
    return u;
  }
};

export function SpeedPanel({ vitals, report }: { vitals: Partial<Record<VitalName, Metric>>; report: Report }) {
  const all = useResources();
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  // The site's own requests: leave out the toolbar's chunks and checks so the numbers match production.
  const res = all.filter((r) => !r.name.includes("/__webx/") && !(r.startTime >= TOOLBAR_START && ["script", "fetch", "link", "other"].includes(r.initiatorType) && !/\.(avif|webp|png|jpe?g|svg|woff2?)(\?|$)/.test(r.name)));
  const total = res.reduce((s, r) => s + size(r), nav ? size(nav) : 0);
  const byKind = new Map<string, { n: number; b: number }>();
  for (const r of res) {
    const k = kind(r);
    const cur = byKind.get(k) ?? { n: 0, b: 0 };
    byKind.set(k, { n: cur.n + 1, b: cur.b + size(r) });
  }
  const slow = res.filter((r) => r.duration > SLOW_MS).sort((a, b) => b.duration - a.duration).slice(0, 8);
  const heavy = res.toSorted((a, b) => size(b) - size(a)).slice(0, 6);
  const failed = res.filter((r) => r.responseStatus >= 400);
  const thirdParty = [...new Set(res.map((r) => new URL(r.name).origin).filter((o) => o !== location.origin))];

  const reportVital = (n: VitalName, m: Metric) =>
    report({
      source: "Speed",
      type: "Performance",
      priority: m.rating === "poor" ? "High" : "Medium",
      title: `${n} is ${fmtVital(n, m.value)} on ${location.pathname} (${m.rating})`,
      note: `${HINT[n]} = ${fmtVital(n, m.value)}; good is ≤ ${n === "CLS" ? THRESHOLDS[n][0] : `${THRESHOLDS[n][0]} ms`}.\nViewport ${innerWidth}×${innerHeight}.\nElement: ${vitalTarget(m) ?? "unknown"}`,
    });

  return (
    <>
      <div className="vitals">
        {ORDER.map((n) => {
          const m = vitals[n];
          const cls = !m ? "muted" : m.rating === "good" ? "good" : m.rating === "poor" ? "bad" : "mid";
          return (
            <div key={n} className="vital" title={HINT[n]}>
              <span>{n}</span>
              <b className={cls}>{m ? fmtVital(n, m.value) : "–"}</b>
              {m && vitalTarget(m) && <span title={vitalTarget(m)!} style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{vitalTarget(m)}</span>}
              {m && m.rating !== "good" && (
                <button type="button" className="btn small" onClick={() => reportVital(n, m)}>
                  Report
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="muted" style={{ marginTop: 0 }}>
        Live from this browser ({innerWidth}px wide). Lab scores (Lighthouse) are in the Gates tab.
      </p>

      <h3>Page weight · {kb(total)} in {res.length + 1} requests (toolbar excluded)</h3>
      <table>
        <tbody>
          {[...byKind.entries()]
            .sort((a, b) => b[1].b - a[1].b)
            .map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td className="num">{v.n}</td>
                <td className="num">{kb(v.b)}</td>
              </tr>
            ))}
        </tbody>
      </table>

      <h3>Heaviest files</h3>
      <table>
        <tbody>
          {heavy.map((r) => (
            <tr key={r.name + r.startTime}>
              <td className="url">{short(r.name)}</td>
              <td className="num">{kb(size(r))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Slow requests (over {SLOW_MS} ms)</h3>
      {slow.length === 0 ? (
        <p className="muted">None.</p>
      ) : (
        <table>
          <tbody>
            {slow.map((r) => (
              <tr key={r.name + r.startTime}>
                <td className="url">{short(r.name)}</td>
                <td className="num">{Math.round(r.duration)} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {failed.length > 0 && (
        <>
          <h3>Failed requests</h3>
          <table>
            <tbody>
              {failed.map((r) => (
                <tr key={r.name + r.startTime}>
                  <td className="url">{short(r.name)}</td>
                  <td className="num bad">{r.responseStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>Third-party origins</h3>
      <p className="muted" style={{ margin: 0 }}>{thirdParty.length ? thirdParty.join(", ") : "None. Everything is served from this site."}</p>
    </>
  );
}
