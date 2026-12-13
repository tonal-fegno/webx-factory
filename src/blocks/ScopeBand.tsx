import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * A full-bleed CinemaScope (2.39:1) still with one subtitle line: a pause between sections.
 * Where scroll-driven animations are supported the still settles from a slight zoom as it enters (progressive enhancement, CSS only).
 */
export function ScopeBand({ image, alt, subtitle }: { image: ImageName; alt: string; subtitle: string }) {
  return (
    <figure className="relative overflow-hidden bg-bg">
      <Pic name={image} alt={alt} sizes="100vw" className="scope-zoom aspect-[4/3] w-full object-cover sm:aspect-[2.39/1]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(transparent_55%,rgb(12_11_10/0.8))]" />
      <figcaption className="absolute inset-x-5 bottom-[8%] text-balance text-center text-[clamp(1.4rem,3vw,2.4rem)] font-semibold text-accent-ink [text-shadow:var(--hero-shadow)]">
        {subtitle}
      </figcaption>
    </figure>
  );
}
