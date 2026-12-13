"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef } from "react";

/**
 * Award-site "statement lights up": one large statement rests in muted ink and turns to full ink word by word
 * as it crosses the middle of the screen (accent words turn to the accent). Runs back on the way up.
 * The readable text is the muted layer (passes contrast); the lit layer is decorative. Reduced motion: all lit.
 */
export function WordHighlight({ text, accent = [], className = "" }: { text: string; accent?: string[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 45%"] });
  const words = text.split(" ");
  const keyed = words.map((w, i) => ({ w, i, k: `${w}~${words.slice(0, i).filter((x) => x === w).length}` }));
  const isAccent = (w: string) => accent.includes(w.replace(/[.,;:!?]/g, ""));
  return (
    <p ref={ref} className={`display text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.1] text-muted ${className}`}>
      {keyed.map(({ w, k, i }) => (
        <Word key={k} word={w} accent={isAccent(w)} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} lit={!!reduce} />
      ))}
    </p>
  );
}

function Word({ word, accent, progress, range, lit }: { word: string; accent: boolean; progress: MotionValue<number>; range: [number, number]; lit: boolean }) {
  // colour moves from muted to ink (or accent): every in-between colour still passes contrast
  const to = accent ? "var(--color-accent-ink)" : "var(--color-fg)";
  const t = useTransform(progress, range, [0, 100], { clamp: true });
  const color = useTransform(t, (v: number) => `color-mix(in srgb, ${to} ${Math.round(v)}%, var(--color-muted))`);
  return <m.span style={{ color: lit ? to : color }}>{word} </m.span>;
}
