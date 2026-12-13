import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  CounterRoll,
  ExpandingGallery,
  GiantTypePass,
  HorizontalGallery,
  HoverRevealList,
  IrisReveal,
  LettersAssemble,
  PhotoChapters,
  PictureDevelops,
  PinnedChapters,
  SpotlightPanel,
  StackCards,
  WordHighlight,
} from "@/blocks";
import { Section } from "@/ui/Section";

// Catalogue of the scroll and motion blocks ("moments"), harvested from award sites. Sample content only.
// Rule: one or two moments per page (never three), in different sections. See docs/blocks.md.
export const metadata: Metadata = { title: "Motion blocks", robots: { index: false, follow: false } };

function Label({ name, note }: { name: string; note: string }) {
  return (
    <div className="sticky top-18 z-30 border-y border-accent/40 bg-bg/95 px-5 py-2 font-mono text-xs text-accent-ink backdrop-blur sm:px-8">
      &lt;{name} /&gt; <span className="text-muted">{note}</span>
    </div>
  );
}

const body = "Sample text. Two short sentences that say what happens in this step, in the client's own words.";

export default function MotionBlocks(): ReactNode {
  return (
    <>
      <section aria-labelledby="mb-title" className="mx-auto max-w-7xl px-5 pb-16 pt-36 sm:px-8">
        <h1 id="mb-title" className="display text-6xl sm:text-8xl">
          Motion blocks
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Scroll, hover and reveal sections from award sites, rebuilt as blocks. Use one or two per page, never three.
        </p>
      </section>

      <Label name="WordHighlight" note="statement lights up word by word · any page" />
      <Section labelledBy="wh">
        <p id="wh" className="eyebrow mb-8">
          Statement
        </p>
        <WordHighlight
          text="We keep it small on purpose: one room, eight people, and a coach who knows your name by the second class."
          accent={["small", "name"]}
        />
      </Section>

      <Label name="PinnedChapters" note="section holds, steps open, frame crossfades · how it works" />
      <Section labelledBy="pc">
        <PinnedChapters
          id="pc"
          eyebrow="How it works"
          title="Three steps, one frame"
          items={[
            { title: "Book", body, image: "gallery-1", alt: "" },
            { title: "Arrive", body, image: "gallery-2", alt: "" },
            { title: "Stay", body, image: "gallery-3", alt: "" },
          ]}
        />
      </Section>

      <Label name="PhotoChapters" note="full-width photos uncover each other · a place's story" />
      <section aria-labelledby="phc" className="py-24">
        <PhotoChapters
          id="phc"
          title="A day at the shop"
          items={[
            { title: "Six in the morning", body, image: "hero-photo", alt: "" },
            { title: "Doors open", body, image: "about", alt: "" },
            { title: "Last tray", body, image: "gallery-4", alt: "" },
          ]}
        />
      </section>

      <Label name="PictureDevelops" note="photo develops like a print, once" />
      <Section labelledBy="pd">
        <h2 id="pd" className="sr-only">
          Picture develops
        </h2>
        <PictureDevelops image="about" alt="" caption="One large photograph per page." />
      </Section>

      <Label name="CounterRoll" note="real figures roll like an odometer, once" />
      <Section labelledBy="cr">
        <h2 id="cr" className="sr-only">
          Counter roll
        </h2>
        <CounterRoll
          items={[
            { value: "300+", label: "Sample figure" },
            { value: "1,999", label: "Sample price" },
            { value: "24", label: "Sample count" },
            { value: "7", label: "Sample days" },
          ]}
        />
      </Section>

      <Label name="IrisReveal" note="a disc opens into the photograph" />
      <Section labelledBy="ir">
        <IrisReveal image="hero-photo" alt="">
          <h2 id="ir" className="display max-w-xl text-5xl">
            The words arrive once the picture is open.
          </h2>
        </IrisReveal>
      </Section>

      <Label name="GiantTypePass" note="photo through huge letters, drifts on scroll" />
      <section aria-labelledby="gt" className="overflow-hidden py-24">
        <GiantTypePass id="gt" words="Kochi" image="hero-photo" />
      </section>

      <Label name="LettersAssemble" note="letters fly into place · tech, gaming, bold brands" />
      <Section labelledBy="la">
        <LettersAssemble id="la" text="Made to move" />
      </Section>

      <Label name="SpotlightPanel" note="pointer light + dot grid · tech and software" />
      <Section labelledBy="sp">
        <SpotlightPanel className="p-10 sm:p-16">
          <h2 id="sp" className="display max-w-2xl text-5xl">
            Move the pointer over this panel.
          </h2>
          <p className="mt-4 max-w-xl text-muted">Put a product frame or the hero inside it.</p>
        </SpotlightPanel>
      </Section>

      <Label name="HorizontalGallery" note="pins and slides sideways · work, rooms, collections" />
      <section aria-labelledby="hg" className="py-24">
        <HorizontalGallery
          id="hg"
          title="Sideways through the work"
          items={[
            { image: "gallery-1", alt: "", title: "Project one", meta: "2026" },
            { image: "gallery-2", alt: "", title: "Project two", meta: "2026" },
            { image: "gallery-3", alt: "", title: "Project three", meta: "2025" },
            { image: "gallery-4", alt: "", title: "Project four", meta: "2025" },
            { image: "about", alt: "", title: "Project five", meta: "2024" },
          ]}
        />
      </section>

      <Label name="StackCards" note="sticky cards stack, CSS only · services, programmes" />
      <Section labelledBy="sc">
        <h2 id="sc" className="display mb-12 text-5xl">
          Cards that stack
        </h2>
        <StackCards
          items={[
            { title: "First service", body, image: "service-1", alt: "", tag: "Popular" },
            { title: "Second service", body, image: "service-2", alt: "" },
            { title: "Third service", body, image: "service-3", alt: "" },
          ]}
        />
      </Section>

      <Label name="HoverRevealList" note="big rows, picture follows the pointer" />
      <Section labelledBy="hr">
        <h2 id="hr" className="display mb-12 text-5xl">
          Hover a row
        </h2>
        <HoverRevealList
          items={[
            { title: "Row one", meta: "Category", image: "team-1" },
            { title: "Row two", meta: "Category", image: "team-2" },
            { title: "Row three", meta: "Category", image: "team-3" },
            { title: "Row four", meta: "Category", image: "team-4" },
          ]}
        />
      </Section>

      <Label name="ExpandingGallery" note="hovered strip widens, CSS only" />
      <Section labelledBy="eg">
        <h2 id="eg" className="display mb-12 text-5xl">
          Strips that open
        </h2>
        <ExpandingGallery
          items={[
            { image: "gallery-1", alt: "", title: "One", meta: "Caption" },
            { image: "gallery-2", alt: "", title: "Two", meta: "Caption" },
            { image: "gallery-3", alt: "", title: "Three", meta: "Caption" },
            { image: "gallery-4", alt: "", title: "Four", meta: "Caption" },
          ]}
        />
      </Section>
    </>
  );
}
