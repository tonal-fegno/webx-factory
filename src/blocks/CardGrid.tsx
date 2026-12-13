import Link from "next/link";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

type Card = { slug: string; name: string; tag?: string; image: ImageName; summary: string; href?: string };

/**
 * Services / programs / products.
 * image-top: photo then text, whole card is a link.
 * overlay:   text over the photo with a gradient; more dramatic, needs strong photos.
 */
export function CardGrid({ items, variant = "image-top", cta = "Learn more" }: { items: Card[]; variant?: "image-top" | "overlay"; cta?: string }) {
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {items.map((c, i) => (
        <Reveal as="li" key={c.slug} delay={i * 0.08}>
          <Link
            href={c.href ?? `#${c.slug}`}
            className={`group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface transition-colors duration-500 hover:border-accent/60 ${
              variant === "overlay" ? "min-h-[28rem] justify-end" : ""
            }`}
          >
            <div className={variant === "overlay" ? "absolute inset-0" : "relative aspect-[4/5] overflow-hidden bg-surface-2"}>
              <Pic
                name={c.image}
                alt=""
                sizes="(min-width: 768px) 33vw, 100vw"
                className={`h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-brand)] group-hover:scale-105 ${variant === "image-top" ? "fade-bottom" : ""}`}
              />
              {variant === "overlay" && <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-transparent" />}
              {c.tag && (
                <span className="absolute left-5 top-5 rounded-[var(--radius-btn)] bg-bg/85 px-3 py-1 text-xs uppercase tracking-[0.2em] text-fg backdrop-blur">
                  {c.tag}
                </span>
              )}
            </div>
            <div className="relative flex flex-1 flex-col p-6 md:p-8">
              <h3 className="display text-4xl">{c.name}</h3>
              <p className="mt-4 flex-1 leading-relaxed text-muted">{c.summary}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em]">
                {cta}
                <span aria-hidden className="text-accent-ink transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
