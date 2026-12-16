# WebX Factory

**Fegno WebX website factory**: brief in, fast, accessible, good-looking static site out in about two days.
Built from the Dom's Academy pilot (first real client site, all gates green in ~20 min of build time).

**Build • Innovate • Grow**

## What's inside

| Part | Where | What it does |
| --- | --- | --- |
| Starter site | `src/`, `next.config.ts` | Next.js static export + Tailwind v4 + Motion. Renders a complete sample site out of the box. |
| Block Library | `src/blocks/`, [`docs/blocks.md`](docs/blocks.md) | 19 themeable sections with variants (heroes, cards, steps, team, gallery, FAQ, forms...). Live catalogue at `/blocks`. |
| Themes | `src/themes/` | Design tokens. One import line restyles every block. `ink` (dark) and `paper` (light) presets. |
| Content | `src/content/site.ts` | All copy and facts in one file. Missing facts stay `null`; blocks show soft fallbacks. |
| Image tools | `scripts/` | `images` (AVIF/WebP at 3 sizes + manifest), `cutout` (remove plain backgrounds for hero cut-outs), `og` (share image). |
| Quality gates | `qa/` | Contrast, preview toolbar not in production, SEO, security headers, modern-web legacy scan, responsive (360–1440), axe a11y, Lighthouse, React Doctor. One command, one report. |
| Preview toolbar | `@fegno/webx-toolbar` (`vendor/`) | `<WebxToolbar />` on dev and preview builds only: mark an issue → Zoho Sprints bug with screenshot and context; live console, web vitals, image weight/format, SEO, axe and security checks. Made in the `webx-toolbar` repo; toolbar fixes arrive from the WebX Hub without an update here. |
| CI | `.github/workflows/gates.yml` | Runs every gate on every PR; report in the job summary, screenshots as an artifact. |
| Claude Code skills | `.claude/skills/` | `ship-site`, `intake`, `brief-to-plan`, `design-research`, `design-direction`, `build-site`, `quality-gates`, `deploy`, `launch-checklist`. |
| Claude Code agents | `.claude/agents/` | `designer`, `builder`, `qa-reviewer`, each with one job and limited tools. |
| Modern Web Guidance | `.claude/settings.json` | Chrome team's plugin, enabled for every repo from this template: Claude looks up current native HTML/CSS patterns before writing UI. |
| Team rules | `CLAUDE.md` | Stack, folder rules, design principles, hard rules. Claude reads it on every task. |

## Starting the next client project

1. **New repo from this template.** On GitHub: *Use this template → Create a new repository* (private), name it `<client>-website`.
   (One-time: in this repo's *Settings → General*, tick **Template repository**.)
2. **Install the design skills** once per clone: `npm run skills` (taste-skill + Vercel web-design-guidelines, pinned in `skills-lock.json`).
3. **Open it in Claude Code** (web, desktop or CLI) and add the client's files to `brief/` (photos, logo, notes, documents).
4. **Run `/ship-site`.** Claude works through the pipeline and stops at each checkpoint:
   0. `/intake` (when there is no written brief) → questions that fit the site type in rounds of 3–4, ending in `brief/brief.md`. You approve before anything is built.
   1. `/brief-to-plan` → `docs/plan.md`: sitemap, facts, copy, **questions for the client**. You review, send the questions.
   2. `/design-research` → 8–12 reference sites (award sites + category leaders), section ideas, new blocks needed.
   3. `/design-direction` → 2–3 directions seeded by the research; you pick one → theme tokens, fonts, signature motif.
   4. `/build-site` → pages from the Block Library, real images, SEO, form.
   5. `/quality-gates` → all 9 gates green, screenshots reviewed.
   6. `/deploy` → Vercel project, PR and one **review link** for the team and the client.
5. **Connect the toolbar**, once per site. `/deploy` lists these three steps too:
   1. Add the new repo to the hub's GitHub App: https://github.com/apps/webxhub/installations/new
   2. On the review link, click **Connect project**, sign in with GitHub and choose the repo and the Zoho project. The site's name on the hub is the repo's name.
   3. For **Fix with AI**: save the result of `npx @anthropic-ai/claude-code setup-token` as the repo secret `CLAUDE_CODE_OAUTH_TOKEN`.

   **W → Client link** then gives the link for the client.
6. **Client feedback** comes in through the toolbar on the review link (Zoho Sprints bug with screenshot + context) or PR comments. **Fix with AI** or `/fix-feedback` opens a PR; merge it into `main` and the same link shows the fix.
7. **Launch** with `/launch-checklist`: domain, env vars, form test, Search Console, handover.

You can also run any step on its own (e.g. `/quality-gates` on an existing site).

## Where to see the skills and agents

- In this repo: `.claude/skills/<name>/SKILL.md` and `.claude/agents/<name>.md`. They are plain Markdown; edit them like code, through PRs.
- In Claude Code: type `/` to list the skills (`/ship-site`, `/brief-to-plan`, ...) and `/agents` to list the agents.
- Every repo created from this template carries the same `.claude/` folder, so the whole team gets the same workflow. Improve a skill here and new projects get the improvement.

## Commands

```bash
npm install
npm run dev              # http://localhost:3000   (block catalogue: /blocks)
npm run images           # assets/images/* -> public/img (AVIF+WebP) + src/content/images.ts
npm run cutout -- brief/photo.jpg hero    # transparent PNG for the spotlight hero
npm run og               # public/og.jpg
npm run contrast         # theme tokens vs WCAG AA
npm run gates            # build + all gates -> qa/report/report.md
npm run gates:quick      # skip Lighthouse, React Doctor, legacy scan
npm start                # serve out/ with production headers on :4173
npm run preview          # the same with the preview toolbar on
```

Gates need Chrome. Locally it is found automatically (or set `CHROME_PATH`).

## Deploy

Run `/deploy` in Claude Code. It creates the Vercel project, connects the GitHub repo, and gives you one review link with the toolbar on it, built from `main`. The link is public, and so is the toolbar's login button.
Once you say so, it puts the site live in a second Vercel project, built from the branch `live`, without the toolbar.
You need a Vercel account (`npx vercel@latest login` once per computer) with its GitHub App installed on the repo. Vercel's free plan is for non-commercial sites only.
By hand: import the repo on Vercel (no build settings). Either way, set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_WEB3FORMS_KEY`.
Security headers and CSP are in `vercel.json`, and the gates check them. A second CSP rule, for `*.vercel.app` only, lets previews and the review site
load the toolbar from the WebX Hub; the live domain never gets it.

**Update the toolbar package** (rarely needed): `npm pack` in the `webx-toolbar` repo, replace the file in `vendor/`, and `npm install ./vendor/<file>.tgz`.

## Roadmap

- **Feedback loop**: preview toolbar to mark a UI issue with a screenshot → Zoho Sprints bug → Claude agent fixes → PR.
- **A2UI page config**: pages described as data, so non-developers can reorder blocks.
- **WebMCP**: make client sites agent-ready (book, enquire) for AI assistants.
- More themes and blocks harvested from each client project.
