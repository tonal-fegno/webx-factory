import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/**
 * Three to five photographs in an editorial grid: one tall lead, the rest stacked. No captions under photos.
 * Hover zooms the photo inside its frame (1.03).
 */
export function PhotoMosaic({ items }: { items: { image: ImageName; alt: string }[] }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  const frame = "overflow-hidden rounded-[var(--radius-card)]";
  const img = "h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] hover:scale-[1.03]";
  return (
    <div className="grid gap-4 md:grid-cols-12 md:gap-6">
      <Reveal className={`${frame} md:col-span-7 md:row-span-2`}>
        <Pic name={lead.image} alt={lead.alt} sizes="(min-width: 768px) 58vw, 100vw" className={`${img} aspect-[4/5] md:aspect-auto`} />
      </Reveal>
      {rest.slice(0, 2).map((p, i) => (
        <Reveal key={p.image} delay={0.08 * (i + 1)} className={`${frame} md:col-span-5`}>
          <Pic name={p.image} alt={p.alt} sizes="(min-width: 768px) 42vw, 100vw" className={`${img} aspect-[4/3]`} />
        </Reveal>
      ))}
    </div>
  );
}
