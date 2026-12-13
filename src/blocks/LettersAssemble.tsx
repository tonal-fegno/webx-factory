"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef } from "react";

// deterministic scatter (same on server and client)
const scatter = (i: number) => {
  const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { x: (r(1) - 0.5) * 240, y: (r(2) - 0.5) * 180, rotate: (r(3) - 0.5) * 70 };
};

/**
 * Award-site "letters assemble": a 2–5 word statement set very large; its letters start scattered and turned
 * and fly into the line one after another as the statement rises through the screen, whole before the middle.
 * Screen readers get the plain sentence. Reduced motion: the sentence in place.
 */
export function LettersAssemble({ id, text }: { id?: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "center 55%"] });
  const letters = [...text];
  return (
    <h2 id={id} ref={ref} className="display text-center text-[clamp(3rem,10vw,9rem)] leading-[0.95]">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {letters.map((ch, i) =>
          ch === " " ? <span key={`s${i}`}> </span> : <Letter key={`l${i}`} ch={ch} i={i} n={letters.length} progress={scrollYProgress} still={!!reduce} />,
        )}
      </span>
    </h2>
  );
}

function Letter({ ch, i, n, progress, still }: { ch: string; i: number; n: number; progress: MotionValue<number>; still: boolean }) {
  const s = scatter(i);
  const start = (i / n) * 0.6;
  const end = start + 0.4;
  const x = useTransform(progress, [start, end], [s.x, 0]);
  const y = useTransform(progress, [start, end], [s.y, 0]);
  const rotate = useTransform(progress, [start, end], [s.rotate, 0]);
  const opacity = useTransform(progress, [start, start + 0.15], [0, 1]);
  return (
    <m.span className="inline-block" style={still ? undefined : { x, y, rotate, opacity }}>
      {ch}
    </m.span>
  );
}
