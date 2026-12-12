import { Reveal } from "@/ui/Reveal";

type T = { quote: string; name: string; context?: string };

/** Real quotes only (with the client's permission). Renders nothing when empty. */
export function Testimonials({ items, variant = "grid" }: { items: T[]; variant?: "grid" | "feature" }) {
  if (!items.length) return null;
  if (variant === "feature") {
    const t = items[0];
    return (
      <Reveal as="figure" className="mx-auto max-w-4xl text-center">
        <span aria-hidden className="display block text-8xl leading-none text-accent-ink">“</span>
        <blockquote className="display mt-2 text-4xl sm:text-5xl">{t.quote}</blockquote>
        <figcaption className="mt-8 text-muted">
          <span className="font-semibold text-fg">{t.name}</span>
          {t.context && <> · {t.context}</>}
        </figcaption>
      </Reveal>
    );
  }
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {items.map((t, i) => (
        <Reveal as="li" key={t.name + i} delay={i * 0.06}>
          <figure className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-8">
            <blockquote className="flex-1 text-lg leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className="mt-6 text-sm text-muted">
              <span className="font-semibold text-fg">{t.name}</span>
              {t.context && <> · {t.context}</>}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  );
}
