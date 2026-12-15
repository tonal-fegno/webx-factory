import { LAYOUT, SITE, PRIMARY_CTA } from "@/content/site";
import { Button } from "@/ui/Button";
import { Reveal } from "@/ui/Reveal";

/** Closing call to action. tone "accent" = full accent band (loud); "surface" = quiet panel. */
export function CtaBand({
  title,
  cta = PRIMARY_CTA,
  tone = "accent",
  watermark,
}: {
  title: string;
  cta?: { href: string; label: string };
  tone?: "accent" | "surface";
  watermark?: string;
}) {
  const accent = tone === "accent";
  return (
    <section aria-labelledby="cta-title" className={`grain relative overflow-hidden ${accent ? "bg-accent text-on-accent" : LAYOUT.sections === "seamless" ? "bg-bg" : "border-t border-line bg-surface"}`}>
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display vertical pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 text-[12rem] opacity-15 before:content-[attr(data-w)] md:text-[16rem]"
        />
      )}
      <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <Reveal>
          <h2 id="cta-title" className="display max-w-3xl text-5xl sm:text-6xl md:text-8xl">
            {title}
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-4">
          <Button href={cta.href} variant={accent ? "inverse" : "primary"}>{cta.label}</Button>
          {SITE.phone && SITE.phoneHref && (
            <a href={SITE.phoneHref} className="text-lg font-semibold underline decoration-current/40 underline-offset-8 hover:decoration-current">
              or call {SITE.phone}
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}
