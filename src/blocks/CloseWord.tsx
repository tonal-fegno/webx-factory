import { Button } from "@/ui/Button";
import { Reveal } from "@/ui/Reveal";
import { LAYOUT } from "@/content/site";

/**
 * Closing section: the last line and one action, then the client's name set across the full width in the display face.
 * The giant name is decorative (data-w, not read twice). Product, software and service sites; not on a place.
 */
export function CloseWord({ id, title, cta, word }: { id: string; title: string; cta: { href: string; label: string }; word: string }) {
  return (
    <section aria-labelledby={id} className={`overflow-hidden pt-24 md:pt-32 ${LAYOUT.sections === "seamless" ? "" : "border-t border-line"}`}>
      <Reveal className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8 px-5 sm:px-8">
        <h2 id={id} className="display max-w-2xl text-5xl sm:text-6xl">
          {title}
        </h2>
        <Button href={cta.href}>{cta.label}</Button>
      </Reveal>
      <span
        aria-hidden
        data-w={word}
        className="display mt-16 block select-none whitespace-nowrap text-center text-[clamp(4rem,21vw,22rem)] leading-[0.8] text-fg before:content-[attr(data-w)]"
      />
    </section>
  );
}
