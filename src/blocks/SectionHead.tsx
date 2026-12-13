import { Reveal } from "@/ui/Reveal";
import { Eyebrow } from "@/ui/Eyebrow";

/**
 * Heading row for a section. `watermark` adds a large faint vertical word (a brand motif,
 * e.g. kanji for a karate school, a monogram, a year). Keep it short.
 */
export function SectionHead({
  id,
  eyebrow,
  title,
  lead,
  watermark,
  align = "split",
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  watermark?: string;
  align?: "split" | "center";
}) {
  if (align === "center") {
    return (
      <Reveal className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
        {eyebrow && <Eyebrow className="mb-4 justify-center">{eyebrow}</Eyebrow>}
        <h2 id={id} className="display text-5xl sm:text-6xl">
          {title}
        </h2>
        {lead && <p className="mt-6 text-lg leading-relaxed text-muted">{lead}</p>}
      </Reveal>
    );
  }
  return (
    <div className="relative mb-12 grid gap-6 md:mb-16 md:grid-cols-12">
      <Reveal className="md:col-span-8">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h2 id={id} className="display text-5xl sm:text-6xl lg:text-7xl">
          {title}
        </h2>
      </Reveal>
      {lead && (
        <Reveal delay={0.1} className="self-end text-lg leading-relaxed text-muted md:col-span-4">
          <p>{lead}</p>
        </Reveal>
      )}
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display vertical pointer-events-none absolute -top-6 right-0 hidden text-7xl text-fg/5 before:content-[attr(data-w)] lg:block"
        />
      )}
    </div>
  );
}
