"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef, useState } from "react";
import type { ImageName } from "@/content/images";
import { Eyebrow } from "@/ui/Eyebrow";
import { Pic } from "@/ui/Pic";

export type Chapter = { title: string; body: string; image: ImageName; alt: string };

/**
 * Award-site "pinned chapters": the section holds on screen while 3–4 steps open one at a time on the left
 * and one frame on the right crossfades to each step's picture. Native position: sticky; Motion only picks the step.
 * All step text is always in the DOM. Phones and reduced motion: a plain stacked list with each picture.
 */
export function PinnedChapters({ id, eyebrow, title, items }: { id: string; eyebrow?: string; title: string; items: Chapter[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(items.length - 1, Math.floor(v * items.length))));
  const head = (
    <>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <h2 id={id} className="display text-5xl sm:text-6xl">
        {title}
      </h2>
    </>
  );
  const stacked = (
    <div className={reduce ? "" : "lg:hidden"}>
      <ol className="mt-12 grid gap-12">
        {items.map((it, i) => (
          <li key={it.title}>
            <Pic name={it.image} alt={it.alt} sizes="100vw" className="aspect-[4/3] w-full rounded-[var(--radius-card)] object-cover" />
            <h3 className="display mt-6 text-3xl">
              <span className="mr-3 text-base tabular-nums text-muted">0{i + 1}</span>
              {it.title}
            </h3>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">{it.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <>
      {head}
      {stacked}
      {!reduce && (
        <div ref={ref} className="relative hidden lg:block" style={{ height: `${items.length * 90}vh` }}>
          <div className="sticky top-0 grid h-svh grid-cols-12 items-center gap-12">
            <div className="col-span-5">
              <ol className="grid gap-2">
                {items.map((it, i) => (
                  <li key={it.title} className={`border-l-2 py-3 pl-6 transition-colors duration-500 ${i === active ? "border-accent" : "border-line"}`}>
                    <h3 className={`display text-3xl transition-colors duration-500 ${i === active ? "text-fg" : "text-muted"}`}>{it.title}</h3>
                    <div
                      className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-brand)] ${i === active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <p className="overflow-hidden leading-relaxed text-muted">
                        <span className="block pt-3">{it.body}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative col-span-7 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
              {items.map((it, i) => (
                <div
                  key={it.title}
                  className={`absolute inset-0 transition-[opacity,scale] duration-700 ease-[var(--ease-brand)] ${i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
                >
                  <Pic name={it.image} alt={i === active ? it.alt : ""} sizes="58vw" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
