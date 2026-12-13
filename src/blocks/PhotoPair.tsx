import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/**
 * Two photographs side by side (inside and out, a detail and the whole, before and after), each with a short caption.
 * A light section between heavier ones. `offset` drops the second photo for a less rigid pair.
 */
export function PhotoPair({ items, offset = true }: { items: [PairItem, PairItem]; offset?: boolean }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-8">
      {items.map((it, i) => (
        <Reveal key={it.image} delay={i * 0.08} className={offset && i === 1 ? "md:mt-24" : ""}>
          <figure>
            <div className="overflow-hidden rounded-[var(--radius-card)]">
              <Pic
                name={it.image}
                alt={it.alt}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] hover:scale-[1.03]"
              />
            </div>
            {it.caption && <figcaption className="mt-4 text-sm text-muted">{it.caption}</figcaption>}
          </figure>
        </Reveal>
      ))}
    </div>
  );
}
type PairItem = { image: ImageName; alt: string; caption?: string };
