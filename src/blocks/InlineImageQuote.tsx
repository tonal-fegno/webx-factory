import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

export type QuotePart = string | { image: ImageName; alt?: string };

/**
 * A short manifesto set very large, with small photographs set inside the sentence like words.
 * Photos are decorative (alt="") unless an alt is given; the sentence must read fine without them.
 */
export function InlineImageQuote({ id, eyebrow, parts, by }: { id: string; eyebrow?: string; parts: QuotePart[]; by?: string }) {
  return (
    <Reveal>
      {eyebrow && (
        <p id={id} className="mb-8 text-sm font-semibold uppercase tracking-[0.2em] text-accent-ink">
          {eyebrow}
        </p>
      )}
      <p className="display text-[clamp(2.2rem,5vw,4.6rem)] leading-[1.08]">
        {parts.map((p) =>
          typeof p === "string" ? (
            <span key={p}>{p}</span>
          ) : (
            <span key={p.image} className="mx-[0.12em] inline-block h-[0.8em] w-[1.7em] translate-y-[0.08em] overflow-hidden rounded-full align-baseline">
              <Pic name={p.image} alt={p.alt ?? ""} sizes="160px" className="h-full w-full object-cover" />
            </span>
          ),
        )}
      </p>
      {by && <p className="mt-8 text-muted">{by}</p>}
    </Reveal>
  );
}
