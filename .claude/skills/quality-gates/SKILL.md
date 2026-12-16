---
name: quality-gates
description: Run the WebX quality gates (theme contrast, preview toolbar not in production, SEO, security headers, modern-web legacy scan, responsive 360-1440, axe accessibility, Lighthouse, React Doctor), read the report, and drive fixes until everything passes. Use before every PR and before launch.
---

# Quality gates

```bash
npm run gates                       # build + everything (≈2 min)
npm run gates -- --no-build --only seo,a11y   # re-run just what failed
```

The runner builds, serves `out/` with the exact headers from `vercel.json` (brotli on, HSTS off for localhost), and writes `qa/report/report.md`, full-page screenshots in `qa/report/shots/`, and Lighthouse HTML reports in `qa/report/lighthouse/`.

| Gate | Passes when | Typical fixes |
| --- | --- | --- |
| Theme contrast | every token pair ≥ 4.5:1 (captions 3:1) | adjust `accent` / `accent-ink` / `muted` in the theme |
| SEO | title, description, canonical, OG, one h1, lang, valid JSON-LD, alts, robots + sitemap cover all pages, og.jpg exists | `pageMeta()` on the page, add page to `NAV`/`EXTRA` in sitemap, `npm run og` |
| Security headers | CSP (no unsafe-eval, no `*`), HSTS ≥ 1y, XCTO, XFO, Referrer, Permissions, COOP all set and served | edit `vercel.json`; add only the domains you actually use |
| Modern web (legacy scan) | Chrome's `modern-web-guidance legacy-scan src` finds 0 legacy patterns | `npx modern-web-guidance@latest retrieve <guide-id>` and apply the native replacement |
| Responsive | 360/768/1024/1440: no horizontal overflow, no console errors or failed requests, tap targets ≥ 24px | `overflow-x-clip` on decorative wrappers, `min-w-0` in grids, fix 404 assets |
| Accessibility | axe WCAG 2.2 AA + best practice: 0 violations at 360 and 1440 | label inputs, heading order, contrast, decorative text via `data-w` |
| Lighthouse | mobile P ≥ 90, A ≥ 95, BP ≥ 95, SEO ≥ 95 on every page | LCP: hero text not behind JS, `priority` hero image, smaller images; CLS: width/height on images |
| React Doctor | 0 errors, 0 warnings in `src/` | follow the rule's help text |

## How to work
1. Run all gates once. Read `qa/report/report.md`.
2. Look at the 360px and 1440px screenshots of every page yourself; gates do not catch ugly. Check: hero crop on mobile, text over images readable, nothing awkwardly wrapped, consistent spacing.
3. Fix the root cause (in the block if it would affect other sites, in the page if it is local). Re-run only the failed gates.
4. Done = all green + screenshots reviewed. Paste the summary table into the PR description.

Do not lower thresholds or skip a gate to get green. If a threshold is truly wrong for a site, say so in the PR and let the lead decide.

## Design review (after the 8 gates are green)
Automated gates catch broken things, not ugly or awkward ones (the Kayal demo passed every gate with a heading running into the hero circle).
1. Run the `web-design-guidelines` skill (Vercel Web Interface Guidelines, ~130 rules) on `src/app/**` and `src/blocks/**`. Fix every real finding.
2. Look at every screenshot in `qa/report/shots/` at 1440 and 360. Check against `DESIGN.md` and the taste rules: one section per screen, photos lead,
   no text over busy image areas, equal edges, nothing overlapping, hover states present.
3. **Distinctiveness** (pass/fail, goes in the PR table):
   - Compare the home page at 1440 with the picked mockup in `docs/directions/`. Fail if the hero layout differs.
   - Count the tells from `.claude/skills/design-direction/references/ai-tells.md` on each page. Fail at 3 or more on any page.
   - Put the home screenshot next to the template's own home page and the last 2 client sites (`docs/screens/` in their repos, if available). Fail if, with the logo covered, it could pass for one of them.
   - Fail if the same product or service list appears in more than one section, or if no section names a specific item, price, person or place.
   On fail, send the list to `builder` (and `designer` if the direction itself is generic), as with the other gates.
4. List what you changed in the report.
