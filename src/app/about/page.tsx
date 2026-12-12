import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHead, Stats, Steps, Team, TextMedia } from "@/blocks";
import { Section } from "@/ui/Section";
import { STATS, STEPS, TEAM } from "@/content/site";
import { pageMeta } from "@/lib/jsonld";

export const metadata: Metadata = pageMeta("/about/", "About us", "Meet the physiotherapists at Cedar Physio and learn how we plan your recovery.");

export default function About() {
  return (
    <>
      <PageHero eyebrow="About" title="Care that explains itself" lead="We started Cedar because patients deserved to understand their own treatment." image="hero-photo" imageAlt="Cedar Physio clinic" />
      <Section labelledBy="story-title">
        <TextMedia
          id="story-title"
          eyebrow="Our story"
          title="Founded by physios who were tired of rushed appointments."
          body={
            <>
              <p>Longer first visits, plain-language explanations and a written plan you take home.</p>
              <p>Sample copy: replace with the client&apos;s story from the brief.</p>
            </>
          }
          image="about"
          imageAlt="Clinic founder in the treatment room"
          side="left"
          imageStyle="glow"
        />
        <div className="mt-20">
          <Stats items={STATS} variant="inline" />
        </div>
      </Section>
      <Section labelledBy="team-title" border>
        <SectionHead id="team-title" eyebrow="The team" title="Who you'll see" />
        <Team items={TEAM} color />
      </Section>
      <Section labelledBy="steps-title" tone="surface">
        <SectionHead id="steps-title" eyebrow="Process" title="How a recovery runs" />
        <Steps items={STEPS} variant="timeline" />
      </Section>
      <CtaBand title="Ready when you are." tone="surface" />
    </>
  );
}
