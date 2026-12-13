import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type StackItem = { title: string; body: string; image: ImageName; alt: string; tag?: string };

/**
 * Award-site stacking cards: each card sticks near the top and the next one slides over it, leaving a sliver of
 * the cards before it. Pure CSS (position: sticky), no JavaScript. Good for services, programmes, case studies.
 */
export function StackCards({ items }: { items: StackItem[] }) {
  return (
    <ol className="grid gap-8">
      {items.map((it, i) => (
        <li key={it.title} className="sticky" style={{ top: `calc(6rem + ${i * 1.25}rem)` }}>
          <article className="grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[0_-20px_40px_-30px_rgb(0_0_0/0.6)] md:grid-cols-2">
            <div className="flex flex-col p-8 md:p-12">
              <p className="text-sm tabular-nums text-muted">
                0{i + 1}
                {it.tag && <span className="ml-3 text-accent-ink">{it.tag}</span>}
              </p>
              <h3 className="display mt-6 text-4xl md:text-5xl">{it.title}</h3>
              <p className="mt-5 max-w-md leading-relaxed text-muted">{it.body}</p>
            </div>
            <Pic
              name={it.image}
              alt={it.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-[4/3] h-full w-full object-cover md:aspect-auto md:min-h-[26rem]"
            />
          </article>
        </li>
      ))}
    </ol>
  );
}
