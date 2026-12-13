import { useEffect, useState } from "react";
import { api } from "../lib/hub";

type Gate = { name: string; pass: boolean; summary: string };
type GatesReport = { ok: boolean; time: string; commit?: string; results: Gate[] };

/** Lighthouse can't run inside the page, so this shows the last `npm run gates` report (served by the preview relay) and links to PageSpeed. */
export function GatesPanel() {
  const [data, setData] = useState<GatesReport | null | "none">(null);
  useEffect(() => {
    api("/gates.json")
      .then((r) => (r.ok ? r.json() : { none: true }))
      .then((j) => (j.none ? "none" : j))
      .then(setData)
      .catch(() => setData("none"));
  }, []);
  const isPublic = location.protocol === "https:" && !/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  const psi = `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(location.href)}&form_factor=mobile`;
  return (
    <>
      {data === null && <p className="muted">Loading…</p>}
      {data === "none" && (
        <p className="note">
          No gates report here yet. Run <code>npm run gates</code>, then <code>npm run preview -- --no-build</code>, or open the report in the PR&apos;s CI run.
        </p>
      )}
      {data && data !== "none" && (
        <>
          <p className={data.ok ? "good" : "bad"} style={{ marginTop: 0 }}>
            {data.ok ? "All gates passed" : "Some gates failed"} · {new Date(data.time).toLocaleString()}
            {data.commit ? ` · ${data.commit}` : ""}
          </p>
          <table>
            <tbody>
              {data.results.map((g) => (
                <tr key={g.name}>
                  <td style={{ width: 60 }}>
                    <span className={`pill ${g.pass ? "pass" : "fail"}`}>{g.pass ? "pass" : "fail"}</span>
                  </td>
                  <td>{g.name}</td>
                  <td className="muted">{g.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <h3>Lighthouse on this page</h3>
      {isPublic ? (
        <a className="btn primary" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }} href={psi} target="_blank" rel="noreferrer">
          Run PageSpeed Insights (mobile)
        </a>
      ) : (
        <p className="muted" style={{ margin: 0 }}>
          PageSpeed Insights needs a public https URL. On a Vercel preview this becomes a one-click button.
        </p>
      )}
    </>
  );
}
