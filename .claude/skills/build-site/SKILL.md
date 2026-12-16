---
name: build-site
description: Build the client site pages from the Block Library using docs/plan.md, docs/design.md and src/content/site.ts. Processes images, sets SEO metadata and OG image. Use after the design direction is approved.
---

# Build the site

## Before you start
Read `docs/plan.md`, `docs/design.md`, `docs/blocks.md`, `CLAUDE.md` and the picked hero mockup in `docs/directions/` (named in `docs/design.md`). The home hero must match that mockup in layout, type and composition. Open `/blocks` in `npm run dev` to see every block in the current theme.

## Steps

1. **Images**
   - Copy chosen originals from `brief/` to `assets/images/` with meaningful kebab-case names (`founder-portrait.jpg`, `class-kids.jpg`).
   - For studio shots on a plain background that will be cut-outs, remove the background (rembg if available, or a manual mask with sharp) and save as transparent PNG `*-cut.png`. Check the edge quality at 100%; if it is poor, use a framed photo instead (the pilot's kick photo failed matting and was swapped).
   - **No client photos yet? Use licensed stand-ins** (start this in the background during design research: Commons is slow):
     1. Search the Wikimedia Commons API with a curl that sends our own User-Agent (`WebXFactory/0.1 (static site build)`), CC BY / BY-SA / CC0 / PD only,
        and write the hits to `.taste-skill/found.json` in taste-skill's format (its own `photos.mjs search` gets HTTP 429 from shared cloud IPs).
     2. Download with `node .claude/skills/design-taste-frontend/scripts/photos.mjs fetch <id> --out /tmp/photos`
        (env `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=$HOME/.ccr/ca-bundle.crt` in cloud sessions). One id at a time, `sleep 30`
        between ids, retry ids that "gave up". Add `--hero` for any full-bleed photo: without it you get 1280 px, too small for a hero.
     3. Its WebP files can't be read by sharp: `ffmpeg -i photo-<id>.webp -q:v 2 assets/images/<name>.jpg`.
     4. Look at every photo before using it. Reject: readable brand names, posters or adverts, faces of identifiable people, children,
        prices or signage that states facts about another business. (Thira: a cinema-hall photo with a film poster was rejected.)
     5. Copy `by`, `licence`, `page` from `credits.json` into `PHOTO_CREDITS` in `site.ts` (footer credit line), and list each stand-in in `docs/plan.md` for replacement.
   - Delete the sample placeholders you no longer use from `assets/images/` and `public/img/`, then `npm run images`.
   - Logo: SVG to `public/img/logo.svg` if available, else a square PNG, and set `SITE.logo`. Replace `src/app/icon.svg`.
2. **Content**: make sure `src/content/site.ts` matches the plan. Copy lives there only.
3. **Pages**: one folder per page in `src/app/`.
   - **Main pages** (home and the 1–2 selling pages named in `docs/design.md`): build each section fresh in `src/sections/<page>/` from the picked mockup
     and the research reference it names. Library blocks only for header, footer, nav, forms, FAQ and map. Do not restyle a library hero or card grid into place.
   - **Inner and utility pages**: compose library blocks as listed in the plan; follow the variants in `docs/design.md`.
   Each page:
   - exports `metadata = pageMeta("/path/", "Title", "Description 70–160 chars")`,
   - has exactly one `<h1>` (from `Hero` or `PageHero`),
   - wraps sections in `<Section labelledBy=...>` with a matching heading `id`.
   Update `NAV` (the sitemap is built from it) and delete sample pages that are not in the plan.
4. **Interactive or animated UI?** Search Modern Web Guidance first (`npx modern-web-guidance@latest search "<what you are building>"`, then `retrieve <id>`) and follow it: native `<dialog>`/popover, CSS scroll-driven animations, `field-sizing`, `:user-invalid`, view transitions before custom JS. Stay within Baseline Widely available or add a fallback.
5. **New library block needed?** Only for structure several sites will share (a new form, a new footer). Sections made for one client's main pages stay in `src/sections/` and are not added to the library. Build it in `src/blocks/` with props for content, tokens only, a `variant` prop if there are two layouts, reduced-motion support, and add it to `/blocks` and `docs/blocks.md` so the next project gets it.
6. **Signature move**: implement it once as a block option or utility, not page by page.
7. **SEO**: `SITE.url` = real domain (or set `NEXT_PUBLIC_SITE_URL`), `schemaType` correct, `Faq schema` on one page if there is an FAQ. Run `npm run og` (or drop a designed 1200×630 `public/og.jpg`).
8. **Forms**: `ContactForm` topics from the plan. Launch or waitlist pages use `WaitlistForm` (one email field; give each instance its own `id`). If the client uses a different form provider, update `ContactForm` and the CSP `connect-src` / `form-action` in `vercel.json`.
9. Run `npm run lint && npm run typecheck`, then `npm run gates:quick`. Fix, then hand over to QA.

## Rules
- Do not edit `src/content/images.ts` by hand.
- Do not add dependencies without a reason in the PR description. Never add a UI kit or icon font for one icon; inline the SVG.
- Keep the hero text out of `<Reveal>` (LCP). Use `animate-rise`.
- Avoid the patterns in `.claude/skills/design-direction/references/ai-tells.md`, also in new sections the mockup did not cover.
- Per-site sections use tokens and the `src/ui/` primitives (Button, Pic, Section) but their own layout. Same accessibility and performance rules as blocks.
- Write copy from the brief's **Specifics**: names, prices, the story. Never repeat the same product list in several sections.
