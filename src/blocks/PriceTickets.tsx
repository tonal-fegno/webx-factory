import { Reveal } from "@/ui/Reveal";

export type Plan = { name: string; price: string; per: string; note?: string | null };

/**
 * Pricing plans as cinema tickets: a main part with the price and a perforated stub with the shared offer (e.g. free trial).
 * Prices come from the client only. The notches are decorative.
 */
export function PriceTickets({ plans, stub, cta }: { plans: Plan[]; stub: string; cta?: { href: string; label: string } }) {
  return (
    <ul className="grid gap-6 lg:grid-cols-3">
      {plans.map((p, i) => (
        <Reveal as="li" key={p.name} delay={i * 0.08}>
          <article className="group relative flex h-full overflow-hidden rounded-[var(--radius-card)] bg-surface-2 text-fg transition-transform duration-500 ease-[var(--ease-brand)] hover:-translate-y-1">
            <div className="flex flex-1 flex-col p-8">
              <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">{p.name}</h3>
              <p className="display mt-6 text-7xl">{p.price}</p>
              <p className="mt-2 text-muted">{p.per}</p>
              {p.note && <p className="mt-6 text-sm text-accent-ink">{p.note}</p>}
              {cta && (
                <a href={cta.href} className="mt-auto pt-10 text-sm font-semibold underline decoration-line underline-offset-8 transition-colors hover:decoration-accent">
                  {cta.label}
                </a>
              )}
            </div>
            {/* perforation + stub */}
            <div aria-hidden className="relative w-px border-l-2 border-dashed border-bg/90">
              <span className="absolute -left-[11px] -top-[10px] h-5 w-5 rounded-full bg-bg" />
              <span className="absolute -bottom-[10px] -left-[11px] h-5 w-5 rounded-full bg-bg" />
            </div>
            <p className="flex w-14 items-center justify-center bg-accent text-xs font-semibold uppercase tracking-[0.2em] text-on-accent [writing-mode:vertical-rl]">
              {stub}
            </p>
          </article>
        </Reveal>
      ))}
    </ul>
  );
}
