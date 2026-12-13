import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";
import { Reveal } from "@/ui/Reveal";

export type BentoItem = { title: string; body: string; image?: ImageName; alt?: string };

/**
 * One lead feature large, four smaller beside and below it (software features, a product's main part and its details).
 * Pass exactly 5 items; the first is the lead. Cards without an image are text-only on surface.
 */
export function Bento({ items }: { items: BentoItem[] }) {
  const [lead, ...rest] = items;
  const card = (it: BentoItem, big: boolean) => (
    <article className={`group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface ${big ? "" : ""}`}>
      <div className={`p-6 ${big ? "md:p-10" : ""}`}>
        <h3 className={`display ${big ? "text-4xl md:text-5xl" : "text-2xl"}`}>{it.title}</h3>
        <p className="mt-3 max-w-md leading-relaxed text-muted">{it.body}</p>
      </div>
      {it.image && (
        <div className={`mt-auto overflow-hidden ${big ? "mx-6 mb-6 rounded-[calc(var(--radius-card)*0.75)] md:mx-10 md:mb-10" : ""}`}>
          <Pic
            name={it.image}
            alt={it.alt ?? ""}
            sizes={big ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
            className={`w-full object-cover transition-transform duration-700 ease-[var(--ease-brand)] group-hover:scale-[1.03] ${big ? "aspect-[16/10]" : "aspect-[16/9]"}`}
          />
        </div>
      )}
    </article>
  );
  return (
    <div className="grid gap-4 md:grid-cols-3 md:grid-rows-[auto_auto]">
      <Reveal className="md:col-span-2 md:row-span-2">{card(lead, true)}</Reveal>
      {rest.slice(0, 2).map((it, i) => (
        <Reveal key={it.title} delay={0.06 * (i + 1)}>
          {card(it, false)}
        </Reveal>
      ))}
      {rest.slice(2, 4).map((it, i) => (
        <Reveal key={it.title} delay={0.06 * (i + 1)} className={i === 0 ? "md:col-span-1" : "md:col-span-2"}>
          {card(it, false)}
        </Reveal>
      ))}
    </div>
  );
}
