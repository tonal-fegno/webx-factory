import { Reveal } from "@/ui/Reveal";

/**
 * Dated moments in order on one rail: a history, releases, a project's phases. 3–6 items, real dates only.
 * Desktop: horizontal rail with dots; phones: a vertical rail.
 */
export function TimelineRail({ items }: { items: { date: string; title: string; body: string }[] }) {
  return (
    <ol className="relative grid gap-10 border-l border-line pl-8 md:grid-flow-col md:auto-cols-fr md:gap-8 md:border-l-0 md:border-t md:pl-0 md:pt-10">
      {items.map((it, i) => (
        <Reveal as="li" key={it.date + it.title} delay={i * 0.06} className="relative">
          <span
            aria-hidden
            className="absolute -left-[calc(2rem+5px)] top-1.5 size-2.5 rounded-full bg-accent ring-4 ring-bg md:-top-[calc(2.5rem+5px)] md:left-0"
          />
          <p className="text-sm font-semibold tabular-nums text-accent-ink">{it.date}</p>
          <h3 className="display mt-3 text-2xl">{it.title}</h3>
          <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
        </Reveal>
      ))}
    </ol>
  );
}
