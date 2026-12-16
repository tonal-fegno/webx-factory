---
name: intake
description: Interview the human about a new website before anything is built, with questions that fit the kind of business (a bakery gets bakery questions). Rounds of 3–4 questions on business, audience, goal, pages and sections, brand colours or suggested themes, photos and facts; writes brief/brief.md and waits for approval. Use first in /ship-site, or when someone says "build me a website for ..." with little or no written brief.
---

# Intake (interactive brief)

Turns "make a site for my friend's bakery" into a complete, approved `brief/brief.md` in about 10 minutes,
so `brief-to-plan` never starts from guesses. You ask, the human answers; you never fill a gap yourself.

## How to ask

- Use the **AskUserQuestion** tool: max **4 questions per round**, each with 2–4 short options (the human can always type "Other").
  Use `multiSelect: true` for lists (pages, sections, goals). Put your recommended option first and add "(recommended)".
  Without that tool (CI, other agents), ask the same round as a numbered list in one message and wait.
- One topic per round. Before each round, one line on what you have so far and what this round is for.
- Adapt every round to the **site type** (see `references/question-packs.md`). Never ask what the human already told you
  or what is in `brief/` (read it first). Skip a question that does not apply.
- Any answer like "not sure", "later", "ask the client" = **missing**. Record it, move on, never invent it.
- Speak the human's language (Malayalam, English, mixed) but keep file contents in English.

## Rounds

0. **Opening** (free text, one question): "Tell me about the site in a sentence or two: who is it for and what should it do?"
   Also: read everything already in `brief/`. From the answer, pick the **site type** pack in `references/question-packs.md`
   (closest one; "general" if none fits) and say which one you picked, so the human can correct it.
1. **Business, audience, goal**: business name, where it is (or online only), who the visitors are,
   the one action the site must drive (pack lists typical goals: call, book, order, enrol, visit, sign up, enquire).
2. **Pages and sections**: multiSelect from the pack's suggested pages, then (one question per main page, max 4)
   multiSelect from the pack's suggested sections. Every option names a library block (`docs/blocks.md`) in its description.
   Default to the pack's recommended set; max 6 pages for a 2-day build.
3. **Brand**: logo? brand colours? fonts? sites they like? (put files and links in `brief/`).
   If there are **no colours**: offer the pack's 2–3 **theme seeds** as options (name + 3 colours + font feel in the description)
   plus "Let the designer decide after research". If there is time, show each seed as a quick hero screenshot
   (copy `src/themes/ink.css` or `paper.css`, swap tokens, `npm run dev`, screenshot) before asking.
4. **Photos**: do they have real photos? Ask them to drop them in **`brief/images/`** (any names; logo in `brief/logo.*`).
   Ask what is missing from the pack's **shot list** (e.g. bakery: counter, bakes close-up, baker at work, shopfront).
   No photos yet → offer "licensed stand-in photos for now (replaced before launch)" (`build-site` stand-in workflow).
   Children in photos → ask if parent consent exists; otherwise those photos are not used.
5. **Facts** (1–2 rounds): the pack's **must-have facts** (phone, email, address, hours, prices, menu/services, people,
   credentials, socials, domain). Ask for them as free text in one question per group; offer "Don't have it yet" as an option.
   Never offer made-up example values as options.
5b. **Specifics that make it theirs** (must-have, one round): these are what stop the site looking AI-made, so push for them.
   - 3–6 named items or services with prices (e.g. "Plum cake 1 kg ₹650").
   - The story: who runs it, since when, why; one thing only they do (signature bake, the street, the family recipe).
   - What their place looks like: sign colours, packaging, interior, counter (photos in `brief/images/` count).
   - One line in the owner's own words (how they would describe the shop to a friend).
   If fewer than **3 of these 4** are answered, mark the brief `specifics: thin` and say plainly that the site will look generic until they arrive.
6. **Extras** (only if relevant): enquiry form destination email, booking system they already use, languages, deadline,
   anything the site must NOT say or show.

Stop early when the human says "enough" or "build it": everything not answered is missing.

## Output

Write **`brief/brief.md`** using `references/brief-template.md`: site type, business, audience, goal, pages + sections (with blocks),
brand (colours or chosen seed), photos (what is in `brief/images/`, shot list gaps, stand-ins yes/no), facts table
(each row: value + status `confirmed` / `missing`), extras, and **Open questions** (everything missing, grouped as
blocking launch / nice to have).

Add a **Specifics** section to the brief with the answers to round 5b and the `specifics: ok | thin` status.

Then show a short summary (pages, theme, photo status, number of missing facts, top 3 open questions) and ask:

✋ "Brief ready. Start the build?" (options: "Start (recommended)", "Change something", "Stop here").
If specifics are `thin`, put "Get the specifics first (recommended)" as the first option instead, and say what is missing.
Only on "Start" collect design references automatically (`design-research` steps 0–2 + `docs/moodboard.html`), then hand over to `brief-to-plan` (which reads `brief/brief.md` first) and continue `/ship-site`.

## Rules
- Never invent facts or offer invented examples (prices, hours, menu items, reviews, staff, stats, awards).
- Keep private data off the site unless asked (home address, personal mobile, bank details, children's names): note it in the brief.
- Max ~6 rounds. If the human is short on time, merge rounds 4–6 into one free-text "send me what you have" question.
- Log the intake start and end time in the brief (the team reports delivery time per project).
