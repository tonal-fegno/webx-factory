import type { Metadata } from "next";
import { CtaBand, Faq, PageHero, SectionHead, TextMedia } from "@/blocks";
import { Section } from "@/ui/Section";
import { Button } from "@/ui/Button";
import { FAQ, PRIMARY_CTA, SERVICES } from "@/content/site";
import { pageMeta } from "@/lib/jsonld";

export const metadata: Metadata = pageMeta("/services/", "Services", "Physiotherapy, sports rehab and small-group movement classes at Cedar Physio.");

export default function Services() {
  return (
    <>
      <PageHero eyebrow="Services" title="What we do" lead="Three ways to work with us. Not sure which fits? Book a first visit and we'll recommend one." />
      {SERVICES.map((s, i) => (
        <section key={s.slug} id={s.slug} aria-labelledby={`${s.slug}-title`} className={`scroll-mt-24 py-20 md:py-28 ${i % 2 ? "bg-surface" : "border-t border-line"}`}>
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <TextMedia
              id={`${s.slug}-title`}
              eyebrow={s.tag}
              title={<span className="display text-5xl sm:text-6xl">{s.name}</span>}
              body={<p>{s.summary}</p>}
              points={s.points}
              image={s.image}
              imageAlt={s.name}
              side={i % 2 ? "left" : "right"}
            >
              <Button href={PRIMARY_CTA.href}>{PRIMARY_CTA.label}</Button>
            </TextMedia>
          </div>
        </section>
      ))}
      <Section labelledBy="faq-title" border>
        <SectionHead id="faq-title" eyebrow="Questions" title="Before you book" />
        <Faq items={FAQ} />
      </Section>
      <CtaBand title="Start with one visit." />
    </>
  );
}
