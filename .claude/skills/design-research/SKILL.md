---
name: design-research
description: Research award-level and best-in-class sites in the client's industry before any design work. Produces docs/research.md (references, patterns to borrow, section ideas, library gaps). Use after brief-to-plan and before design-direction, and whenever a site looks generic.
---

# Design research (references → ideas → library gaps)

Why: the Block Library makes us fast, but blocks + a new colour theme alone look generic.
Every good WebX site so far started from research. Do this **before** picking colours or blocks.

## Inputs
`docs/plan.md` (industry, audience, tone, sitemap), `brief/` (logo, photos, client's favourite sites).

## Steps

1. **Collect 8–12 references** (aim for a mix, not 12 of the same kind):
   - 3–5 award sites in the same or a neighbouring industry: Awwwards (`awwwards.com/inspiration_search/<category>/`, Sites of the Day, Honorable Mentions), CSS Design Awards, FWA, Godly, SiteInspire, One Page Love, Lapa Ninja.
   - 3–4 real, well-run businesses like the client (local leaders, famous brands in the category).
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
2. **For each reference write one row**: name + link, why it's on the list, and **one concrete idea to borrow**
   (a section, a layout move, a motion, a type treatment, a copy pattern). Never copy layouts, assets or copy wholesale.
3. **Find patterns**: what do 3+ of them do (the category's expectations: e.g. bakeries show bake times, ordering, seasonal pre-orders)?
   What does nobody do (the gap our client can own)?
4. **Section ideas**: list the 4–8 sections this site should have *because of the research*, beyond the obvious hero/about/contact.
   For each, map to the Block Library:
   - **Reuse**: existing block + variant (see `docs/blocks.md`).
   - **Extend**: existing block needs a new variant/prop.
   - **New block**: not in the library. Name it generically (`MenuBoard`, not `KayalMenu`), describe props and behaviour,
     and check Modern Web Guidance for the native approach first (`npx modern-web-guidance@latest search "<pattern>"`).
5. **Seed 2–3 design directions** for the `design-direction` skill: each direction names which references inspired it.
6. Write it all to **`docs/research.md`** using the template below. ✋ Share it with the human together with the directions.

## Template (`docs/research.md`)

```md
# Design research: <Client>
Date, time spent, who reviewed.

## References
| # | Site | Type (award / category leader / wildcard / client pick) | Why it's here | Idea to borrow |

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
- Timebox: ~30–45 min for a small site. Log it in the time log.
