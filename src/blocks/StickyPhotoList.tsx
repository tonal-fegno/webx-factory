"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type StickyPhotoItem = {
  title: string;
  body: string;
  image: ImageName;
  alt: string;
  /** object-position class to keep faces in frame */
  pos?: string;
  /** decorative glyph shown on the photo and beside the number (kanji, symbol); not read out */
  mark?: string;
};

/**
 * Sticky photo + scrolling list (benefits, values, reasons). Desktop: the photo on one side stays put and
 * cross-fades (with a slight settle) to whichever item is in the middle of the screen; the active title is full colour,
 * the others dimmed. The list scrolls normally (nothing pinned or hijacked). Phones: each item shows its own photo.
 * All text is in the DOM from the first paint. Reduced motion: instant swaps.
 */
export function StickyPhotoList({
  items,
  side = "left",
}: {
  items: StickyPhotoItem[];
  side?: "left" | "right";
}) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const li of list.children) io.observe(li);
    return () => io.disconnect();
  }, []);
  const current = items[active];
  return (
    <div className="grid gap-12 md:grid-cols-12 md:gap-16">
      <div
        className={`hidden md:col-span-6 md:block ${side === "right" ? "md:order-2" : ""}`}
      >
        <div className="sticky top-28 aspect-[4/5] max-h-[calc(100vh-9rem)] w-full overflow-hidden rounded-[var(--radius-card)] bg-surface">
          {items.map((item, i) => (
            <div
              key={item.title}
              aria-hidden={i !== active}
              className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
            >
              <Pic
                name={item.image}
                alt={i === active ? item.alt : ""}
                sizes="(min-width: 768px) 45vw, 100vw"
                className={`h-full w-full object-cover ${item.pos ?? "object-center"}`}
              />
            </div>
          ))}
          {current.mark && (
            <span
              aria-hidden
              data-w={current.mark}
              className="display absolute bottom-4 right-6 text-[8rem] leading-none text-fg/90 [text-shadow:0_4px_30px_rgb(0_0_0/0.6)] before:content-[attr(data-w)]"
            />
          )}
        </div>
      </div>
      <ol ref={listRef} className="md:col-span-6">
        {items.map((item, i) => (
          <li
            key={item.title}
            data-i={i}
            className="flex flex-col justify-center py-10 md:min-h-[62vh] md:py-0"
          >
            <div className="mb-8 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] md:hidden">
              <Pic
                name={item.image}
                alt={item.alt}
                sizes="100vw"
                className={`h-full w-full object-cover ${item.pos ?? "object-center"}`}
              />
            </div>
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-muted">
              <span className="text-fg">{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden className="h-px w-10 bg-line" />
              {item.mark && (
                <span
                  aria-hidden
                  data-w={item.mark}
                  className="text-base text-accent-ink before:content-[attr(data-w)]"
                />
              )}
            </p>
            <h3
              className={`display mt-5 text-5xl transition-colors duration-500 md:text-7xl ${i === active ? "text-fg" : "text-fg md:text-fg/45"}`}
            >
              {item.title}
            </h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
              {item.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
