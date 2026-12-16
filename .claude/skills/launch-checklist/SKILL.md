---
name: launch-checklist
description: Pre-launch and handover checklist for a WebX client site (domain, env vars, Vercel, forms, analytics, Search Console, placeholder sweep). Use when the client has approved the preview and the site is about to go live.
---

# Launch checklist

Create `docs/launch.md` from this list and tick each item with evidence (command output, screenshot, URL). Items that need a human (DNS, accounts) are listed as asks with exact steps.

## Content
- [ ] No sample content left: `grep -rniE "cedar|sample|lorem|example\.com|jane doe" src/ public/` returns nothing.
- [ ] Every `null` in `src/content/site.ts` is either filled or intentionally hidden (client agreed).
- [ ] Testimonials and photos of children have the client's written OK.
- [ ] Legal: business registration number in the footer where required, privacy note on the form.

## Build and gates
- [ ] `npm run gates` green on `main` (attach `qa/report/report.md`).
- [ ] `/blocks` removed or confirmed `noindex` and disallowed in robots.txt.

## Vercel
- [ ] Live project (`<name>-live`, builds from `live`) created and connected to the repo (`/deploy` step 3), no build overrides.
- [ ] No WebX toolbar on the live site: `WEBX_TOOLBAR` is not set there, and `curl -s https://<domain> | grep -c webx` prints 0.
- [ ] Env vars: `NEXT_PUBLIC_SITE_URL=https://<domain>`, `NEXT_PUBLIC_WEB3FORMS_KEY=<key>` (Production and Preview).
- [ ] Custom domain added, `www` → apex redirect (or the reverse) chosen, SSL issued.
- [ ] Response headers on the live domain match `vercel.json` (`curl -sI https://<domain> | grep -iE "content-security|strict-transport"`).

## Forms and contact
- [ ] Send a real test enquiry on production; confirm it reaches the client inbox (and not spam).
- [ ] `tel:` and `mailto:` links work on a phone.

## Search and analytics
- [ ] Google Search Console: domain verified, `sitemap.xml` submitted.
- [ ] Google Business Profile links to the site (if the client has one).
- [ ] Analytics if wanted (Vercel Web Analytics needs no cookie banner; anything else: update CSP and privacy note).
- [ ] Share preview checked (OG image) with a link-preview tool or by pasting the URL in WhatsApp/Slack.

## Handover
- [ ] `docs/handover.md` for the client: how to request changes, what is in `site.ts`, who owns the domain and Vercel account.
- [ ] Time log in `docs/plan.md` closed with total delivery time.
