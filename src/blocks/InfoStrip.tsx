/** A row of short practical facts (hours, area, phone, delivery) right under the hero. Links where useful. */
export function InfoStrip({ label, items }: { label: string; items: { k: string; v: string; href?: string }[] }) {
  return (
    <section aria-label={label} className="border-y border-line bg-surface">
      <dl className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.k}>
            <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">{it.k}</dt>
            <dd className="mt-2 text-lg">
              {it.href ? (
                <a href={it.href} className="underline decoration-line underline-offset-4 transition-colors hover:decoration-fg">
                  {it.v}
                </a>
              ) : (
                it.v
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
