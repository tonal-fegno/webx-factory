import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  AppFrame, Bento, CloseWord, ComparisonTable, PeekList, PhotoCards, PhotoPair, PricingPlans, QuoteStat, ServicesList, Stats, StickyPhotoList, TabsTour, TimelineRail, VisitInfo,
} from "@/blocks";
import { Eyebrow } from "@/ui/Eyebrow";
import { Section } from "@/ui/Section";

// Catalogue of section blocks harvested in batch 2 (pricing, proof, software tour, services, visit, closing).
// Sample content only. Not linked from the site, noindex.
export const metadata: Metadata = { title: "Section blocks", robots: { index: false, follow: false } };

function Label({ name, note }: { name: string; note: string }) {
  return (
    <div className="sticky top-18 z-30 border-y border-accent/40 bg-bg/95 px-5 py-2 font-mono text-xs text-accent-ink backdrop-blur sm:px-8">
      &lt;{name} /&gt; <span className="text-muted">{note}</span>
    </div>
  );
}

const line = "One short line in the client's words.";
const body = "Two short sentences on what this does for the customer. Real facts only.";

export default function SectionBlocks(): ReactNode {
  return (
    <>
      <section aria-labelledby="sb-title" className="mx-auto max-w-7xl px-5 pb-16 pt-36 sm:px-8">
        <h1 id="sb-title" className="display text-6xl sm:text-8xl">Section blocks</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">Pricing, proof, product tours, services and closings, rebuilt from the best sites in each category.</p>
      </section>

      <Label name="Bento" note="one lead feature + four · software, products" />
      <Section labelledBy="b-bento">
        <h2 id="b-bento" className="display mb-12 text-5xl">Everything in one place</h2>
        <Bento items={[
          { title: "The lead feature", body, image: "about" },
          { title: "Second", body: line, image: "gallery-1" },
          { title: "Third", body: line },
          { title: "Fourth", body: line },
          { title: "Fifth", body: line, image: "gallery-2" },
        ]} />
      </Section>

      <Label name="TabsTour" note="3–6 jobs, click or arrow keys, never timed · software" />
      <Section labelledBy="b-tabs" tone="surface">
        <h2 id="b-tabs" className="display mb-12 text-5xl">A tour of the product</h2>
        <TabsTour id="tt" label="Product tour" items={[
          { label: "Plan", title: "Plan the week in one view", body, visual: <AppFrame image="gallery-1" alt="" title="app.example.com/plan" browser /> },
          { label: "Track", title: "See what moved today", body, visual: <AppFrame image="gallery-2" alt="" title="Track" /> },
          { label: "Share", title: "Send it in one click", body, visual: <AppFrame image="gallery-3" alt="" title="Share" /> },
        ]} />
      </Section>

      <Label name="AppFrame" note="the real product in a window" />
      <Section labelledBy="b-app">
        <h2 id="b-app" className="display mb-12 text-5xl">The product, big</h2>
        <AppFrame image="hero-photo" alt="" title="app.example.com" browser />
      </Section>

      <Label name="QuoteStat" note="named quote + one number · B2B, services" />
      <Section labelledBy="b-quote">
        <h2 id="b-quote" className="sr-only">Proof</h2>
        <QuoteStat quote="A real quote from a named customer, about what changed for them." name="Customer name" role="Role, Company" stat="3×" statLabel="The one number that backs it up" />
      </Section>

      <Label name="ServicesList" note="services with price-from beside one photo · clinics, firms, trades" />
      <Section labelledBy="b-services">
        <h2 id="b-services" className="display mb-12 text-5xl">What we do</h2>
        <ServicesList image="service-1" alt="" items={[
          { name: "First service", line, price: "₹000", href: "#" },
          { name: "Second service", line, price: "₹000", href: "#" },
          { name: "Third service", line, price: null },
          { name: "Fourth service", line, price: "₹000" },
        ]} />
      </Section>

      <Label name="PeekList" note="photo changes to the row you point at, focus or tap" />
      <Section labelledBy="b-peek" tone="surface">
        <h2 id="b-peek" className="display mb-12 text-5xl">Pick a room</h2>
        <PeekList items={[
          { name: "The big room", line, image: "gallery-1", alt: "" },
          { name: "The studio", line, image: "gallery-2", alt: "" },
          { name: "The garden", line, image: "gallery-3", alt: "" },
          { name: "The kitchen", line, image: "gallery-4", alt: "" },
        ]} />
      </Section>

      <Label name="PhotoPair" note="two photos, offset" />
      <Section labelledBy="b-pair">
        <h2 id="b-pair" className="display mb-12 text-5xl">Inside and out</h2>
        <PhotoPair items={[{ image: "about", alt: "", caption: "Caption one" }, { image: "hero-photo", alt: "", caption: "Caption two" }]} />
      </Section>

      <Label name="TimelineRail" note="dated moments on one rail · history, releases" />
      <Section labelledBy="b-time">
        <h2 id="b-time" className="display mb-12 text-5xl">How we got here</h2>
        <TimelineRail items={[
          { date: "2019", title: "Opened", body: line },
          { date: "2021", title: "Second room", body: line },
          { date: "2024", title: "New team", body: line },
          { date: "2026", title: "Today", body: line },
        ]} />
      </Section>

      <Label name="PricingPlans" note="plans + monthly/yearly switch, no JS" />
      <Section labelledBy="b-price" tone="surface">
        <h2 id="b-price" className="display mb-12 text-5xl">Pricing</h2>
        <PricingPlans id="pp" yearlyNote="2 months free" plans={[
          { name: "Starter", line, monthly: "₹0", yearly: "₹0", per: { monthly: "/ month", yearly: "/ year" }, features: ["Feature one", "Feature two"], cta: { href: "#", label: "Start" } },
          { name: "Team", line, monthly: "₹000", yearly: "₹0,000", per: { monthly: "/ month", yearly: "/ year" }, features: ["Everything in Starter", "Feature three", "Feature four"], cta: { href: "#", label: "Try it" }, recommended: true },
          { name: "Business", line, monthly: "₹0,000", yearly: "₹00,000", per: { monthly: "/ month", yearly: "/ year" }, features: ["Everything in Team", "Feature five"], cta: { href: "#", label: "Talk to us" } },
        ]} />
      </Section>

      <Label name="ComparisonTable" note="real table, sticky first column, swipes on phones" />
      <Section labelledBy="b-compare">
        <h2 id="b-compare" className="display mb-12 text-5xl">Compare plans</h2>
        <ComparisonTable id="ct" caption="Plans compared" highlight={1} columns={["Starter", "Team", "Business"]} rows={[
          { label: "Users", cells: ["1", "Up to 10", "Unlimited"] },
          { label: "Feature three", cells: [false, true, true] },
          { label: "Feature five", cells: [false, false, true] },
          { label: "Support", cells: ["Email", "Email + chat", null] },
        ]} />
      </Section>

      <Label name="VisitInfo" note="address, hours, getting there · places" />
      <Section labelledBy="b-visit">
        <h2 id="b-visit" className="display mb-12 text-5xl">Visit</h2>
        <VisitInfo address={["Street and number", "Area, City"]} mapUrl="https://maps.google.com" hours={[{ days: "Mon–Fri", time: "07:00–19:00" }, { days: "Sat–Sun", time: "08:00–14:00" }]} facts={[{ k: "Parking", v: "On the street" }, { k: "Step-free", v: "Yes" }]} image="hero-photo" alt="" />
      </Section>

      <Label name='Stats variant="dot"' note="trust bar: big values, short labels, no lines · from Dom's Academy" />
      <Section labelledBy="b-trust" tight>
        <h2 id="b-trust" className="sr-only">Why people trust us</h2>
        <Stats variant="dot" items={[
          { value: "4th", label: "Short fact behind the value" },
          { value: "2019", label: "Year the business started" },
          { value: "2", label: "Locations" },
          { value: "A+", label: "An accreditation, if real" },
        ]} />
      </Section>

      <Label name="Eyebrow mark" note='LAYOUT.eyebrow = "rule" | "dot" (one line in site.ts, every eyebrow follows)' />
      <Section labelledBy="b-eyebrow" tight>
        <div className="grid gap-10 sm:grid-cols-2">
          <div><Eyebrow mark="rule" className="mb-4">Rule mark</Eyebrow><h2 id="b-eyebrow" className="display text-4xl">Short accent line</h2></div>
          <div><Eyebrow mark="dot" className="mb-4">Dot mark</Eyebrow><p className="display text-4xl">Small accent dot</p></div>
        </div>
      </Section>

      <Label name="PhotoCards" note="2–3 tall photo cards, black and white to colour + slow zoom on hover · programmes, services" />
      <Section labelledBy="b-photocards">
        <h2 id="b-photocards" className="display mb-12 text-5xl">Two ways in</h2>
        <PhotoCards items={[
          { title: "First programme", body, image: "service-1", href: "#a", cta: "Explore", mark: "01" },
          { title: "Second programme", body, image: "service-2", href: "#b", cta: "Explore", mark: "02" },
        ]} />
      </Section>

      <Label name="StickyPhotoList" note="photo stays put and changes as each item scrolls past · benefits, values" />
      <Section labelledBy="b-sticky">
        <h2 id="b-sticky" className="display mb-4 text-5xl">Why it helps</h2>
        <StickyPhotoList items={[
          { title: "First reason", body, image: "about", alt: "Sample photo one" },
          { title: "Second reason", body, image: "gallery-2", alt: "Sample photo two" },
          { title: "Third reason", body, image: "team-1", alt: "Sample photo three" },
          { title: "Fourth reason", body, image: "service-3", alt: "Sample photo four" },
        ]} />
      </Section>

      <Label name="CloseWord" note="last line + action, then the name huge" />
      <CloseWord id="b-close" title="One last line before the footer." cta={{ href: "#", label: "Get started" }} word="Cedar" />
    </>
  );
}
