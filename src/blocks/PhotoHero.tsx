import type { ImageName } from "@/content/images";
import { Button } from "@/ui/Button";
import { Eyebrow } from "@/ui/Eyebrow";
import { Pic } from "@/ui/Pic";

type Cta = { href: string; label: string };

/**
 * Photo-led hero for place businesses (bakery, cafe, shop): words on the left, one big real photograph on the right,
 * and a small dark "board" card over the photo for the most useful fact (opening hours, today's special).
 * Text never sits on the photo. Above-the-fold text uses animate-rise (no JS wait).
 */
export function PhotoHero({
  eyebrow,
  title,
  accentWords,
  lead,
  primary,
  secondary,
  image,
  imageAlt,
  card,
}: {
  eyebrow?: string;
  title: string;
  /** Last words of the title set in the accent colour and italic (e.g. "before 8."). */
  accentWords?: string;
  lead?: string;
  primary?: Cta;
  secondary?: Cta;
  image: ImageName;
  imageAlt: string;
  card?: { title: string; lines: string[] };
}) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pt-28 md:pt-32">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 sm:px-8 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-12 lg:gap-12 lg:pb-20">
        <div className="lg:col-span-6">
          {eyebrow && <Eyebrow className="animate-rise mb-6">{eyebrow}</Eyebrow>}
          <h1 id="hero-title" className="display animate-rise text-[clamp(3.4rem,7.4vw,7.2rem)] [animation-delay:80ms]">
            {title}
            {accentWords && (
              <>
                {" "}
                <em className="text-accent-ink">{accentWords}</em>
              </>
            )}
          </h1>
          {lead && <p className="animate-rise mt-8 max-w-lg text-lg leading-relaxed text-fg/85 [animation-delay:160ms]">{lead}</p>}
          {(primary || secondary) && (
            <div className="animate-rise mt-10 flex flex-wrap items-center gap-4 [animation-delay:220ms]">
              {primary && <Button href={primary.href}>{primary.label}</Button>}
              {secondary && (
                <Button href={secondary.href} variant="ghost">
                  {secondary.label}
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="relative lg:col-span-6">
          <div className="overflow-hidden rounded-[var(--radius-card)]">
            <Pic
              name={image}
              alt={imageAlt}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] hover:scale-[1.03] sm:aspect-[5/4] lg:aspect-square"
            />
          </div>
          {card && (
            <div className="absolute -bottom-6 left-4 max-w-[17rem] rotate-[-1.5deg] rounded-[var(--radius-card)] bg-fg p-5 text-bg shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)] sm:left-6 lg:-left-10">
              <p className="display text-2xl">{card.title}</p>
              <ul className="mt-3 space-y-1 text-sm text-bg/85">
                {card.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
