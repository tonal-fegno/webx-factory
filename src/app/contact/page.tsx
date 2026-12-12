import type { Metadata } from "next";
import { ContactDetails, ContactForm, PageHero } from "@/blocks";
import { Section } from "@/ui/Section";
import { SERVICES } from "@/content/site";
import { pageMeta } from "@/lib/jsonld";

export const metadata: Metadata = pageMeta("/contact/", "Contact", "Book a visit or ask a question. We reply within one business day.");

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk" lead="Book a first visit or ask us anything. We reply within one business day." />
      <Section labelledBy="enquire-title" border>
        <div className="grid gap-16 lg:grid-cols-12">
          <div id="enquire" className="scroll-mt-28 lg:col-span-7">
            <h2 id="enquire-title" className="display mb-10 text-5xl">Send a message</h2>
            <ContactForm topics={SERVICES.map((s) => s.name)} topicLabel="Interested in" subject="Booking enquiry" />
          </div>
          <div className="lg:col-span-5">
            <h2 className="display mb-10 text-5xl">Find us</h2>
            <ContactDetails />
          </div>
        </div>
      </Section>
    </>
  );
}
