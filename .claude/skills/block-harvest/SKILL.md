---
name: block-harvest
description: Grow the Block Library from award-winning sites. Collect references by category (Awwwards, Godly, taste-skill moments and section recipes), list the sections and scroll/hover effects we don't have yet, rebuild the best ones as tokens-only blocks, and add them to the catalogue. Use between client projects, or when asked for "new sections", "new animations" or "more blocks".
---

# Block harvest (award sites → new library blocks)

The library is the factory's memory: every good section we rebuild once is free on every later site.
It serves inner pages and structure. On a client's main pages a harvested block is a reference to learn from, not a section to drop in (see `build-site` step 3).
Run this between projects, one **category** per run (e.g. "scroll moments", "heroes", "pricing", "galleries", "footers",
"hospitality", "SaaS", "portfolio").

## Inputs
- The category (ask if not given) and how many blocks to build (default 6–10).
- `docs/blocks.md` (what we already have) and `/blocks`, `/blocks/motion` (how they look).

## Steps

1. **Collect 15–30 references** for the category:
   - Awwwards collections and elements (`awwwards.com/awwwards/collections/<name>/`, `awwwards.com/inspiration/<element>`),
     Sites of the Day in the category, Godly, Lapa Ninja, SiteInspire. Read them with WebFetch (cloud sessions: headless
     screenshots of live award sites usually fail; one try, then work from the element pages and write-ups).
   - **taste-skill's catalogue** (run `npm run skills` first): `.claude/skills/design-taste-frontend/references/moments.md`
     (13 award "moments" with exact look, reduced-motion and phone behaviour, demos in `assets/moments/<id>/demo.html`)
     and `references/sections-library.md` (45 section recipes: pricing, tabs-tour, timeline-rail, logo-row, close-word...).
   - Screenshots the human drops in `brief/refs/` (read them directly).
2. **Gap table**: one row per pattern: name, where seen (links), what it does in one line, do we have it (block name or "no"),
   kind (scroll / hover / reveal / layout), cost (CSS only / Motion / WebGL), which clients it suits. Write it to
   `docs/harvest/<date>-<category>.md`.
3. **Pick** the patterns we don't have that are: useful on real client sites (not one-off art pieces), buildable without WebGL,
   and accessible. Prefer patterns that 3+ references use. Skip anything that hides content until JS runs.
4. **Look up Modern Web Guidance** for each (`npx modern-web-guidance@latest search "<pattern>"`): native first
   (position: sticky, scroll-snap, `<details>`, `<dialog>`, clip-path, CSS transitions). CSS scroll-driven animations
   (`animation-timeline`) are not Baseline Widely available yet: use them only as progressive enhancement, otherwise Motion `useScroll`.
5. **Build each block** in `src/blocks/<Name>.tsx`:
   - content as props, tokens only (no hex), works in every theme;
   - all text in the DOM from the first paint (no content behind JS); decorative layers `aria-hidden`;
   - reduced motion: a calm still version; phones: a simpler layout (stacked or native swipe), no pinning;
   - if reduced motion changes the markup, use `useReduced()` from `src/lib/useReduced.ts` (hydration-safe), not Motion's hook;
   - no array-index keys (React Doctor), 24px tap targets, focus visible, scroll regions focusable and `relative`
     (an `sr-only` child, e.g. a table caption, otherwise escapes the scroller and makes the page scroll sideways).
   Export from `src/blocks/index.ts`, add a demo to `/blocks/sections` (section layouts), `/blocks/motion` (scroll and hover moments) or `/blocks`,
   and a row to `docs/blocks.md` with "use for" and the one-or-two-moments-per-page rule where it applies.
6. **Check**: `npx tsc --noEmit && npx eslint src`, then axe on the catalogue page with and without reduced motion
   (the catalogue is noindex, so `npm run gates` doesn't test it), no horizontal overflow at 360 and 1440, no hydration errors in
   the console, and look at scroll-step screenshots (every 700px) of each block mid-animation and at rest. Then `npm run gates`.
7. **PR** with the gap table link (batch 2 example: `docs/harvest/2026-12-13-sections.md`), before/after block count, and a contact sheet of the new blocks.

## Rules
- Rebuild the *idea*, never copy another site's code, copy, images or brand look.
- A page uses one or two moments (scroll/hover effects), never three, in different sections.
- No WebGL or shaders in the library unless the team lead asks (performance and Lighthouse).
- Every new block must look right with sample placeholders *and* with real photos: test one real stand-in if unsure.
