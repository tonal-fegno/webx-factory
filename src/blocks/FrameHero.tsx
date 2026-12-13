import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { WaitlistForm } from "./WaitlistForm";

/**
 * Cinema hero for film, streaming and media brands: one full-bleed still inside letterbox bars,
 * the headline set as a subtitle (accent colour, centred, shadowed like a real subtitle), and a signup form under it.
 * Text sits on a darkened band of the still, never on a busy area. Above-the-fold text uses animate-rise (no JS wait).
 */
export function FrameHero({
  id = "waitlist",
  meta,
  title,
  lead,
  image,
  imageAlt,
  formNote,
}: {
  id?: string;
  meta?: string[];
  title: string;
  lead?: string;
  image: ImageName;
  imageAlt: string;
  formNote?: string;
}) {
  return (
    <section id={id} aria-labelledby="hero-title" className="relative flex min-h-[640px] flex-col justify-end overflow-hidden bg-bg [height:100svh]">
      <div className="absolute inset-0">
        <Pic name={image} alt={imageAlt} priority sizes="100vw" className="h-full w-full object-cover [filter:brightness(0.78)_contrast(1.08)_saturate(0.85)]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(12_11_10/0.85),rgb(12_11_10/0.25)_30%,transparent_40%,rgb(12_11_10/0.85)_72%,var(--color-bg))]" />
      </div>
      {/* letterbox bars */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[7svh] bg-bg" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3svh] bg-bg" />

      {meta && (
        <ul className="animate-rise absolute inset-x-0 top-28 mx-auto flex max-w-7xl px-5 sm:px-8 flex-wrap gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-[0.22em] text-fg/85 md:top-32">
          {meta.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}

      <div className="relative mx-auto w-full max-w-5xl px-5 pb-[calc(3svh+2.5rem)] text-center sm:px-8 md:pb-[calc(3svh+3.5rem)]">
        <h1
          id="hero-title"
          className="animate-rise text-balance font-sans text-[clamp(2.1rem,5vw,4rem)] font-semibold leading-[1.2] tracking-[-0.01em] text-accent-ink [animation-delay:80ms] [text-shadow:var(--hero-shadow)]"
        >
          {title}
        </h1>
        {lead && <p className="animate-rise mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-fg/90 [animation-delay:160ms] [text-shadow:0_1px_8px_#000]">{lead}</p>}
        <WaitlistForm id={`${id}-hero`} note={formNote} className="animate-rise mt-9 flex flex-col items-center [animation-delay:240ms]" />
      </div>
    </section>
  );
}
