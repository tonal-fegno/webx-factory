"use client";

import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import type { ImageName } from "@/content/images";
import { EASE } from "@/lib/motion";
import { Pic } from "@/ui/Pic";
import { Button } from "@/ui/Button";

export type HeroProps = {
  /**
   * spotlight: cut-out photo (transparent PNG) standing in front of an accent circle, big stacked headline. Most "designed" look.
   * split:     text left, framed photo right. Calm, works with any normal photo.
   * center:    centred headline over a full-bleed photo with a dark overlay. Good for venues, food, travel.
   */
  variant?: "spotlight" | "split" | "center";
  eyebrow?: string;
  /** Headline split into lines; each line slides up in turn. */
  lines: string[];
  /** Index of a line to render as outline text (spotlight only, desktop). */
  outlineLine?: number;
  lead?: string;
  image: ImageName;
  imageAlt: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  /** Faint vertical word on the left (brand motif). */
  watermark?: string;
};

function Line({ children, delay, className = "" }: { children: ReactNode; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <m.span
        className={`block ${className}`}
        initial={reduce ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </m.span>
    </span>
  );
}

function Copy({ eyebrow, lines, outlineLine, lead, primary, secondary, center, outline }: HeroProps & { center?: boolean; outline?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <>
      {eyebrow && (
        <m.p
          className={`eyebrow mb-6 hidden items-center gap-3 text-fg/80 sm:flex ${center ? "justify-center" : ""}`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <span aria-hidden className="inline-block h-px w-8 bg-accent" />
          {eyebrow}
        </m.p>
      )}
      <h1 id="hero-title" className="display text-[clamp(3.2rem,8.4vw,8rem)] [filter:drop-shadow(var(--hero-shadow))]">
        {lines.map((l, i) => (
          <Line
            key={l}
            delay={0.15 + i * 0.1}
            className={outline && i === outlineLine ? "md:text-transparent md:[-webkit-text-stroke:2px_var(--color-fg)]" : ""}
          >
            {l}
          </Line>
        ))}
      </h1>
      <m.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25 + lines.length * 0.1, ease: EASE }}
      >
        {lead && <p className={`mt-8 max-w-md text-lg leading-relaxed text-fg/85 ${center ? "mx-auto" : ""}`}>{lead}</p>}
        <div className={`mt-10 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
          <Button href={primary.href}>{primary.label}</Button>
          {secondary && (
            <Button href={secondary.href} variant="ghost">
              {secondary.label}
            </Button>
          )}
        </div>
      </m.div>
    </>
  );
}

export function Hero(props: HeroProps) {
  const { variant = "spotlight", image, imageAlt, watermark } = props;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);

  if (variant === "center") {
    return (
      <section aria-labelledby="hero-title" ref={ref} className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 text-center">
        <m.div style={{ y: photoY }} className="absolute inset-0 -z-20">
          <Pic name={image} alt={imageAlt} sizes="100vw" priority className="h-full w-full object-cover" />
        </m.div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-bg/70" />
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Copy {...props} center />
        </div>
      </section>
    );
  }

  if (variant === "split") {
    return (
      <section aria-labelledby="hero-title" ref={ref} className="relative isolate overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Copy {...props} />
          </div>
          <m.div
            className="relative lg:col-span-5"
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <span aria-hidden className="absolute -inset-3 -z-10 translate-x-6 translate-y-6 rounded-[var(--radius-card)] bg-accent" />
            <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
              <Pic name={image} alt={imageAlt} sizes="(min-width: 1024px) 40vw, 92vw" priority className="aspect-[4/5] h-full w-full object-cover" />
            </div>
          </m.div>
        </div>
      </section>
    );
  }

  // spotlight
  return (
    <section aria-labelledby="hero-title" ref={ref} className="grain relative isolate flex min-h-[100svh] items-end overflow-hidden pb-14 pt-28 md:items-center md:pb-0">
      <m.div
        aria-hidden
        className="absolute right-[-30vw] top-[12svh] -z-10 aspect-square w-[95vw] rounded-full bg-accent md:right-[-6vw] md:top-1/2 md:w-[52vw] md:-translate-y-1/2"
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      />
      <m.div
        style={{ y: photoY }}
        className="pointer-events-none absolute right-[-14vw] top-[9svh] -z-10 w-[88vw] max-w-[560px] md:bottom-0 md:right-[4vw] md:top-auto md:w-[40vw] md:max-w-[600px]"
      >
        <Pic name={image} alt={imageAlt} sizes="(min-width: 768px) 40vw, 88vw" priority className="h-auto w-full drop-shadow-[0_40px_60px_rgb(0_0_0/0.45)]" />
      </m.div>
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display vertical absolute left-5 top-28 -z-10 hidden text-[7rem] text-fg/[0.06] before:content-[attr(data-w)] sm:left-8 lg:block xl:text-[9rem]"
        />
      )}
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className={`max-w-4xl ${watermark ? "lg:pl-32 xl:pl-40" : ""}`}>
          <Copy {...props} outline />
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-bg from-55% via-bg/80 to-transparent md:h-1/3 md:from-0%" />
    </section>
  );
}
