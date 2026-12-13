import type { ImageName } from "@/content/images";
import { Pic } from "@/ui/Pic";

export type ServiceRow = { name: string; line: string; price?: string | null; href?: string };

/**
 * What a clinic, firm or trade does: a plain list (name, one line, price from) beside one photograph of the work,
 * which stays in view while the list scrolls. Never a grid of icon cards. Prices only from the client; null shows nothing.
 */
export function ServicesList({ items, image, alt, pricePrefix = "from" }: { items: ServiceRow[]; image: ImageName; alt: string; pricePrefix?: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ul className="border-t border-line lg:col-span-7">
        {items.map((s) => {
          const inner = (
            <>
              <span className="min-w-0 flex-1">
                <span className="display block text-2xl sm:text-3xl">{s.name}</span>
                <span className="mt-1 block text-muted">{s.line}</span>
              </span>
              {s.price && (
                <span className="shrink-0 text-right text-sm text-muted">
                  {pricePrefix} <span className="text-base font-semibold text-fg">{s.price}</span>
                </span>
              )}
              {s.href && (
                <span aria-hidden className="text-accent-ink transition-transform group-hover:translate-x-1">
                  →
                </span>
              )}
            </>
          );
          const cls = "group flex items-center gap-6 border-b border-line py-6";
          return (
            <li key={s.name}>
              {s.href ? (
                <a href={s.href} className={`${cls} transition-colors hover:bg-surface`}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="lg:col-span-5">
        <div className="overflow-hidden rounded-[var(--radius-card)] lg:sticky lg:top-28">
          <Pic name={image} alt={alt} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] w-full object-cover" />
        </div>
      </div>
    </div>
  );
}
