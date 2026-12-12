// Gate: accessibility. axe-core with WCAG 2.2 AA + best-practice rules, mobile and desktop.
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import { BASE, chromePath } from "../lib.mjs";

export const name = "Accessibility (axe)";

export async function run({ pages }) {
  const browser = await chromium.launch({ executablePath: chromePath() });
  const issues = [];
  for (const w of [360, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    for (const p of [...pages, "/this-page-does-not-exist/"]) {
      await page.goto(BASE + p, { waitUntil: "networkidle" });
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      for (const v of r.violations) issues.push(`${w}px ${p}: [${v.impact}] ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(" ")}`);
    }
    await ctx.close();
  }
  await browser.close();
  return { pass: issues.length === 0, summary: issues.length ? `${issues.length} violation(s)` : "0 violations", details: issues };
}
