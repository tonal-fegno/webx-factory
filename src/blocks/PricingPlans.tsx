import { Button } from "@/ui/Button";

export type PricePlan = {
  name: string;
  line: string;
  monthly: string;
  /** price shown when the yearly switch is on; omit to hide the switch */
  yearly?: string;
  per?: { monthly: string; yearly: string };
  features: string[];
  cta: { href: string; label: string };
  recommended?: boolean;
};

/**
 * Plans side by side (2–3), the recommended one raised, with an optional monthly/yearly switch.
 * The switch is two native radio inputs + CSS :has() (no JavaScript, Baseline): both prices are in the HTML, the other
 * one is display:none, so screen readers read only the visible price. Prices and features only from the client.
 */
export function PricingPlans({
  id,
  plans,
  labels = { monthly: "Monthly", yearly: "Yearly" },
  yearlyNote,
}: {
  id: string;
  plans: PricePlan[];
  labels?: { monthly: string; yearly: string };
  yearlyNote?: string;
}) {
  const hasYearly = plans.every((p) => p.yearly);
  const name = `${id}-billing`;
  return (
    <div id={id} className="pricing">
      {hasYearly && (
        <fieldset className="mb-10 inline-flex rounded-full border border-line p-1">
          <legend className="sr-only">Billing period</legend>
          {(["monthly", "yearly"] as const).map((k) => (
            <label
              key={k}
              className="cursor-pointer rounded-full px-5 py-2 text-sm font-semibold text-muted transition-colors has-[:checked]:bg-fg has-[:checked]:text-bg has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input type="radio" name={name} value={k} defaultChecked={k === "monthly"} className="sr-only" />
              {labels[k]}
              {k === "yearly" && yearlyNote && <span className="ml-2 font-normal">· {yearlyNote}</span>}
            </label>
          ))}
        </fieldset>
      )}
      <ul className={`grid gap-6 ${plans.length === 3 ? "lg:grid-cols-3" : "md:grid-cols-2"} lg:items-center`}>
        {plans.map((p) => (
          <li
            key={p.name}
            className={`flex flex-col rounded-[var(--radius-card)] border p-8 ${p.recommended ? "border-accent bg-surface lg:py-12" : "border-line"}`}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-semibold">{p.name}</h3>
              {p.recommended && <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">Recommended</span>}
            </div>
            <p className="mt-2 text-sm text-muted">{p.line}</p>
            <p className="mt-8">
              <span className="price-m display text-6xl">{p.monthly}</span>
              {p.yearly && <span className="price-y display text-6xl">{p.yearly}</span>}
              {p.per && (
                <span className="ml-2 text-muted">
                  <span className="price-m">{p.per.monthly}</span>
                  <span className="price-y">{p.per.yearly}</span>
                </span>
              )}
            </p>
            <ul className="mt-8 grid gap-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span aria-hidden className="text-accent-ink">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <Button href={p.cta.href} variant={p.recommended ? "primary" : "ghost"} className="w-full">
                {p.cta.label}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
