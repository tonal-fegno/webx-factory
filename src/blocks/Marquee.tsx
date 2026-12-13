/** Decorative scrolling words (aria-hidden; stops for reduced motion). Mark words to accent with a leading "*". */
export function Marquee({ words }: { words: string[] }) {
  const row = [...words, ...words];
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-line bg-surface py-5">
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className={`display flex items-center gap-10 text-3xl ${w.startsWith("*") ? "text-accent-ink" : ""}`}>
            {w.replace(/^\*/, "")}
            <span className="h-1.5 w-1.5 rounded-full bg-fg/30" />
          </span>
        ))}
      </div>
    </div>
  );
}
