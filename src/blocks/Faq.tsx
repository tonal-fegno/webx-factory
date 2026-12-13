import { JsonLd } from "@/ui/JsonLd";

/** Accessible FAQ using <details>. Also emits FAQPage JSON-LD when `schema` is set (use on one page only). */
export function Faq({ items, schema = false }: { items: readonly { q: string; a: string }[]; schema?: boolean }) {
  return (
    <>
      {schema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      )}
      <div className="divide-y divide-line border-y border-line">
        {items.map((f) => (
          <details key={f.q} className="group py-6 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold sm:text-xl">
              {f.q}
              <span aria-hidden className="relative h-4 w-4 shrink-0">
                <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 bg-accent" />
                <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-accent transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
              </span>
            </summary>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
