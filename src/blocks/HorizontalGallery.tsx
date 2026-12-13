"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useEffect, useRef, useState } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type HItem = { image: ImageName; alt: string; title: string; meta?: string };

/**
 * Award-site horizontal scroll: the section pins and its row of large frames slides sideways as you scroll down
 * (projects, rooms, collections, films). Desktop only. Phones and reduced motion get a native swipe row
 * with scroll-snap (no pinning, no JS movement).
 */
export function HorizontalGallery({ id, title, items }: { id: string; title: string; items: HItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const reduce = useReduced();
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const card = (it: HItem, wide: boolean) => (
    <li key={it.title} className={`shrink-0 snap-start ${wide ? "w-[42vw]" : "w-[80vw] sm:w-[60vw]"}`}>
      <figure>
        <div className="group overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
          <Pic
            name={it.image}
            alt={it.alt}
            sizes={wide ? "42vw" : "80vw"}
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] group-hover:scale-[1.04]"
          />
        </div>
        <figcaption className="mt-4 flex items-baseline justify-between gap-4">
          <span className="display text-2xl sm:text-3xl">{it.title}</span>
          {it.meta && <span className="text-sm text-muted">{it.meta}</span>}
        </figcaption>
      </figure>
    </li>
  );
  const heading = (
    <h2 id={id} className="display text-5xl sm:text-6xl">
      {title}
    </h2>
  );
  return (
    <>
      <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${reduce ? "" : "lg:hidden"}`}>
        {heading}
        <div
          role="region"
          aria-label={`${title} (swipe)`}
          tabIndex={0}
          className="-mx-5 mt-10 overflow-x-auto px-5 pb-4 focus-visible:outline-2 focus-visible:outline-accent sm:-mx-8 sm:px-8"
        >
          <ul className="flex snap-x snap-mandatory gap-5">{items.map((it) => card(it, false))}</ul>
        </div>
      </div>
      {!reduce && (
        <div ref={ref} className="relative hidden lg:block" style={{ height: `calc(100svh + ${dist}px)` }}>
          <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
            <div className="mx-auto mb-10 w-full max-w-7xl px-8">{heading}</div>
            <m.ul ref={track} style={{ x }} className="flex gap-8 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-8">
              {items.map((it) => card(it, true))}
            </m.ul>
          </div>
        </div>
      )}
    </>
  );
}
