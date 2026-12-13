---
name: ship-site
description: Run the full WebX pipeline for a new client website, from brief to launch, with human checkpoints. Use when starting a client site from this template or when asked to "build the site from the brief".
---

# Ship a client site (WebX pipeline)

Run these skills in order. Keep a running time log in `docs/plan.md` (last section) with start/end time of each step: the team reports delivery time per project.

1. **Brief → plan**: run the `brief-to-plan` skill.
   ✋ Stop. Show the human the sitemap, the facts table and the questions for the client. Wait for "go" (they may answer some questions first).
2. **Design direction**: delegate to the `designer` agent, which runs the `design-direction` skill.
   ✋ Stop. Show the 2–3 directions and the recommended one with `npm run dev` screenshots of the home hero in that theme. Wait for the pick.
3. **Build**: delegate to the `builder` agent (`build-site` skill). Build all pages in one pass.
4. **Gates**: delegate to the `qa-reviewer` agent (`quality-gates` skill). If it reports failures, send the list back to `builder`, then re-run only the failed gates. Repeat until green (max 3 rounds, then report what is left).
5. **Preview**: commit, push the branch, open a PR with the gates table. Vercel builds a preview per PR.
   ✋ Stop. Share the preview URL; client feedback comes back as issues or PR comments.
6. **Launch**: run `launch-checklist` once the client approves.

Rules:
- Never skip a ✋ checkpoint, even if the brief looks complete.
- Never invent facts to fill gaps. Missing info stays `null` and is listed for the client.
- If a step is blocked on the client (photos, address), finish everything else and list exactly what is missing.
