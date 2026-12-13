// Gate: React Doctor (https://www.npmjs.com/package/react-doctor). Static analysis for React/Next.js
// anti-patterns, performance and correctness. Fails on any error, and on warnings inside src/.
import { spawnSync } from "node:child_process";

export const name = "React Doctor";

export async function run() {
  const r = spawnSync("npx", ["-y", "react-doctor@latest", ".", "--yes", "--json", "--no-supply-chain"], {
    encoding: "utf8", env: { ...process.env, CI: "1", NO_COLOR: "1" }, timeout: 600_000, maxBuffer: 64 * 1024 * 1024,
  });
  let d;
  try { d = JSON.parse(r.stdout); } catch { return { pass: false, summary: "could not run react-doctor", details: [(r.stderr || r.stdout).slice(-2000)] }; }
  // vendored third-party skills (e.g. taste-skill under .claude/) are not our code
  const diags = (d.diagnostics ?? []).filter((x) => !x.filePath.startsWith(".claude/"));
  const blocking = diags.filter((x) => x.severity === "error" || x.filePath.startsWith("src/"));
  const fmt = (x) => `${x.severity}: ${x.filePath}${x.line ? `:${x.line}` : ""} ${x.rule}: ${x.title}`;
  return {
    pass: blocking.length === 0,
    summary: `${diags.filter((x) => x.severity === "error").length} error(s), ${diags.filter((x) => x.severity !== "error").length} warning(s)${blocking.length ? `, ${blocking.length} blocking` : ""}`,
    details: [...blocking, ...diags.filter((x) => !blocking.includes(x))].map(fmt),
  };
}
