"use client";

import { m, useInView } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef } from "react";

/**
 * Award-site "counter rolls": 2–4 real figures roll once like an odometer when the row comes on screen
 * (the right-most digit turns most). The strips rest on the real figures before and after, so they never read as zeros.
 * Screen readers get the plain figure. Only figures the client gave (never invented outcomes).
 */
export function CounterRoll({ items }: { items: { value: string; label: string }[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReduced();
  return (
    <dl ref={ref} className="grid gap-10 border-y border-line py-12 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <div key={it.label}>
          <dt className="sr-only">{it.label}</dt>
          <dd>
            <span className="sr-only">{it.value}</span>
            <span aria-hidden className="display flex text-[clamp(3rem,6vw,5.5rem)] leading-none tabular-nums">
              {[...it.value].map((ch, i, all) =>
                /\d/.test(ch) && !reduce ? <Digit key={i} digit={Number(ch)} turns={all.length - i} run={inView} /> : <span key={i}>{ch}</span>,
              )}
            </span>
            <span aria-hidden className="mt-3 block text-muted">
              {it.label}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Digit({ digit, turns, run }: { digit: number; turns: number; run: boolean }) {
  // a strip of 0–9 repeated; rests on the real digit both before (one round up) and after the roll
  const rounds = Math.min(turns, 3);
  const strip = Array.from({ length: (rounds + 1) * 10 }, (_, i) => i % 10);
  const end = rounds * 10 + digit;
  return (
    <span className="relative inline-block h-[1em] overflow-hidden">
      <span className="invisible">{digit}</span>
      <m.span
        className="absolute left-0 top-0 flex flex-col"
        initial={{ y: `-${digit}em` }}
        animate={run ? { y: `-${end}em` } : undefined}
        transition={{ duration: 1.2 + rounds * 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {strip.map((d, i) => (
          <span key={i} className="h-[1em]">
            {d}
          </span>
        ))}
      </m.span>
    </span>
  );
}
