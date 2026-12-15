# Block Library

Every block lives in `src/blocks/`, takes its content as props, and reads only theme tokens, so the same block
looks native in any theme. Run `npm run dev` and open **/blocks** to see every block and variant in the active theme.

| Block | Variants / options | Use for | Notes |
| --- | --- | --- | --- |
| `Header` | `variant`: `classic` / `centre` / `split` (default from `LAYOUT.header` in site.ts) | Every page (in layout) | Reads `SITE`, `NAV`, `PRIMARY_CTA`. `classic` = logo left, links right (most sites). `centre` = logo centred, links left, CTA right (studios, brands). `split` = links left, big centred name (place businesses: bakery, restaurant, hotel). A `NAV` item with `menu: MenuCard[]` gets a picture-card dropdown (native `popover`, Esc/light dismiss, no JS listeners on document); use for 3–6 services/products. Mobile: `<dialog>` menu lists the sub-links. Demo: `/blocks/chrome`. |
| `Footer` | `variant`: `columns` / `name` / `visit` / `statement` (default `LAYOUT.footer`), `statement`, `watermark` | Every page (in layout) | `columns` = classic. `name` = columns + huge brand name (decorative, sized to fit). `visit` = address, hours and directions first (place businesses; falls back to columns when no address). `statement` = rounded slab with a big closing line + CTA (services, SaaS). Shows address/socials only when given. |
| `Hero` | `spotlight` · `split` · `center`; `watermark`, `outlineLine` | Home | spotlight = cut-out PNG on accent circle (needs `npm run cutout`). split = any portrait photo. center = full-bleed landscape photo. Scroll parallax, staggered headline. |
| `PageHero` | `imageStyle="cutout" \| "frame"`, optional image, `watermark` | Inner pages | No JS needed to show (LCP-safe). |
| `SectionHead` | `align="split" \| "center"`, `lead`, `watermark` | Top of most sections | |
| `Stats` | `tiles` · `inline` · `dot` (trust bar: big values on one baseline, short label behind an accent dot, no lines) | Proof numbers | Only real numbers from the client. |
| `FeatureGrid` | `tiles` · `list`; item `mark` | Pillars, benefits, process in brief | `mark` can be a number, glyph or kanji. |
| `TextMedia` | `side="left" \| "right"`, `imageStyle="frame" \| "glow"`, `points`, children (CTA) | Story, about, service detail rows | Alternate `side` down a page. |
| `CardGrid` | `image-top` · `overlay`; `cta` label | Services, programs, products | Whole card is a link. |
| `Steps` | `progress` (scroll-filled bar) · `timeline`; item `color`; `barGradient` | Journeys, processes, belt ranks | Pilot used belt colours as `color` + `barGradient`. |
| `Team` | `color` (off = grayscale until hover) | Staff, instructors, lineage | |
| `Gallery` | — (bento, 3–6 images) | Venue, work, events | First image large, second tall. |
| `Badges` | — | Accreditations, awards, partners | Hidden when empty. |
| `Testimonials` | `grid` · `feature` | Real quotes only | Hidden when empty. |
| `Faq` | `schema` (FAQPage JSON-LD) | Questions | Native `<details>`; set `schema` on one page only. |
| `CtaBand` | `tone="accent" \| "surface"`, `watermark`, `cta` | Last section of a page | |
| `ContactForm` | `topics`, `topicLabel`, `subject`, `messageHint` | Contact / enrol / booking | Web3Forms, mailto fallback, honeypot, double-submit guard. |
| `ContactDetails` | — | Contact page | Soft fallbacks for missing address and hours. |
| `Marquee` | words, `*word` = accent | Divider under hero | Decorative, stops for reduced motion. |
| `PhotoHero` | `accentWords`, `card` | Home hero for places (bakery, cafe, shop) | Big real photo right, dark board card with hours. Text never on the photo. |
| `InfoStrip` | items `{k, v, href?}` | Under the hero | Hours, area, phone, delivery in one row. |
| `MenuBoard` | groups, `allLabel` | Today's menu, wine/coffee list, timetable | Dark board, filter tabs via radio + `:has()`, no JS; prices optional, never invented. |
| `InlineImageQuote` | parts (text or `{image}`) | Manifesto / story | Huge serif sentence with photo pills inside it. |
| `PhotoMosaic` | 3 items | Product or place photos | One tall lead + two stacked, no captions, hover zoom. |
| `PlaceBand` | `name`, `line`, image | Once per site | Neighbourhood name huge over a full-bleed photo with a dark scrim. |
| `FrameHero` | `meta`, `formNote`, `id` | Home hero for film, streaming, media, launches | Full-bleed still in letterbox bars, headline set as a subtitle, WaitlistForm under it. |
| `WaitlistForm` | `id`, `button`, `note`, `subject` | Waitlist, newsletter, launch alert | One email field. Web3Forms or mailto, works without JS. `id` keeps inputs unique. |
| `FrameSteps` | items `{image, alt, step, subtitle}` | How it works (product, media) | 2–4 stills, each with a one-line subtitle on the frame. |
| `ScopeBand` | `subtitle` | Pause between sections | 2.39:1 still with one subtitle; CSS scroll-driven settle where supported. |
| `PriceTickets` | plans `{name, price, per, note?}`, `stub`, `cta` | Plans and prices | Plans as cinema tickets, stub holds the shared offer (trial). Prices from the client only. |
| `WordHighlight` | `text`, `accent` words | One statement per page | Words turn from muted to ink as they cross the screen (moment). |
| `PinnedChapters` | items `{title, body, image, alt}` | How it works, a process | Section holds, steps open one by one, one frame crossfades (moment). Phones: stacked. |
| `PhotoChapters` | items `{title, body, image, alt}` | A place's story in 3–5 photos | Full-width photos uncover each other from the foot (moment). Phones: stacked. |
| `PictureDevelops` | `caption`, `ratio` | One big photograph | Develops like a print, once (moment). |
| `CounterRoll` | items `{value, label}` | 2–4 real figures | Odometer roll, once. Never invented numbers. |
| `IrisReveal` | children (words) | A photograph worth a pause | A disc opens into the photo on scroll, words arrive at the end (moment). |
| `GiantTypePass` | `words`, image | A place name, a brand word | Photo through giant letters, drifts on scroll; plain ink fallback. |
| `LettersAssemble` | `text` (2–5 words) | Bold brands, tech, gaming | Letters fly into place on scroll (moment). |
| `SpotlightPanel` | children | Tech / software heroes, product frames | Pointer light + dot grid. CSS variables only. |
| `HorizontalGallery` | items `{image, alt, title, meta}` | Work, rooms, collections, films | Pins and slides sideways on desktop; native swipe row on phones (moment). |
| `StackCards` | items `{title, body, image, alt, tag}` | Services, programmes, case studies | Sticky cards stack. CSS only. |
| `HoverRevealList` | items `{title, meta, href, image}` | Projects, services, menus | Big rows; the picture follows the pointer. Thumbnails on touch. |
| `ExpandingGallery` | items `{image, alt, title, meta}` | Rooms, products, moods | Hovered or focused strip widens. CSS only. Phones: stacked. |
| `Bento` | 5 items `{title, body, image?}` | Software features, a product and its details | One lead card large, four small. |
| `TabsTour` | `id`, `label`, items `{label, title, body, visual}` | Software: 3–6 jobs | ARIA tabs, arrow keys, never timed; hidden panels are `hidden="until-found"`. |
| `AppFrame` | `title`, `browser`, `ratio` | The real product UI | Screenshot in simple window chrome. Client screenshots only. |
| `QuoteStat` | `quote`, `name`, `role`, `stat`, `statLabel` | B2B, services | Named quote beside one number. Real only. |
| `ServicesList` | items `{name, line, price, href}`, image | Clinics, firms, trades | Rows with price-from beside a sticky photo. Not icon cards. |
| `PeekList` | items `{name, line, image, alt}` | Rooms, treatments, breads | Photo follows hover, focus or tap (buttons, `aria-pressed`). |
| `PhotoPair` | 2 items `{image, alt, caption}`, `offset` | Inside/out, detail/whole | Light section between heavy ones. |
| `TimelineRail` | items `{date, title, body}` | History, releases, phases | Horizontal rail on desktop, vertical on phones. Real dates. |
| `PricingPlans` | plans `{name, line, monthly, yearly, per, features, cta, recommended}` | Software, memberships | Monthly/yearly switch with radios + `:has()`, no JS. |
| `ComparisonTable` | `columns`, rows `{label, cells}`, `highlight` | Plans, models, "us vs today" | Real `<table>` in a focusable region; sticky first column. |
| `VisitInfo` | `address`, `mapUrl`, `hours`, `facts`, image | Places, showrooms | Address large, hours and facts as rows, map link (no embed). |
| `CloseWord` | `title`, `cta`, `word` | Last section (not on a place) | CTA, then the name huge across the page (decorative). |
| `PhotoCards` | items `{title, body, image, href, cta, pos?, mark?}` (2 or 3) | Programmes, services, products with real photos | Tall full-bleed cards, whole card is the link. One shared treatment (black and white + dark fade, colour and slow 4% zoom on hover; touch shows colour) so mixed shoots match. From Dom's Academy. |
| `StickyPhotoList` | items `{title, body, image, alt, pos?, mark?}`, `side` | Benefits, values, reasons (3–5) | Photo stays put and cross-fades to the item in the middle of the screen; list scrolls normally. Phones: photo per item. Counts as the page's scroll moment. From Dom's Academy. |

