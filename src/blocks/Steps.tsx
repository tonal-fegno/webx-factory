"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Reveal } from "@/ui/Reveal";

type Step = { label: string; title: string; body: string; color?: string };

/**
 * A process or journey.
 * progress: a bar that fills as you scroll, then 4 tiles. Optional per-step colour swatch
 *           (the karate pilot used belt colours). `barGradient` overrides the fill.
 * timeline: vertical line with numbered dots; good for 5+ steps or long text.
 */
export function Steps({ items, variant = "progress", barGradient }: { items: Step[]; variant?: "progress" | "timeline"; barGradient?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useTransform(scrollYProgress, [0, 1], reduce ? ["100%", "100%"] : ["0%", "100%"]);

  if (variant === "timeline") {
    return (
      <div ref={ref}>
      <ol className="relative ml-3 border-l border-line">
        {items.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 0.05} className="relative pb-12 pl-10 last:pb-0">
            <span aria-hidden className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent">
              {i + 1}
            </span>
            <p className="text-sm uppercase tracking-[0.2em] text-accent-ink">{s.label}</p>
            <h3 className="display mt-2 text-3xl">{s.title}</h3>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">{s.body}</p>
          </Reveal>
        ))}
      </ol>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <div aria-hidden className="relative mb-12 h-3 w-full overflow-hidden rounded-full bg-fg/10 md:mb-16">
        <m.div style={{ width: fill, background: barGradient }} className="h-full rounded-full bg-accent" />
      </div>
      <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s, i) => (
          <li key={s.title} className="group relative bg-surface p-8 transition-colors duration-500 hover:bg-surface-2">
            <div className="flex items-center justify-between">
              <span className="text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
              {s.color && <span aria-hidden className="h-2 w-14 rounded-full ring-1 ring-fg/25" style={{ background: s.color }} />}
            </div>
            <h3 className="display mt-10 text-4xl">{s.title}</h3>
            <p className="mt-1 text-sm uppercase tracking-[0.2em] text-accent-ink">{s.label}</p>
            <p className="mt-5 leading-relaxed text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
