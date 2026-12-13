"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef, type ReactNode } from "react";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * Award-site "iris opens": a disc opens in the middle of an inset panel as it scrolls through the screen
 * and widens until the photograph fills the panel; the words fade up on it at the end.
 * clip-path circle() is Baseline Widely available. Reduced motion: the open photograph.
 */
export function IrisReveal({ image, alt, children }: { image: ImageName; alt: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
  const clip = useTransform(scrollYProgress, [0, 1], ["circle(6% at 50% 50%)", "circle(75% at 50% 50%)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
  const words = useTransform(scrollYProgress, [0.75, 1], [0, 1]);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
      <m.div style={reduce ? undefined : { clipPath: clip }} className="relative">
        <m.div style={reduce ? undefined : { scale }}>
          <Pic name={image} alt={alt} sizes="(min-width: 1280px) 1200px, 100vw" className="aspect-[4/5] w-full object-cover sm:aspect-[16/9]" />
        </m.div>
        {children && (
          <m.div
            style={reduce ? undefined : { opacity: words }}
            className="absolute inset-0 flex items-end bg-[linear-gradient(transparent_40%,rgb(0_0_0/0.65))] p-8 text-white sm:p-12"
          >
            {children}
          </m.div>
        )}
      </m.div>
    </div>
  );
}
