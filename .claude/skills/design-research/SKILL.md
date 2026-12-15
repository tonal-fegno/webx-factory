---
name: design-research
description: Research award-level and best-in-class sites in the client's industry before any design work. Fully automatic - finds, filters and links 10-15 world-class design references from Awwwards, Framer, Webflow, Lapa Ninja and Land-book, then writes docs/research.md (patterns, section ideas, library gaps) and a clickable moodboard. Use right after intake, when someone asks for references, inspiration or a moodboard ("ref venum"), and whenever a site looks generic.
---

# Design research (references → ideas → library gaps)

Why: the Block Library makes us fast, but blocks + a new colour theme alone look generic.
Every good WebX site so far started from research. Do this **before** picking colours or blocks.

## Inputs
`brief/brief.md` (from `intake`: site type, audience, tone, pages) or `docs/plan.md`, plus `brief/` (logo, photos, client's favourite sites).
A PRD, feature doc or one-line idea also works: then state your assumptions in one line and continue.

**Fully automatic.** Never ask the human to paste links, open sites or collect anything. If a source is blocked, work around it
(search snippets) and say what you did. Ask at most one question, and only if the category is unclear.

## Step 0: design brief (3–5 lines, show it)
Only what drives visual choices: category and surface (marketing site, portal, dashboard), audience and market, 3–5 tone words,
constraints (brand colours, light/dark, Malayalam/Tamil type support), key sections. Multi-surface projects get a reference set per surface.

## Steps

1. **Collect 10–15 references** (aim for a mix, not 15 of the same kind):
   - **Gallery references from the five sources** in `references/sites.md` (read it first; Awwwards, Framer, Webflow, Lapa Ninja, Land-book):
     run its query patterns (6–10 searches for a small site, 15–25 for a big brief), fetch promising pages, and keep only what passes
     the **world-class filter** below. At least 2 per source when the source delivers quality; return fewer rather than pad, and say so if under 10 pass.
   - 2–4 real, well-run businesses like the client (local leaders, famous brands in the category).
   - 1–2 wildcards from another industry with the same *mood* (a calm bakery can borrow from a tea house or a natural-wine bar).
   - Any sites the client named in the brief (always include these).
   Use WebSearch to find them and WebFetch to read each site and its award page (colours, fonts, "elements" list).
   **Take screenshots** (1440 wide, hero + one scroll) into `brief/refs/<slug>.png` with Playwright, or ask the human to drop them there
   (cloud sessions may need the host allowed in the environment's network settings). Claude reads screenshots directly:
   for each section idea you want to borrow, look at the screenshot and rebuild it as a block in our stack (no separate screenshot-to-code tool needed).
   If no screenshot is possible, read the award page or a write-up and describe the hero in words. (Cloud sessions: Awwwards pages
   fetch fine with WebFetch, but headless screenshots of the live sites usually fail with "upstream request failed". Don't spend more than one try.)
   **Software, app, streaming or SaaS clients**: note how each reference shows the *product* (screens, player, catalogue). If the client has
   no screenshots yet, add "app screenshots" to the blocking questions and design a place for them; don't fake a UI with invented content.
   **World-class filter (strict)**: keep a reference only if it clearly shows craft (confident hierarchy and type pairing, disciplined palette,
   generous consistent spacing, art-directed imagery, polished components, purposeful motion) **and** fits the brief's tone.
   Source-specific signals (awards, likes) are in `references/sites.md`.
   **Links**: deep links only from search results or fetched pages in this session, never invented. Tag each `Verified` or `Browse`.
2. **For each reference write one row**: name, source, link + tag, design notes (layout, type, colour, imagery, motion; three lines max)
   and **Steal this**: one concrete visual move to borrow (a section, a layout move, a motion, a type treatment).
   Never copy layouts, assets or copy wholesale.
3. **Find patterns**: what do 3+ of them do (the category's expectations: e.g. bakeries show bake times, ordering, seasonal pre-orders)?
   What does nobody do (the gap our client can own)?
4. **Section ideas**: list the 4–8 sections this site should have *because of the research*, beyond the obvious hero/about/contact.
   For each, map to the Block Library:
   - **Reuse**: existing block + variant (see `docs/blocks.md`).
   - **Extend**: existing block needs a new variant/prop.
   - **New block**: not in the library. Name it generically (`MenuBoard`, not `KayalMenu`), describe props and behaviour,
     and check Modern Web Guidance for the native approach first (`npx modern-web-guidance@latest search "<pattern>"`).
5. **Seed 2–3 design directions** for the `design-direction` skill: each direction names which references inspired it.
6. Write it all to **`docs/research.md`** using the template below.
7. **Moodboard**: write **`docs/moodboard.html`**, one self-contained page (inline CSS, no remote images or scripts) with every reference
   as a clickable text card, grouped (Overall look · Hero · Key sections · Type and colour · Dashboard/portal if any), each card showing
   name, source badge, `Verified`/`Browse` tag, design notes and "Steal this". Links open in a new tab. If an Artifact/publish tool
   is available, also publish it and share the link; otherwise attach or point to the file.
8. ✋ Share with the human: the design brief, the references as a short linked list grouped like the moodboard, the 2–3 direction seeds,
   the moodboard link, and one status line (which sources delivered, which were blocked and handled via snippets).

## Template (`docs/research.md`)

```md
# Design research: <Client>
Date, time spent, who reviewed.

## References
| # | Site + link | Source | Tag (Verified / Browse) | Type (gallery / category leader / wildcard / client pick) | Design notes | Steal this |

## Patterns
- Category expectations (3+ references do it): ...
- Gaps nobody fills: ...

## Section ideas
| Section | Inspired by | Library | Block / variant or new block spec |

## Direction seeds
1. <Name>: idea, references, mood words.

## New blocks to add to the library
- <BlockName>: props, behaviour, native HTML/CSS approach (MWG guide id), fallback.
```

## Rules
- Research is about **ideas**, not copying. Each borrowed idea must be re-expressed through the client's own world (their signature move).
- New blocks are built generically and go back into the factory (`src/blocks`, `/blocks` page, `docs/blocks.md`), so the next client gets them.
- Design references only: no UX research, flow libraries or competitor teardowns unless asked. A mobile app still uses the five sources for look and feel (landing, brand, dashboard): say so in one line.
- Reply in the human's language (Malayalam/Tanglish fine), design terms in English.
- Timebox: ~30–45 min for a small site. Log it in the time log.
