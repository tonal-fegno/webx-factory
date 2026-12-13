"use client";

import { useState } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type PeekRow = { name: string; line: string; image: ImageName; alt: string };

/**
 * A short list beside one photograph that changes to the row under the pointer, in keyboard focus, or tapped
 * (a studio's rooms, a clinic's treatments, a bakery's breads). Rows are buttons (aria-pressed); every row needs its own photo.
 * Works without JS: the first photo shows and every row is readable.
 */
export function PeekList({ items }: { items: PeekRow[] }) {
  const [sel, setSel] = useState(0);
  return (
    <div className="grid gap-10 md:grid-cols-12 md:items-center">
      <ul className="md:col-span-6">
        {items.map((it, i) => (
          <li key={it.name}>
            <button
              type="button"
              aria-pressed={i === sel}
              onPointerEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(i)}
              className="group w-full border-b border-line py-5 text-left"
            >
              <span className="display block text-3xl text-muted transition-colors duration-300 group-hover:text-fg group-aria-pressed:text-fg sm:text-4xl">
                <span
                  aria-hidden
                  className="mr-3 inline-block w-0 overflow-hidden align-middle text-accent-ink transition-[width] duration-300 group-aria-pressed:w-[1em]"
                >
                  →
                </span>
                {it.name}
              </span>
              <span className="mt-1 block text-sm text-muted">{it.line}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-surface-2 md:col-span-6">
        {items.map((it, i) => (
          <div
            key={it.name}
            className={`${i === 0 ? "relative" : "absolute inset-0"} transition-opacity duration-500 ${i === sel ? "opacity-100" : "opacity-0"}`}
          >
            <Pic name={it.image} alt={i === sel ? it.alt : ""} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/5] w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}
