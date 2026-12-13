import { CardGrid, CtaBand, Faq, FeatureGrid, Gallery, Hero, Marquee, SectionHead, Stats, Steps, Team, Testimonials, TextMedia } from "@/blocks";
import { Section } from "@/ui/Section";
import { Button } from "@/ui/Button";
import { FAQ, FEATURES, GALLERY, HERO, PRIMARY_CTA, SERVICES, STATS, STEPS, TEAM, TESTIMONIALS } from "@/content/site";

// Home is a composition of blocks. Reorder, swap variants, or drop blocks per client.
export default function Home() {
  return (
    <>
      <Hero variant="spotlight" {...HERO} primary={PRIMARY_CTA} secondary={{ href: "/services/", label: "Our services" }} />
      <Marquee words={["Assess", "*Treat", "Strengthen", "*Recover", "Move well", "*Stay well"]} />

      <Section labelledBy="story-title">
        <TextMedia
          id="story-title"
          eyebrow="Why Cedar"
          title={
            <>
              Pain is a signal, not a sentence. We find the cause and <span className="text-accent-ink">give you a plan you can follow.</span>
            </>
          }
          body={<p>Every visit starts with listening. Then we test, explain what we found in plain words, and agree goals with you before treatment starts.</p>}
          image="about"
          imageAlt="Physiotherapist explaining a treatment plan"
        >
          <Button href="/about/" variant="ghost">Meet the team</Button>
        </TextMedia>
        <div className="mt-20">
          <Stats items={STATS} />
        </div>
      </Section>

      <Section labelledBy="features-title" border>
        <SectionHead id="features-title" eyebrow="How we work" title="Four steps, one plan" />
        <FeatureGrid items={FEATURES} />
      </Section>

      <Section labelledBy="services-title" border>
        <SectionHead id="services-title" eyebrow="Services" title="Care for every stage" lead="From a first sore back to returning to competition, and classes to keep you moving." />
        <CardGrid items={SERVICES.map((s) => ({ ...s, href: `/services/#${s.slug}` }))} />
      </Section>

      <Section labelledBy="steps-title" tone="surface">
        <SectionHead id="steps-title" eyebrow="Your recovery" title="What to expect" />
        <Steps items={STEPS} />
      </Section>

      <Section labelledBy="team-title">
        <SectionHead id="team-title" eyebrow="The team" title="People who listen" />
        <Team items={TEAM} />
      </Section>

      {TESTIMONIALS.length > 0 && (
        <Section labelledBy="reviews-title" border>
          <SectionHead id="reviews-title" eyebrow="Reviews" title="In their words" />
          <Testimonials items={TESTIMONIALS} />
        </Section>
      )}

      <Section labelledBy="gallery-title" border>
        <SectionHead id="gallery-title" eyebrow="The clinic" title="Inside Cedar" />
        <Gallery items={GALLERY} />
      </Section>

      <Section labelledBy="faq-title" border>
        <SectionHead id="faq-title" eyebrow="Questions" title="Good to know" />
        <Faq items={FAQ} schema />
      </Section>

      <CtaBand title="Your first visit starts with a conversation." />
    </>
  );
}
