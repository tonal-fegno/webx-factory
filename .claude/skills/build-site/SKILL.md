---
name: build-site
description: Build the client site pages from the Block Library using docs/plan.md, docs/design.md and src/content/site.ts. Processes images, sets SEO metadata and OG image. Use after the design direction is approved.
---

# Build the site

## Before you start
Read `docs/plan.md`, `docs/design.md`, `docs/blocks.md` and `CLAUDE.md`. Open `/blocks` in `npm run dev` to see every block in the current theme.

## Steps

1. **Images**
   - Copy chosen originals from `brief/` to `assets/images/` with meaningful kebab-case names (`founder-portrait.jpg`, `class-kids.jpg`).
   - For studio shots on a plain background that will be cut-outs, remove the background (rembg if available, or a manual mask with sharp) and save as transparent PNG `*-cut.png`. Check the edge quality at 100%; if it is poor, use a framed photo instead (the pilot's kick photo failed matting and was swapped).
   - Delete the sample placeholders you no longer use from `assets/images/` and `public/img/`, then `npm run images`.
   - Logo: SVG to `public/img/logo.svg` if available, else a square PNG, and set `SITE.logo`. Replace `src/app/icon.svg`.
2. **Content**: make sure `src/content/site.ts` matches the plan. Copy lives there only.
3. **Pages**: one folder per page in `src/app/`. Compose blocks as listed in the plan; follow the variants in `docs/design.md`. Each page:
   - exports `metadata = pageMeta("/path/", "Title", "Description 70–160 chars")`,
   - has exactly one `<h1>` (from `Hero` or `PageHero`),
   - wraps sections in `<Section labelledBy=...>` with a matching heading `id`.
   Update `NAV` (the sitemap is built from it) and delete sample pages that are not in the plan.
4. **Interactive or animated UI?** Search Modern Web Guidance first (`npx modern-web-guidance@latest search "<what you are building>"`, then `retrieve <id>`) and follow it: native `<dialog>`/popover, CSS scroll-driven animations, `field-sizing`, `:user-invalid`, view transitions before custom JS. Stay within Baseline Widely available or add a fallback.
5. **New block needed?** Build it in `src/blocks/` with props for content, tokens only, a `variant` prop if there are two layouts, reduced-motion support, and add it to `/blocks` and `docs/blocks.md` so the next project gets it.
6. **Signature move**: implement it once as a block option or utility, not page by page.
7. **SEO**: `SITE.url` = real domain (or set `NEXT_PUBLIC_SITE_URL`), `schemaType` correct, `Faq schema` on one page if there is an FAQ. Run `npm run og` (or drop a designed 1200×630 `public/og.jpg`).
8. **Forms**: `ContactForm` topics from the plan. If the client uses a different form provider, update `ContactForm` and the CSP `connect-src` / `form-action` in `vercel.json`.
9. Run `npm run lint && npm run typecheck`, then `npm run gates:quick`. Fix, then hand over to QA.

## Rules
- Do not edit `src/content/images.ts` by hand.
- Do not add dependencies without a reason in the PR description. Never add a UI kit or icon font for one icon; inline the SVG.
- Keep the hero text out of `<Reveal>` (LCP). Use `animate-rise`.
