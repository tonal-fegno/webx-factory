import { Reveal } from "@/ui/Reveal";

type Item = { mark?: string; title: string; body: string };

/**
 * Pillars / benefits / reasons.
 * tiles: 4-up bordered tiles with a big accent mark (a number, a glyph, a kanji, an emoji-free symbol).
 * list:  two-column list with rules; quieter, good for 5+ items.
 */
export function FeatureGrid({ items, variant = "tiles" }: { items: Item[]; variant?: "tiles" | "list" }) {
  if (variant === "list") {
    return (
      <ul className="grid gap-x-12 md:grid-cols-2">
        {items.map((f, i) => (
          <Reveal as="li" key={f.title} delay={(i % 2) * 0.06} className="flex gap-6 border-t border-line py-8">
            {f.mark && <span className="display w-12 shrink-0 text-3xl text-accent-ink">{f.mark}</span>}
            <div>
              <h3 className="text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{f.body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    );
  }
  return (
    <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {items.map((f, i) => (
        <Reveal as="li" key={f.title} delay={i * 0.07} className="group relative bg-bg p-8 pb-10">
          {f.mark && (
            <span aria-hidden className="display block text-6xl text-accent-ink transition-transform duration-500 group-hover:-translate-y-1">
              {f.mark}
            </span>
          )}
          <h3 className="display mt-8 text-3xl">{f.title}</h3>
          <p className="mt-4 leading-relaxed text-muted">{f.body}</p>
        </Reveal>
      ))}
    </ul>
  );
}
