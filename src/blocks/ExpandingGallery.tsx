import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * Award-site expanding panels: a row of tall photo strips; the one under the pointer widens
 * and shows its caption (captions stay in the DOM for screen readers). Pure CSS (flex-grow transition, :hover). Phones: stacked cards with captions.
 */
export function ExpandingGallery({ items }: { items: { image: ImageName; alt: string; title: string; meta?: string }[] }) {
  return (
    <ul className="grid gap-4 md:flex md:h-[34rem] md:gap-3">
      {items.map((it) => (
        <li
          key={it.title}
          className="group relative overflow-hidden rounded-[var(--radius-card)] bg-surface-2 transition-[flex-grow] duration-700 ease-[var(--ease-brand)] md:flex-1 md:hover:flex-[4]"
        >
          <Pic name={it.image} alt={it.alt} sizes="(min-width: 768px) 60vw, 100vw" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgb(0_0_0/0.7))] p-6 text-white transition-opacity duration-500 md:opacity-0 md:group-hover:opacity-100">
            <p className="display text-3xl">{it.title}</p>
            {it.meta && <p className="mt-1 text-sm text-white/85">{it.meta}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
