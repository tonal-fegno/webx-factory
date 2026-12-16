---
name: ship-site
description: Run the full WebX pipeline for a new client website, from brief to launch, with human checkpoints. Use when starting a client site from this template or when asked to "build the site from the brief".
---

# Ship a client site (WebX pipeline)

Run these skills in order. Keep a running time log in `docs/plan.md` (last section) with start/end time of each step: the team reports delivery time per project.

0. **Intake**: if there is no written brief (or only a line or two), run the `intake` skill: rounds of 3–4 questions that fit the
   site type, ending in `brief/brief.md`. ✋ It stops for "Start the build?". Skip it only when `brief/` already holds a full brief.
   On "Start", immediately run the reference collection of `design-research` (steps 0–2 and the moodboard) from `brief/brief.md`,
   so the human gets `docs/moodboard.html` while `brief-to-plan` runs; step 2 below then finishes the research (patterns, section ideas, blocks).
1. **Brief → plan**: run the `brief-to-plan` skill.
   ✋ Stop. Show the human the sitemap, the facts table and the questions for the client. Wait for "go" (they may answer some questions first).
2. **Design research**: delegate to the `designer` agent, which runs the `design-research` skill (`docs/research.md`: references, section ideas, new blocks needed).
   **Design direction**: the `designer` agent then runs the `design-direction` skill, seeded by the research.
   ✋ Stop. Show the research summary, the 2–3 directions and the recommended one with the screenshots of each direction's own hero mockup (`docs/directions/*.html`, see `design-direction` step 4). Never show the template hero with a theme swapped in: it only shows colour. Wait for the pick.
3. **Build**: delegate to the `builder` agent (`build-site` skill). Build any new blocks from `docs/research.md` first (generic, added to `/blocks` and `docs/blocks.md`), then all pages in one pass. The home hero and the top of the home page must match the picked mockup; a stock block variant is used only where it matches it exactly.
4. **Gates**: delegate to the `qa-reviewer` agent (`quality-gates` skill). If it reports failures, send the list back to `builder`, then re-run only the failed gates. Repeat until green (max 3 rounds, then report what is left).
5. **Preview**: run the `deploy` skill (steps 0–2): it connects the repo to Vercel, pushes the branch, opens the PR with the gates table and gets the review link.
   ✋ Stop. Share the review link and the skill's three set-up steps; feedback comes back through the toolbar (`/fix-feedback`) or PR comments.
6. **Launch**: once the client approves, run `launch-checklist` and the `deploy` skill's step 3 (Live).

Rules:
- Never skip a ✋ checkpoint, even if the brief looks complete.
- Never skip design research. Library blocks plus a new colour theme alone look generic (learned on the Kayal demo, 13 Dec, and again on the Navya bakery demo, Dec: three "directions" that were one hero in three colours).
- Main pages (home, plus the 1–2 pages that sell: menu, services, about) are designed per site from the research references. Library blocks there only for chrome (header, footer, nav), forms, FAQ and map; every other section is built fresh in `src/sections/<page>/`. Inner and utility pages (contact, legal, 404, blog list) may use library blocks freely.
- Do not start the build without the intake's must-have specifics (see `intake`, round 5b). Generic copy is the biggest AI tell.
- Never invent facts to fill gaps. Missing info stays `null` and is listed for the client.
- If a step is blocked on the client (photos, address), finish everything else and list exactly what is missing.
