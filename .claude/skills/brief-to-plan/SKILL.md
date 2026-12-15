---
name: brief-to-plan
description: Turn a client brief (notes, docs, images, links in brief/) into a site plan, a filled src/content/site.ts, and a list of questions for the client. Use at the start of every client site, or when new client info arrives.
---

# Brief → plan

## Input
`brief/brief.md` first if it exists (written by the `intake` skill: its facts table and open questions are the starting point), then everything else in `brief/`: chat exports, PDFs, Word docs, voice-note transcripts, photos, logo, links to old sites or social pages.
Also anything the human pasted in the conversation. If links cannot be fetched (login walls, AI-mode links), say so and ask for a copy.

## Steps

1. **Inventory** every file in `brief/`. For images, look at each one and note: subject, quality, orientation, whether it is a studio shot on a plain background (cut-out candidate), and whether it shows children (needs consent).
2. **Extract facts** into a table: name, legal name/registration, contact, address(es), hours, services/products, prices, people, credentials, founding year, socials, domain. Each row gets a **source** (file name) and **status**: `confirmed`, `assumed`, or `missing`.
3. **Sitemap**: choose pages from what the business needs, not a fixed list. Typical small business: Home, About, Services (or Programs/Menu), Contact (+ Enrol/Book if there is a conversion flow). Max 6 pages for a 2-day build. For each page: goal, primary CTA, sections (name the block and variant from `docs/blocks.md`).
4. **Write copy** for every section in the client's voice: short, concrete, no buzzwords. Use only confirmed facts. Mark placeholders that depend on missing facts.
5. **Fill `src/content/site.ts`**: replace the sample content. Missing facts → `null` / `[]` (the blocks show soft fallbacks; `phone: null` hides every phone link). Update `NAV`, `PRIMARY_CTA`, `schemaType` (closest schema.org LocalBusiness subtype; `Organization` for online-only products).
   A one-page site (launch, waitlist, product) uses anchor links in `NAV` (`/#plans`) and deletes the sample about/services/contact pages.
   Content that would need invented examples (film titles, product names, menu items) stays out until the client sends it: ask for it in the questions.
6. **Questions for the client**: numbered, grouped by priority (blocking launch / nice to have), each answerable in one line. Include a recommendation where useful (e.g. "We suggest not showing bank details on the site").
7. **Write `docs/plan.md`** with sections: Summary, Facts table, Sitemap + sections, Copy deck, Images (with planned use and processing: cut-out / crop / hero), Questions for client, Assumptions, Time log.

## Output to the human
A short message: pages planned, how many facts are missing, the top 3 blocking questions, and the path to `docs/plan.md`. Then stop and wait.

## Rules
- Never invent: prices, timetables, addresses, testimonials, review scores, staff counts, awards. Sample content in the template must be fully replaced or removed.
- Keep private data out of the public site unless the client asked for it (bank details, personal mobile numbers, home addresses, children's names).
- Australian/UK/US spelling follows the client's country (`SITE.lang`, `SITE.locale`).
