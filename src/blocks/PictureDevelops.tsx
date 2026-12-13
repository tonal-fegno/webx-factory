"use client";

import { m } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * Award-site "picture develops": one large photograph comes up like a print in the developer tray the first time
 * it is on screen: a faint grey print, then its darks, then its colour. Once. Reduced motion: the photograph as is.
 */
export function PictureDevelops({ image, alt, caption, ratio = "aspect-[16/9]" }: { image: ImageName; alt: string; caption?: string; ratio?: string }) {
  const reduce = useReduced();
  return (
    <figure>
      <m.div
        className="overflow-hidden rounded-[var(--radius-card)] bg-surface-2"
        initial={reduce ? false : { filter: "grayscale(1) contrast(0.45) brightness(1.5)", opacity: 0.6 }}
        whileInView={{ filter: "grayscale(0) contrast(1) brightness(1)", opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 2.4, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <Pic name={image} alt={alt} sizes="(min-width: 1280px) 1200px, 100vw" className={`${ratio} w-full object-cover`} />
      </m.div>
      {caption && <figcaption className="mt-4 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}
