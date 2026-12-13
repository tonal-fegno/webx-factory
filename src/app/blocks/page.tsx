import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  CardGrid, ContactDetails, FrameHero, FrameSteps, InfoStrip, PriceTickets, ScopeBand, WaitlistForm, InlineImageQuote, MenuBoard, PhotoHero, PhotoMosaic, PlaceBand, CtaBand, Faq, FeatureGrid, Gallery, Hero, Marquee, PageHero, SectionHead, Stats, Steps, Team, Testimonials, TextMedia,
} from "@/blocks";
import { Section } from "@/ui/Section";
import { FAQ, FEATURES, GALLERY, HERO, PRIMARY_CTA, SERVICES, STATS, STEPS, TEAM } from "@/content/site";

// Living catalogue of the Block Library with every variant, rendered in the active theme.
// Not linked from the site and disallowed in robots.txt. Delete the folder before launch if you prefer.
export const metadata: Metadata = { title: "Block Library", robots: { index: false, follow: false } };

const SAMPLE_QUOTES = [
  { quote: "Sample testimonial. Use real quotes from the client only, with permission.", name: "Client name", context: "Service" },
  { quote: "Short and specific beats long and vague. One idea per quote.", name: "Client name", context: "Service" },
  { quote: "If there are no real quotes yet, leave TESTIMONIALS empty and the block hides.", name: "Client name", context: "Service" },
];

function Label({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div className="sticky top-18 z-30 border-y border-accent/40 bg-bg/95 px-5 py-2 font-mono text-xs text-accent-ink backdrop-blur sm:px-8">
      &lt;{name}
      {children} /&gt;
    </div>
  );
}

