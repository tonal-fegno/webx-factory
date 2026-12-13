"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useReduced } from "@/lib/useReduced";
import { useRef } from "react";
import { IMAGES, type ImageName } from "@/content/images";

/**
 * Award-site "giant type": 1–3 words set edge to edge with a photograph showing through the letters;
 * the photograph drifts upward through the type as the section crosses the screen.
 * Text is real text (accessible). Where background-clip: text is unsupported, the words show in plain ink.
 */
export function GiantTypePass({ id, words, image }: { id?: string; words: string; image: ImageName }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const pos = useTransform(scrollYProgress, [0, 1], ["50% 85%", "50% 15%"]);
  const img = IMAGES[image];
  const src = `/img/${image}-${img.widths[img.widths.length - 1]}.webp`;
  return (
    <m.h2
      id={id}
      ref={ref}
      className="giant-type display text-center text-[clamp(4rem,17vw,16rem)] leading-[0.85] tracking-[-0.03em]"
      style={{ "--giant-img": `url(${src})`, backgroundPosition: reduce ? "50% 50%" : pos } as React.CSSProperties}
    >
      {words}
    </m.h2>
  );
}
