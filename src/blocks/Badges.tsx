import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";
import { Eyebrow } from "@/ui/Eyebrow";

/** Accreditation / awards / partner logos with a short trust statement. Hidden when there are no badges. */
export function Badges({ eyebrow = "Recognised", title, body, items }: { eyebrow?: string; title: string; body?: string; items: { image: ImageName; alt: string }[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="badges-title" className="border-y border-line bg-surface">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-12 md:py-20">
        <Reveal className="md:col-span-6">
          <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
          <h2 id="badges-title" className="display text-4xl sm:text-5xl">{title}</h2>
          {body && <p className="mt-5 max-w-lg leading-relaxed text-muted">{body}</p>}
        </Reveal>
        <Reveal delay={0.1} className="flex flex-wrap items-center gap-6 md:col-span-6 md:justify-end">
          {items.map((b) => (
            <div key={b.image} className="w-32 sm:w-40">
              <Pic name={b.image} alt={b.alt} sizes="160px" className="h-auto w-full" />
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
