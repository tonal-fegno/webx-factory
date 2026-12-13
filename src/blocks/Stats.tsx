import { Reveal } from "@/ui/Reveal";

/** Key numbers. tiles: bordered grid. inline: large numbers in a row, no boxes. */
export function Stats({ items, variant = "tiles" }: { items: { value: string; label: string }[]; variant?: "tiles" | "inline" }) {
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
