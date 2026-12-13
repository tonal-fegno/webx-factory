"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type RevealRow = { title: string; meta?: string; href?: string; image: ImageName };

/**
 * Award-site hover reveal list: big text rows (projects, services, menu, programmes); on a mouse, the row's picture
 * floats beside the pointer while you hover. Touch screens show a small thumbnail in each row instead.
 * The pictures are decorative (the row text says it all).
 */
export function HoverRevealList({ items }: { items: RevealRow[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current || !float.current) return;
    const r = ref.current.getBoundingClientRect();
    float.current.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => setHover(null)} className="relative">
      <ul className="border-t border-line">
        {items.map((it, i) => {
          const inner = (
            <>
              <span className="size-14 shrink-0 overflow-hidden rounded-[calc(var(--radius-card)/2)] [@media(hover:hover)]:hidden">
                <Pic name={it.image} alt="" sizes="56px" className="h-full w-full object-cover" />
              </span>
              <span className="display flex-1 text-3xl transition-transform duration-500 ease-[var(--ease-brand)] group-hover:translate-x-3 sm:text-5xl">
                {it.title}
              </span>
              {it.meta && <span className="text-sm text-muted">{it.meta}</span>}
            </>
          );
          const cls = "group flex items-center gap-5 border-b border-line py-6 transition-colors hover:text-accent-ink";
          return (
            <li key={it.title} onPointerEnter={() => setHover(i)}>
              {it.href ? (
                <a href={it.href} className={cls}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div
        ref={float}
        aria-hidden
        className={`pointer-events-none absolute left-0 top-0 hidden w-72 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[var(--radius-card)] shadow-2xl transition-[opacity,scale] duration-300 ease-[var(--ease-brand)] [@media(hover:hover)]:block ${hover === null ? "scale-90 opacity-0" : "scale-100 opacity-100"}`}
      >
        {items.map((it, i) => (
          <div key={it.title} className={i === hover ? "block" : "hidden"}>
            <Pic name={it.image} alt="" sizes="288px" className="aspect-[4/5] w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}
