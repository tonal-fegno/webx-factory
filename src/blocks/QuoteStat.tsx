import { Reveal } from "@/ui/Reveal";

/**
 * A named customer says what changed, beside one number that backs it up. Only real quotes and real figures from the client.
 */
export function QuoteStat({ quote, name, role, stat, statLabel }: { quote: string; name: string; role?: string; stat: string; statLabel: string }) {
  return (
    <Reveal className="grid gap-10 border-y border-line py-12 md:grid-cols-12 md:items-end">
      <figure className="md:col-span-8">
        <blockquote className="display text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.15]">&ldquo;{quote}&rdquo;</blockquote>
        <figcaption className="mt-6 text-muted">
          <span className="font-semibold text-fg">{name}</span>
          {role && <>, {role}</>}
        </figcaption>
      </figure>
      <div className="md:col-span-4 md:border-l md:border-line md:pl-10">
        <p className="display text-7xl text-accent-ink">{stat}</p>
        <p className="mt-2 text-muted">{statLabel}</p>
      </div>
    </Reveal>
  );
}
