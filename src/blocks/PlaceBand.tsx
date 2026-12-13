import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

/**
 * The type moment for a place: its neighbourhood name set huge over a full-bleed photograph of the area,
 * with a dark scrim under the words so they always pass contrast. Use once per site.
 */
export function PlaceBand({ id, name, line, image, imageAlt }: { id: string; name: string; line?: string; image: ImageName; imageAlt: string }) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden bg-fg text-bg">
      <Pic name={image} alt={imageAlt} sizes="100vw" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-fg via-fg/55 to-fg/10" />
      <div className="mx-auto flex min-h-[80svh] max-w-7xl flex-col justify-end px-5 pb-16 pt-40 sm:px-8 md:pb-24">
        <Reveal>
          <h2 id={id} className="display text-[clamp(4rem,14vw,13rem)] leading-[0.85]">
            {name}
          </h2>
          {line && <p className="mt-6 max-w-xl text-lg text-bg/90">{line}</p>}
        </Reveal>
      </div>
    </section>
  );
}
