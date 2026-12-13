import { SITE } from "@/content/site";

/** Phone, email, address, hours. Missing items (null in site.ts) show a soft fallback instead of a blank. */
export function ContactDetails() {
  const rows = [
    { k: "Phone", v: SITE.phone && SITE.phoneHref ? <a href={SITE.phoneHref} className="text-fg hover:text-accent-ink">{SITE.phone}</a> : <span className="text-muted">Coming soon</span> },
    { k: "Email", v: <a href={`mailto:${SITE.email}`} className="break-all text-fg hover:text-accent-ink">{SITE.email}</a> },
    {
      k: "Visit",
      v: SITE.address ? (
        <>
          {SITE.address.street}, {SITE.address.locality} {SITE.address.region} {SITE.address.postcode}
          {SITE.address.mapUrl && (
            <a href={SITE.address.mapUrl} className="mt-1 block text-accent-ink underline underline-offset-4" target="_blank" rel="noopener noreferrer">
              Open in Maps
            </a>
          )}
        </>
      ) : (
        "Call or email and we'll send you directions."
      ),
    },
    {
      k: "Hours",
      v: SITE.hours?.length ? (
        <ul>
          {SITE.hours.map((h) => (
            <li key={h.days}>
              {h.days}: <span className="tabular-nums">{h.time}</span>
            </li>
          ))}
        </ul>
      ) : (
        "By appointment."
      ),
    },
  ];
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map((r) => (
        <div key={r.k} className="grid gap-2 py-6 sm:grid-cols-3">
          <dt className="eyebrow pt-1">{r.k}</dt>
          <dd className="text-lg text-muted sm:col-span-2">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}
