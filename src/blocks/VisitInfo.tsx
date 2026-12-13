import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

/**
 * Where a place is, when it opens and how to get there, with practical facts (parking, step-free access, dogs)
 * as rows, beside a photograph of the front. No map embed (keeps the CSP strict): a link opens the visitor's map app.
 * Every value comes from the client; leave a row out rather than guess.
 */
export function VisitInfo({
  address,
  mapUrl,
  hours,
  facts = [],
  image,
  alt,
}: {
  address: string[];
  mapUrl?: string;
  hours?: { days: string; time: string }[];
  facts?: { k: string; v: string }[];
  image?: ImageName;
  alt?: string;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <address className="display text-4xl not-italic leading-tight sm:text-5xl">
          {address.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </address>
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-accent-ink underline underline-offset-4"
          >
            Open in Maps <span aria-hidden>↗</span>
          </a>
        )}
        <dl className="mt-10 divide-y divide-line border-y border-line">
          {hours?.map((h) => (
            <div key={h.days} className="flex justify-between gap-6 py-3">
              <dt className="text-muted">{h.days}</dt>
              <dd className="tabular-nums">{h.time}</dd>
            </div>
          ))}
          {facts.map((f) => (
            <div key={f.k} className="flex justify-between gap-6 py-3">
              <dt className="text-muted">{f.k}</dt>
              <dd className="text-right">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {image && (
        <div className="overflow-hidden rounded-[var(--radius-card)] lg:col-span-6">
          <Pic name={image} alt={alt ?? ""} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] h-full w-full object-cover" />
        </div>
      )}
    </div>
  );
}