export default function Blocks() {
  const cards = SERVICES.map((s) => ({ ...s, href: "#" }));
  return (
    <>
      <p className="fixed bottom-4 right-4 z-40">
        <Link href="/blocks/chrome/" className="mr-2 rounded-full bg-surface-2 px-5 py-3 text-sm font-semibold text-fg shadow-lg">
          Header &amp; footer →
        </Link>
        <Link href="/blocks/sections/" className="mr-2 rounded-full bg-fg px-5 py-3 text-sm font-semibold text-bg shadow-lg">
          Section blocks →
        </Link>
        <Link href="/blocks/motion/" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-lg">
          Scroll &amp; hover moments →
        </Link>
      </p>
      <Label name="Hero">{' variant="spotlight"'}</Label>
      <Hero variant="spotlight" {...HERO} primary={PRIMARY_CTA} secondary={{ href: "#", label: "Secondary" }} watermark="CEDAR" />
      <Label name="Hero">{' variant="split"'}</Label>
      <Hero variant="split" {...HERO} image="about" primary={PRIMARY_CTA} />
      <Label name="Hero">{' variant="center"'}</Label>
      <Hero variant="center" {...HERO} image="hero-photo" primary={PRIMARY_CTA} secondary={{ href: "#", label: "Secondary" }} />
      <Label name="PageHero">{' imageStyle="cutout"'}</Label>
      <PageHero eyebrow="Inner page" title="Page hero" lead="Used at the top of every inner page." image="hero-cutout" imageStyle="cutout" watermark="ABOUT" />
      <Label name="Marquee" />
      <Marquee words={["One", "*Two", "Three", "*Four"]} />
      <Label name="SectionHead + Stats">{' variant="tiles" | "inline"'}</Label>
      <Section>
        <SectionHead eyebrow="Eyebrow" title="Section head" lead="Optional lead paragraph on the right." watermark="W" />
        <Stats items={STATS} />
        <div className="mt-16"><Stats items={STATS} variant="inline" /></div>
      </Section>
      <Label name="FeatureGrid">{' variant="tiles" | "list"'}</Label>
      <Section>
        <FeatureGrid items={FEATURES} />
        <div className="mt-16"><FeatureGrid items={FEATURES} variant="list" /></div>
      </Section>
      <Label name="TextMedia">{' side="right" imageStyle="frame" | side="left" imageStyle="glow"'}</Label>
      <Section>
        <TextMedia title="Text with media" body={<p>Body copy sits here.</p>} points={["Point one", "Point two", "Point three", "Point four"]} image="about" imageAlt="" />
        <div className="mt-24">
          <TextMedia title="Mirrored, with glow" body={<p>For studio shots on plain backgrounds.</p>} image="hero-cutout" imageAlt="" side="left" imageStyle="glow" />
        </div>
      </Section>
      <Label name="CardGrid">{' variant="image-top" | "overlay"'}</Label>
      <Section>
        <CardGrid items={cards} />
        <div className="mt-16"><CardGrid items={cards} variant="overlay" /></div>
      </Section>
      <Label name="Steps">{' variant="progress" | "timeline"'}</Label>
      <Section tone="surface">
        <Steps items={STEPS} />
        <div className="mt-20"><Steps items={STEPS} variant="timeline" /></div>
      </Section>
      <Label name="Team" />
      <Section><Team items={TEAM} /></Section>
      <Label name="Testimonials">{' variant="grid" | "feature"'}</Label>
      <Section>
        <Testimonials items={SAMPLE_QUOTES} />
        <div className="mt-20"><Testimonials items={SAMPLE_QUOTES} variant="feature" /></div>
      </Section>
      <Label name="Gallery" />
      <Section><Gallery items={GALLERY} /></Section>
      <Label name="Faq + ContactDetails" />
      <Section>
        <div className="grid gap-16 lg:grid-cols-2">
          <Faq items={FAQ} />
          <ContactDetails />
        </div>
      </Section>
      <Label name="CtaBand">{' tone="accent" | "surface"'}</Label>
      <CtaBand title="Accent call to action." watermark="GO" />
      <CtaBand title="Quiet call to action." tone="surface" />
      <Label name="PhotoHero">{' card={{ title, lines }}'}</Label>
      <PhotoHero eyebrow="Place business" title="Photo-led hero" accentWords="with a board card." lead="Words left, one big real photograph right." primary={PRIMARY_CTA} image="hero-photo" imageAlt="" card={{ title: "Open today", lines: ["Mon to Fri", "8am to 6pm"] }} />
      <Label name="InfoStrip" />
      <InfoStrip label="Practical facts" items={[{ k: "Open", v: "Mon to Fri" }, { k: "Where", v: "Area name" }, { k: "Call", v: "Phone", href: "tel:+0000" }, { k: "Parking", v: "On the street" }]} />
      <Label name="MenuBoard">{' groups={[{ name, items: [{ name, note }] }]}'}</Label>
      <Section>
        <MenuBoard id="board-demo" title="Today's board" subtitle="Filter tabs with no JavaScript" groups={[{ name: "First", items: [{ name: "Item one" }, { name: "Item two" }] }, { name: "Second", items: [{ name: "Item three", note: "Note" }] }]} />
      </Section>
      <Label name="InlineImageQuote" />
      <Section tone="surface">
        <InlineImageQuote id="iq-demo" eyebrow="Manifesto" parts={["A short promise ", { image: "about" }, " with photos set inside the sentence."]} />
      </Section>
      <Label name="PhotoMosaic" />
      <Section><PhotoMosaic items={[{ image: "hero-photo", alt: "" }, { image: "about", alt: "" }, { image: "hero-photo", alt: "" }]} /></Section>
      <Label name="PlaceBand" />
      <PlaceBand id="pb-demo" name="Neighbourhood" line="The place name set huge over a photograph of the area." image="hero-photo" imageAlt="" />

      {/* Media / streaming / product blocks (from the Thira demo) */}
      <Label name="FrameHero" />
      <FrameHero id="fh-demo" meta={["Language", "Language"]} title="The headline, set as a film subtitle." lead="Lead line under the subtitle. The form below is a WaitlistForm." image="hero-photo" imageAlt="" formNote="Launch date or a privacy line." />
      <Label name="WaitlistForm" />
      <Section tight><WaitlistForm id="wf-demo" note="One-field email signup. Web3Forms or mailto." /></Section>
      <Label name="FrameSteps" />
      <Section><FrameSteps items={[{ image: "gallery-1", alt: "", step: "Step one", subtitle: "One line, set like a subtitle." }, { image: "gallery-2", alt: "", step: "Step two", subtitle: "Keep it to one sentence." }, { image: "gallery-3", alt: "", step: "Step three", subtitle: "Only on a dark part of the still." }]} /></Section>
      <Label name="ScopeBand" />
      <ScopeBand image="about" alt="" subtitle="A CinemaScope pause with one subtitle line." />
      <Label name="PriceTickets" />
      <Section><PriceTickets plans={[{ name: "Monthly", price: "₹000", per: "a month" }, { name: "Yearly", price: "₹0,000", per: "a year" }, { name: "Student", price: "₹00", per: "a month", note: "Condition from the client" }]} stub="Free trial" cta={PRIMARY_CTA} /></Section>
    </>
  );
}
