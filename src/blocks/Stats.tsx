import { Reveal } from "@/ui/Reveal";

/**
 * Key numbers. tiles: bordered grid. inline: large numbers in a row with an accent rule.
 * dot: a trust bar, big values on one baseline with a short label behind an accent dot, no lines (2 cols phone, 4 desktop).
 */
export function Stats({ items, variant = "tiles" }: { items: { value: string; label: string }[]; variant?: "tiles" | "inline" | "dot" }) {
  if (variant === "dot") {
    return (
      <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {items.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.06} className="flex flex-col-reverse">
            <dt className="mt-4 flex items-start gap-2.5 text-sm leading-snug text-muted">
              <span aria-hidden className="mt-[0.4em] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {s.label}
            </dt>
            <dd className="display flex h-12 items-end whitespace-nowrap text-5xl leading-none md:h-[4.5rem] md:text-7xl">{s.value}</dd>
          </Reveal>
        ))}
      </dl>
    );
  }
  if (variant === "inline") {
    return (
      <dl className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        {items.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.06} className="border-l-2 border-accent pl-5">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="display block text-5xl md:text-6xl">{s.value}</span>
              <span className="mt-2 block text-sm text-muted">{s.label}</span>
            </dd>
          </Reveal>
        ))}
      </dl>
    );
  }
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line lg:grid-cols-4">
      {items.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.06} className="bg-bg p-6 md:p-8">
          <dt className="sr-only">{s.label}</dt>
          <dd>
            <span className="display block text-5xl md:text-6xl">{s.value}</span>
            <span className="mt-3 block text-sm text-muted">{s.label}</span>
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
