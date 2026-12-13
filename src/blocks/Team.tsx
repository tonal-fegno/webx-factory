import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/** People: team, instructors, lineage, board. Photos are grayscale until hover (set `color` to disable). */
export function Team({ items, color = false }: { items: { name: string; role: string; note?: string; image: ImageName }[]; color?: boolean }) {
  return (
    <ol className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-6">
      {items.map((p, i) => (
        <Reveal as="li" key={p.name} delay={i * 0.1}>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
              <Pic
                name={p.image}
                alt={`${p.name}, ${p.role}`}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className={`h-full w-full object-cover object-top transition-[filter,transform] duration-700 hover:scale-[1.03] ${color ? "" : "grayscale hover:grayscale-0"}`}
              />
            </div>
            <figcaption className="mt-5">
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-accent-ink sm:text-xs">{p.role}</p>
              <p className="mt-2 text-base font-semibold sm:text-xl">{p.name}</p>
              {p.note && <p className="text-sm text-muted">{p.note}</p>}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ol>
  );
}
