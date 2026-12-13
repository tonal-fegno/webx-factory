import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/** Bento gallery: first image large (2x2), second tall, rest small. Works with 3 to 6 images. */
export function Gallery({ items }: { items: { image: ImageName; alt: string }[] }) {
  const shape = ["col-span-2 row-span-2", "row-span-2", "", "", "", ""];
  const sizes = ["(min-width: 768px) 50vw, 100vw", "(min-width: 768px) 25vw, 50vw"];
  return (
    <div className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4">
      {items.slice(0, 6).map((g, i) => (
        <Reveal key={g.image} delay={i * 0.05} className={`overflow-hidden rounded-[var(--radius-card)] bg-surface-2 ${shape[i]}`}>
          <Pic name={g.image} alt={g.alt} sizes={sizes[i] ?? sizes[1]} className="h-full w-full object-cover" />
        </Reveal>
      ))}
    </div>
  );
}
