// Gate: Modern Web Guidance legacy scan (Chrome team, https://developer.chrome.com/docs/modern-web-guidance).
// Flags legacy web-platform patterns in src/ and toolbar/ that have a modern HTML/CSS replacement. Fails on any finding.
import { spawnSync } from "node:child_process";

export const name = "Modern web (legacy scan)";

export async function run() {
  const r = spawnSync("npx", ["-y", "modern-web-guidance@latest", "legacy-scan", "src", "toolbar", "--json", "--telemetry=false"], {
    encoding: "utf8", timeout: 300_000, maxBuffer: 32 * 1024 * 1024,
  });
  let d;
  try { d = JSON.parse(r.stdout); } catch { return { pass: false, summary: "could not run modern-web-guidance", details: [(r.stderr || r.stdout).slice(-2000)] }; }
  const details = (d.guides ?? []).flatMap((g) =>
    (g.findings ?? [g]).map((f) => `${g.id ?? g.guideId ?? "guide"}: ${f.file ?? f.path ?? ""}${f.line ? `:${f.line}` : ""} ${f.message ?? f.description ?? ""}`.trim()),
  );
  return {
    pass: d.totalFindings === 0,
    summary: `${d.totalFindings} finding(s) across ${d.activeGuideCount} guides, ${d.scannedFileCount} files`,
    details: d.totalFindings ? [...details, "Fix with: npx modern-web-guidance@latest retrieve <guide-id>"] : [],
  };
}
