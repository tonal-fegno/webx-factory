import Link from "next/link";
import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

export type PhotoCard = {
  title: string;
  body: string;
  image: ImageName;
  href: string;
  cta: string;
  /** object-position class to keep faces in frame, e.g. "object-[50%_30%]" */
  pos?: string;
  /** decorative glyph in the corner (kanji, monogram); not read out */
  mark?: string;
};

/**
 * Two (or three) tall full-bleed photo cards; the whole card is one link.
 * Every photo gets the same treatment (black and white + dark fade, colour and a slow 4% zoom on hover)
 * so photos from different shoots sit together. Mouse devices only go grey; touch shows colour.
 * Use for 2–3 programmes, services or products with real photos.
 */
export function PhotoCards({ items }: { items: PhotoCard[] }) {
  const count = String(items.length).padStart(2, "0");
  return (
    <ul
      className={`grid gap-6 ${items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}
    >
      {items.map((c, i) => (
        <Reveal as="li" key={c.href} delay={i * 0.08}>
          <Link
            href={c.href}
            className="group relative flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-surface sm:aspect-[5/4] sm:min-h-0 md:aspect-[4/5] lg:aspect-[5/6]"
          >
            <Pic
              name={c.image}
              alt=""
              sizes={
                items.length === 3
                  ? "(min-width: 768px) 33vw, 100vw"
                  : "(min-width: 768px) 50vw, 100vw"
              }
              className={`absolute inset-0 h-full w-full transform-gpu object-cover ${c.pos ?? "object-center"} transition-[transform,filter] duration-[1600ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04] pointer-fine:grayscale pointer-fine:group-hover:grayscale-0 pointer-fine:group-focus-visible:grayscale-0 motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-bg/10"
            />
            <span
              aria-hidden
              className="absolute left-6 top-6 text-xs font-semibold tracking-[0.2em] text-fg/70 md:left-10 md:top-10"
            >
              {String(i + 1).padStart(2, "0")} / {count}
            </span>
            {c.mark && (
              <span
                aria-hidden
                data-w={c.mark}
                className="display absolute right-6 top-6 text-5xl text-accent-ink md:right-10 md:top-10 md:text-6xl before:content-[attr(data-w)]"
              />
            )}
            <div className="relative p-6 md:p-10">
              <h3 className="display text-5xl md:text-6xl">{c.title}</h3>
              <p className="mt-4 max-w-md leading-relaxed text-fg/80">
                {c.body}
              </p>
              <span className="mt-8 inline-flex items-center gap-3 self-start whitespace-nowrap rounded-[var(--radius-btn)] bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent transition-colors group-hover:bg-fg group-hover:text-bg sm:text-sm">
                {c.cta}
                <span
                  aria-hidden
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
