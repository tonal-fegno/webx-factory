import { Reveal } from "@/ui/Reveal";

export type BoardGroup = { name: string; items: { name: string; note?: string | null }[] };

/**
 * A shop's menu board (today's bakes, coffee list, wine list) on an inverted (fg) board surface.
 * Filter tabs are native radio inputs + CSS :has() (Baseline Widely available): no JavaScript.
 * Without :has() support every group simply shows. Prices are optional; null shows nothing (never invent prices).
 */
export function MenuBoard({ id, title, subtitle, groups, allLabel = "All" }: { id: string; title: string; subtitle?: string; groups: BoardGroup[]; allLabel?: string }) {
  const name = `${id}-filter`;
  const tabs = [allLabel, ...groups.map((g) => g.name)];
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // one rule per group: when a group's radio is checked, hide the rows of every other group
  const css = groups
    .map((g) => `#${id}:has(input[value="${slug(g.name)}"]:checked) [data-group]:not([data-group="${slug(g.name)}"]){display:none}`)
    .join("");
  return (
    <Reveal className="rounded-[calc(var(--radius-card)*1.4)] bg-fg p-6 text-bg shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)] sm:p-10 md:p-14">
      <div id={id}>
        <style>{css}</style>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id={`${id}-title`} className="display text-5xl sm:text-6xl">
              {title}
            </h2>
            {subtitle && <p className="mt-3 text-sm uppercase tracking-[0.2em] text-bg/70">{subtitle}</p>}
          </div>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Show</legend>
            {tabs.map((t, i) => (
              <label
                key={t}
                className="cursor-pointer rounded-full border border-bg/30 px-4 py-2 text-sm font-medium transition-colors hover:border-bg has-[:checked]:bg-bg has-[:checked]:text-fg has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bg"
              >
                <input type="radio" name={name} value={i === 0 ? "all" : slug(t)} defaultChecked={i === 0} className="sr-only" />
                {t}
              </label>
            ))}
          </fieldset>
        </div>
        <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
          {groups.flatMap((g) =>
            g.items.map((it) => (
              <li key={g.name + it.name} data-group={slug(g.name)} className="flex items-baseline justify-between gap-6 border-b border-dashed border-bg/25 py-4">
                <span className="text-lg">{it.name}</span>
                <span className="shrink-0 text-sm text-bg/70">{it.note ?? g.name}</span>
              </li>
            )),
          )}
        </ul>
      </div>
    </Reveal>
  );
}
