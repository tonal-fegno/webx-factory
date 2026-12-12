// Gate: responsive. Every page at 360/768/1024/1440: no horizontal overflow, no console or page errors
// (CSP violations show up here too). Saves full-page screenshots to qa/report/shots/.
import { chromium } from "playwright-core";
import { BASE, REPORT, chromePath, ensureDir } from "../lib.mjs";

export const name = "Responsive";

const MISSING = "/this-page-does-not-exist/";

export async function run({ pages }) {
  const shots = ensureDir(`${REPORT}/shots`);
  const widths = (process.env.WIDTHS ?? "360,768,1024,1440").split(",").map(Number);
  const browser = await chromium.launch({ executablePath: chromePath() });
  const issues = [];
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errs = new Set();
    page.on("pageerror", (e) => errs.add(e.message));
    let current = "";
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      if (/Failed to load resource/.test(m.text())) return; // reported with its URL by the response handler
      errs.add(`${current}: ${m.text()}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !(current === MISSING && res.url().endsWith(MISSING))) errs.add(`${current}: ${res.status()} ${res.url()}`);
    });
    for (const p of [...pages, MISSING]) {
      current = p;
      await page.goto(BASE + p, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) issues.push(`${w}px ${p}: horizontal overflow of ${overflow}px`);
      const small = await page.evaluate(() =>
        // WCAG 2.5.8 target size (24px). Inline links inside text are exempt, as are hidden/skip links.
        [...document.querySelectorAll("a[href], button, select, input:not([type=hidden])")].filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24) && cs.display !== "inline" && cs.position !== "absolute" && cs.visibility !== "hidden";
        }).map((el) => el.textContent?.trim().slice(0, 24) || el.getAttribute("aria-label") || el.tagName),
      );
      if (w === 360 && small.length) issues.push(`${w}px ${p}: tap target(s) under 24px: ${small.join(", ")}`);
      if (!process.env.NOSHOT) await page.screenshot({ path: `${shots}/${w}${p === "/" ? "_home" : p.replace(/\//g, "_")}.png`, fullPage: true });
    }
    for (const e of errs) issues.push(`${w}px console: ${e}`);
    await ctx.close();
  }
  await browser.close();
  return { pass: issues.length === 0, summary: issues.length ? `${issues.length} issue(s)` : `${pages.length + 1} pages × ${widths.length} widths clean`, details: issues };
}
