# WebX preview toolbar

A Vercel-toolbar-style devtools bar for **preview builds** of WebX sites. Testers and clients mark a problem on the
page and it becomes a Zoho Sprints bug with everything a developer (or Claude, via `/fix-feedback`) needs to fix it.

```tsx
// src/app/layout.tsx, first child of <body>
import { WebxToolbar } from "@webx/toolbar";
<WebxToolbar />
```

| Panel | What it shows | One click |
| --- | --- | --- |
| Feedback | Pick an element, write what's wrong. Sends screenshot (element outlined), URL, viewport, browser, selector, section, console errors, web vitals. | Zoho Sprints bug |
| Console | JS errors, warnings, unhandled rejections, failed fetches, broken images/scripts, CSP blocks. Caught from the first byte (inline capture script). | Report bug |
| Speed | Live LCP, CLS, INP, FCP, TTFB (Google `web-vitals`, with the element behind each), page weight by type, heaviest files, slow and failed requests, third-party origins. | Report bug |
| Images | Every image on the page (incl. CSS backgrounds): format, file size, file vs shown size at this DPR, thumbnail. Flags PNG/JPG/GIF (use AVIF/WebP), files over 200 KB, images 1.6× bigger than shown, missing width/height, lazy loading above the fold. Total weight by format. | Report bug |
| SEO | Google snippet preview, title + description length, canonical (single, absolute, this path), robots/noindex, lang, viewport, exactly one H1, heading outline with skipped levels, Open Graph + OG image reachable, Twitter card, JSON-LD types, alt text, links, word count, robots.txt, sitemap lists this page, favicon. | Report bug |
| A11y | `axe-core` on every page (WCAG 2.2 AA + best practice) with Show-on-page, plus WebX house rules (one h1, labelled sections, forms with method/action). | Report bug |
| Security | Response headers (CSP, HSTS, nosniff, framing, Referrer/Permissions-Policy, COOP), HTTPS + mixed content, exposed keys in shipped JS, JS-readable cookies, CSP violations. | Report bug |
| Gates | Last `npm run gates` run (Lighthouse and the other gates). PageSpeed Insights button on public https previews. | |

The bar is a small pill (W + Feedback) in a corner. **W** opens the tools panel (Console, Speed, Images, SEO, A11y, Security, Gates) and shows one health dot (green / amber / red) for the page. Drag the W to move the bar to any corner (remembered per browser). `Alt+Shift+W` hides/shows it. Failed API calls (fetch and XHR) show in **Console** with **Details** (request + response status, headers, body) and **Copy cURL**; **Report bug** puts both into the bug. Authorization, cookies, API keys and token/password fields are replaced with `[redacted]` when the call is captured, so they never reach the panel or Zoho. Esc cancels element picking.

## When it is on

`next.config.ts` aliases `@webx/toolbar` to `toolbar/index.tsx` only when the toolbar is on, otherwise to `toolbar/off.tsx`
(renders nothing, imports nothing). So production builds contain **none** of its code; the `toolbar` quality gate fails
if any trace of it reaches `out/`.

| Build | Toolbar |
| --- | --- |
| `npm run dev` | on |
| `npm run preview` (build + local server with the relay) | on |
| Vercel preview deployment (`VERCEL_ENV=preview`) | on (set `WEBX_HUB_URL` to use a hosted hub, otherwise bugs download as .json) |
| Any other host (AWS, Oracle…) | `WEBX_TOOLBAR=1 WEBX_HUB_URL=https://<hub> npm run build`, deploy `out/` |
| `npm run build`, `npm run gates`, Vercel production | **off** |
| Force either way | `WEBX_TOOLBAR=1` / `WEBX_TOOLBAR=0` |

## Who sees what

| Who | How | Sees |
| --- | --- | --- |
| Team | GitHub login through the [WebX Hub](../hub/README.md) (automatic on your own machine with `npm run preview`) | All panels. Write access to the repo adds **Fix with AI**. "Client link" copies the link for the client. |
| Client | Preview link with `?webx=<key>` | Comment only: name, note, point at the element, screenshot goes along. |
| Anyone else | Plain preview URL | Nothing (or a small "Team login" button when login is set up). |

On your own machine, "Client view" (footer of the tools panel) shows the client experience; "Team view" switches back.

## Fix with AI

Recent bugs in the Feedback panel have **Fix with AI** (team with write access) and **Copy for Claude** (fix it
locally). Fix with AI: hub → `repository_dispatch` → `.github/workflows/webx-fix.yml` → Claude Code runs
`/fix-feedback` in GitHub Actions → `npm run gates` → PR (draft if gates fail). The toolbar follows it:
queued → AI is fixing → PR ready. Review and merge on GitHub as usual.

## Feedback relay and Zoho Sprints

`npm run preview` serves `out/` with the production headers and the WebX Hub on the same origin (`/__webx/*`), so
the site's CSP needs no change. For shared previews, run the hub on a server: see [hub/README.md](../hub/README.md). Every bug is saved to `qa/feedback/WX-<n>.json` + `.jpg` (git-ignored). If Zoho credentials are in
`.env.local`, the relay also creates a **Bug** in the project backlog and attaches the screenshot:

```bash
ZOHO_CLIENT_ID=...            # api-console.zoho.com → Self Client
ZOHO_CLIENT_SECRET=...
ZOHO_REFRESH_TOKEN=...        # scope ZohoSprints.items.ALL,ZohoSprints.projects.READ
ZOHO_TEAM_ID=...              # Zoho Sprints workspace (team) id
ZOHO_PROJECT_ID=...           # the client's Sprints project
npm run zoho:check            # verifies and prints the backlog, Bug type, priority ids and project members
```

The team sees **Assign to** (the Zoho project's members) in the bug form; the bug is created assigned to that person.
Clients never see the member list.

When a Fix with AI PR (or any PR with the `<!-- webx-zoho {...} -->` line) is merged, `.github/workflows/webx-zoho-merged.yml`
moves the Zoho item to **QA Ready** (repo variable `ZOHO_QA_STATUS` to use another status) and comments with the PR link
and what changed. It uses the same `ZOHO_*` repo secrets as the hub deploy.

Without credentials it runs in local mode (same UI, `WX-<n>` keys), which is enough for a demo.

## The loop

1. Tester on the preview: Feedback → Pick element → note → Send. (Or "Report bug" on any console error, slow vital, axe rule or failing header.)
2. Bug lands in Zoho Sprints (and `qa/feedback/`).
3. `/fix-feedback WX-<n>` in Claude Code: reproduces at the same viewport, finds the block, fixes, runs the matching gate, opens a PR with before/after screenshots.
