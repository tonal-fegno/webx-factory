---
name: design-direction
description: Create the visual direction for a client site (moodboard to design tokens). Produces 2-3 named directions, then writes the chosen one as a theme file, fonts and signature motif. Use after brief-to-plan, or when a site "looks generic".
---

# Design direction (moodboard → tokens)

## Inputs
`docs/research.md` (run `design-research` first if it is missing), `docs/plan.md`, the logo and photos in `brief/`, any reference sites the client likes, the industry.

## Steps

1. **Read the brand**: sample the logo's colours (use `sharp` stats or eyeball the image), note the photo palette and the mood of the business (calm clinic, loud gym, premium restaurant...).
2. **Start from the research**: use the direction seeds and section ideas in `docs/research.md`. Each direction must say which references inspired it and which new blocks it needs.
3. **Propose 2–3 directions**, each with:
   - a name and one-line idea ("Ink and discipline: black, gi white, one red sun"),
   - palette mapped to tokens (`bg surface surface-2 fg muted line accent on-accent accent-ink accent-2`),
   - type: display + body font from Google Fonts (variable where possible), display case/weight/width,
   - radius (0 sharp / 18 soft / 999 pill buttons),
   - **signature move**: one motif from the client's world (shape, texture, glyph, pattern) and where it appears (hero, CTA band, section watermarks),
   - hero variant (`spotlight` / `split` / `center`, or a new hero from the research) and why it suits the photos,
   - the 2–3 research-driven sections that make it feel specific to this client.
4. ✋ Recommend one and stop for the human's pick (show a hero screenshot per direction if time allows: switch the import in `globals.css`, `npm run dev`, screenshot).
5. **Write the chosen theme**:
   - `src/themes/<client>.css` (copy `ink.css` or `paper.css` as the base) and switch the `@import` in `src/app/globals.css`.
   - `src/lib/fonts.ts` (max 2 families, `next/font/google`).
   - `SITE.themeColor` in `site.ts` = the theme's `bg`.
   - `LAYOUT` in `site.ts`: pick the header (`classic` / `centre` / `split`) and footer (`columns` / `name` / `visit` / `statement`) that fit the direction (place businesses: `split` + `visit`; services/SaaS: `classic` + `statement`). Give a `NAV` item a `menu` of picture cards when the client has 3–6 services or products. Preview all of them at `/blocks/chrome`.
   - Run `npm run contrast` and fix until every pair passes. Typical fix: darken `accent` for buttons, lighten `accent-ink` for text on dark (the pilot needed #D11F27 for buttons and #F0464C for small red text).
6. **Write `DESIGN.md`** (repo root) in the DESIGN.md format (Google Stitch / awesome-design-md): YAML front matter with
   `name`, `description` and the tokens (`colors`, `typography`, `radius`), then sections **Overview** (direction name, idea, references),
   **Colors**, **Typography**, **Layout** (grid, spacing, one section per screen), **Components** (buttons, nav, cards, the signature motif),
   **Imagery** (photo style, crops, which photos are client vs stand-in), **Motion**, **Responsive Behavior**, **Do's and Don'ts**, **Known Gaps**.
   Every agent reads `DESIGN.md` before touching UI, so it must be enough to rebuild the look without seeing the site.
   Keep page-level notes (which block variant per page) in `docs/design.md`.

## Rules
- Apply the taste rules in `.claude/skills/design-taste-frontend/` (install with `npm run skills`): read `references/photos.md`, `copy.md` and `sections.md` (the part for this kind of business). Our stack and blocks stay; their rules decide photo count, copy and section rhythm.
- **Photos lead** for places (cafe, bakery, shop, clinic): 8+ real photographs on the home page. No client photos yet = licensed stand-ins (Wikimedia Commons, Unsplash), listed in `docs/plan.md` to replace. Never illustrations in place of photos.
- Tokens only. No hex values in components.
- One accent colour plus neutrals; `accent-2` is for small details only.
- Never use the client's logo colours blindly: they must pass contrast in their role.
