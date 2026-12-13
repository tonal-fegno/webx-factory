type Cell = string | boolean | null;

/**
 * Plans or models side by side, or "with us vs how it's done today", row by row. A real <table> (header semantics) in a
 * focusable, labelled scroll region with a sticky first column, so it stays readable on phones (Modern Web Guidance: responsive tables).
 * true = included, false = not included, null = not stated (shows a dash). Only facts from the client.
 */
export function ComparisonTable({
  id,
  caption,
  columns,
  rows,
  highlight,
}: {
  id: string;
  caption: string;
  columns: string[];
  rows: { label: string; cells: Cell[] }[];
  highlight?: number;
}) {
  const show = (c: Cell) =>
    c === true ? (
      <>
        <span aria-hidden className="text-accent-ink">
          ✓
        </span>
        <span className="sr-only">Included</span>
      </>
    ) : c === false ? (
      <>
        <span aria-hidden className="text-muted">
          ✕
        </span>
        <span className="sr-only">Not included</span>
      </>
    ) : c === null ? (
      <>
        <span aria-hidden className="text-muted">
          —
        </span>
        <span className="sr-only">Not stated</span>
      </>
    ) : (
      c
    );
  return (
    <div
      role="region"
      aria-labelledby={`${id}-caption`}
      tabIndex={0}
      className="relative overflow-x-auto rounded-[var(--radius-card)] border border-line focus-visible:outline-2 focus-visible:outline-accent"
    >
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <caption id={`${id}-caption`} className="sr-only">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line">
            <td className="sticky left-0 bg-bg p-5" />
            {columns.map((c, i) => (
              <th key={c} scope="col" className={`p-5 text-lg font-semibold ${i === highlight ? "bg-surface text-accent-ink" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-line last:border-0">
              <th scope="row" className="sticky left-0 bg-bg p-5 font-normal text-muted">
                {r.label}
              </th>
              {columns.map((c, i) => (
                <td key={c} className={`p-5 ${i === highlight ? "bg-surface" : ""}`}>
                  {show(r.cells[i] ?? null)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
