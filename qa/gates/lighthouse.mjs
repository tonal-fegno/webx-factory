// Gate: Lighthouse (mobile, default throttling) on every public page.
// Budgets: performance ≥ 90, accessibility ≥ 95, best practices ≥ 95, SEO ≥ 95. Override with LH_MIN="90,95,95,95".
import fs from "node:fs";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { BASE, REPORT, chromePath, ensureDir } from "../lib.mjs";

export const name = "Lighthouse";

const CATS = ["performance", "accessibility", "best-practices", "seo"];

export async function run({ pages }) {
  const min = (process.env.LH_MIN ?? "90,95,95,95").split(",").map(Number);
  const dir = ensureDir(`${REPORT}/lighthouse`);
  const chrome = await chromeLauncher.launch({ chromePath: chromePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
  const rows = [];
  const all = [];
  const issues = [];
  try {
    for (const p of pages) {
      // Lighthouse occasionally fails to record a trace (NO_NAVSTART, NO_FCP); retry those runs.
      let r;
      for (let attempt = 0; attempt < 3; attempt++) {
        r = await lighthouse(BASE + p, { port: chrome.port, output: "html", logLevel: "error", onlyCategories: CATS });
        if (!r.lhr.runtimeError) break;
      }
      if (r.lhr.runtimeError) issues.push(`${p}: Lighthouse error ${r.lhr.runtimeError.code}`);
      const scores = CATS.map((c) => Math.round((r.lhr.categories[c]?.score ?? 0) * 100));
      all.push(scores);
      rows.push(`${p}  ${scores.join(" / ")}`);
      scores.forEach((s, i) => s < min[i] && issues.push(`${p}: ${CATS[i]} ${s} < ${min[i]}`));
      fs.writeFileSync(`${dir}/${p === "/" ? "home" : p.replace(/\//g, "_").replace(/^_|_$/g, "")}.html`, r.report);
    }
  } finally {
    await chrome.kill();
  }
  const worst = CATS.map((_, i) => Math.min(...all.map((l) => l[i])));
  return { pass: issues.length === 0, summary: `lowest P/A/BP/SEO ${worst.join(" / ")}`, details: [...issues, ...rows.map((r) => `scores ${r}`)] };
}
