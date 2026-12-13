import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Eyebrow } from "@/ui/Eyebrow";

/** Inner-page hero. With `image`, a cut-out or photo sits on an accent circle (cut-out) or in a frame (photo). */
export function PageHero({
  eyebrow,
  title,
  lead,
  image,
  imageAlt = "",
  imageStyle = "frame",
  watermark,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  image?: ImageName;
  imageAlt?: string;
  imageStyle?: "cutout" | "frame";
  watermark?: string;
}) {
  return (
    <section aria-labelledby="page-title" className="grain relative isolate overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display vertical absolute right-4 top-24 -z-10 text-[8rem] text-fg/[0.05] before:content-[attr(data-w)] md:right-10 md:text-[12rem]"
        />
      )}
      <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 sm:px-8 md:grid-cols-12">
        {/* No <Reveal> here: the h1 is often the LCP element and must not wait for hydration. */}
        <div className="animate-rise md:col-span-7">
          <Eyebrow className="mb-6">{eyebrow}</Eyebrow>
          <h1 id="page-title" className="display text-[clamp(3.25rem,10vw,8rem)]">{title}</h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">{lead}</p>
        </div>
        {image && (
          <div className="animate-rise relative [animation-delay:120ms] md:col-span-5">
            {imageStyle === "cutout" ? (
              <>
                <span aria-hidden className="absolute left-1/2 top-1/2 -z-10 aspect-square w-4/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
                <Pic name={image} alt={imageAlt} sizes="(min-width: 768px) 40vw, 90vw" priority className="mx-auto h-auto max-h-[70svh] w-auto drop-shadow-[0_30px_40px_rgb(0_0_0/0.4)]" />
              </>
            ) : (
              <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
                <Pic name={image} alt={imageAlt} sizes="(min-width: 768px) 40vw, 90vw" priority className="aspect-[4/3] h-full w-full object-cover" />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
