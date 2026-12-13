import Link from "next/link";
import { NAV, PHOTO_CREDITS, SITE } from "@/content/site";
import { Logo } from "@/ui/Logo";

export function Footer({ statement, watermark }: { statement?: string; watermark?: string }) {
  const year = new Date().getFullYear(); // build time (static export)
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-4">
            <Logo size={56} />
            <div>
              <p className="font-bold uppercase tracking-[0.14em]">{SITE.name}</p>
              {SITE.founded && <p className="text-sm text-muted">Since {SITE.founded}</p>}
            </div>
          </div>
          <p className="display mt-10 max-w-md text-4xl text-fg/90">{statement ?? SITE.tagline}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="eyebrow mb-4">Explore</p>
          <ul className="grid gap-2">
            {[{ href: "/", label: "Home" }, ...NAV].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-muted transition-colors hover:text-fg">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="eyebrow mb-4">Get in touch</p>
          <ul className="grid gap-2 text-muted">
            {SITE.phone && SITE.phoneHref && (
              <li>
                <a href={SITE.phoneHref} className="text-fg hover:text-accent-ink">{SITE.phone}</a>
              </li>
            )}
            <li>
              <a href={`mailto:${SITE.email}`} className="break-all hover:text-fg">{SITE.email}</a>
            </li>
            {SITE.address && (
              <li>
                {SITE.address.street}, {SITE.address.locality} {SITE.address.postcode}
              </li>
            )}
            {SITE.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="hover:text-fg" rel="noopener noreferrer" target="_blank">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {year} {SITE.name}.</p>
          <p>Built by Fegno WebX.</p>
        </div>
        {PHOTO_CREDITS.length > 0 && (
          <p className="mx-auto max-w-7xl px-5 pb-6 text-xs text-muted sm:px-8">
            Photos:{" "}
            {PHOTO_CREDITS.map((c, i) => (
              <span key={c.page}>
                {i > 0 && ", "}
                <a href={c.page} className="underline underline-offset-2 hover:text-fg" rel="noopener noreferrer" target="_blank">
                  {c.by}
                </a>{" "}
                ({c.licence})
              </span>
            ))}
            , via Wikimedia Commons.
          </p>
        )}
      </div>
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display pointer-events-none absolute -bottom-10 right-4 select-none text-[14rem] text-fg/[0.03] before:content-[attr(data-w)]"
        />
      )}
    </footer>
  );
}