Primitives in `src/ui/`: `Button` (`primary` · `ghost` · `inverse`), `Pic` (AVIF/WebP `<picture>` from the manifest), `Reveal` (fade-up on scroll), `Section` (`tone="bg" | "surface" | "accent"`, `border`, `tight`), `Eyebrow`, `Logo` (monogram until a logo is set), `JsonLd`, `MotionProvider`, `SmoothScroll`.

## Adding a block

1. `src/blocks/MyBlock.tsx`: content via props, tokens only (`bg-surface`, `text-muted`, `border-line`, `rounded-[var(--radius-card)]`...), a `variant` prop if there are two layouts, honour `useReducedMotion()` if it animates.
2. Export it from `src/blocks/index.ts`.
3. Add it to `src/app/blocks/page.tsx` with every variant, and a row in this table.
4. `npm run gates` with the block on a real page.

Blocks that came out of a client project and proved useful go back into this repo through a PR, so the library grows with every site.

Scroll and hover moments are demoed at `/blocks/motion`, section blocks (pricing, proof, tours, services, visit, closings) at `/blocks/sections`. Use one or two moments per page, never three. Grow the library with the `block-harvest` skill.

## Themes

`src/themes/ink.css` (dark, condensed, sharp corners; from the Dom's Academy pilot) and `src/themes/paper.css` (light, editorial, rounded). Switch with the one `@import` line in `src/app/globals.css`. A theme defines colours, radii, easing and the display-type shape (`--display-weight`, `--display-stretch`, `--display-case`, `--display-leading`, `--display-tracking`).

**Site-wide switches** (`LAYOUT` in `src/content/site.ts`): `eyebrow: "rule" | "dot"` sets the mark on every eyebrow (`<Eyebrow>`, hero).
`sections: "seamless"` puts every `Section`, `CtaBand` and `CloseWord` on the page background with no divider rules
(dark, photo-led sites like Dom's Academy: space and photos separate the sections); `"banded"` keeps bg/surface bands.
