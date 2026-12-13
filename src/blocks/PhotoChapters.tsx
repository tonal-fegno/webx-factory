"use client";

import { m, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef, useState } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type PhotoChapter = { title: string; body: string; image: ImageName; alt: string };

/**
 * Award-site "photo chapters": a short story in 3–5 full-width photographs. The section holds on screen and each
 * photograph is uncovered by the next from its foot upward (clip-path), settling from a slight zoom, while a panel
 * shows the current chapter. Phones and reduced motion: stacked photographs with their text.
 */
export function PhotoChapters({ id, title, items }: { id: string; title: string; items: PhotoChapter[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = items.length;
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.round(v * (n - 1)))));
  return (
    <>
      <h2 id={id} className="display mx-auto max-w-7xl px-5 pb-10 text-5xl sm:px-8 sm:text-6xl">
        {title}
      </h2>
      <ol className={`mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 ${reduce ? "" : "md:hidden"}`}>
        {items.map((it) => (
          <li key={it.title}>
            <Pic name={it.image} alt={it.alt} sizes="100vw" className="aspect-[4/5] w-full rounded-[var(--radius-card)] object-cover" />
            <h3 className="display mt-5 text-3xl">{it.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
          </li>
        ))}
      </ol>
      {!reduce && (
        <div ref={ref} className="relative hidden md:block" style={{ height: `${n * 100}vh` }}>
          <div className="sticky top-0 h-svh overflow-hidden">
            {items.map((it, i) => (
              <Layer key={it.title} index={i} count={n} progress={scrollYProgress}>
                <Pic name={it.image} alt={i === active ? it.alt : ""} sizes="100vw" className="h-full w-full object-cover" />
              </Layer>
            ))}
            <div className="absolute bottom-8 left-8 max-w-md rounded-[var(--radius-card)] bg-bg/90 p-8 backdrop-blur" aria-live="polite">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                {active + 1} / {n}
              </p>
              <h3 className="display mt-3 text-4xl">{items[active].title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{items[active].body}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Layer({ index, count, progress, children }: { index: number; count: number; progress: MotionValue<number>; children: React.ReactNode }) {
  const start = (index - 1) / (count - 1);
  const end = index / (count - 1);
  const clip = useTransform(progress, [start, end], ["inset(100% 0 0 0)", "inset(0% 0 0 0)"]);
  const scale = useTransform(progress, [start, end + 0.15], [1.12, 1]);
  return (
    <m.div className="absolute inset-0" style={index === 0 ? undefined : { clipPath: clip }}>
      <m.div className="h-full w-full" style={{ scale: index === 0 ? 1 : scale }}>
        {children}
      </m.div>
    </m.div>
  );
}
