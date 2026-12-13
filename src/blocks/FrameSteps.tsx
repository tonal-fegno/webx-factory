import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/**
 * "How it works" told as film frames: each step is a still with its line set as a subtitle on the frame.
 * Pairs with FrameHero (same subtitle treatment). 2–4 steps.
 */
export function FrameSteps({ items }: { items: { image: ImageName; alt: string; step: string; subtitle: string }[] }) {
  return (
    <ol className="grid gap-10 md:grid-cols-3 md:gap-6">
      {items.map((it, i) => (
        <Reveal as="li" key={it.step} delay={i * 0.08}>
          <figure>
            <div className="group relative overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
              <Pic
                name={it.image}
                alt={it.alt}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] group-hover:scale-[1.04]"
              />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(transparent_45%,rgb(12_11_10/0.85))]" />
              <p className="absolute inset-x-4 bottom-4 text-balance text-center font-semibold leading-snug text-accent-ink [text-shadow:var(--hero-shadow)]">{it.subtitle}</p>
            </div>
            <figcaption className="mt-5 flex items-baseline gap-4">
              <span className="text-sm tabular-nums text-muted">0{i + 1}</span>
              <span className="display text-3xl">{it.step}</span>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ol>
  );
}
