import Link from "next/link";
import { LAYOUT, NAV, PHOTO_CREDITS, PRIMARY_CTA, SITE } from "@/content/site";
import { Button } from "@/ui/Button";
import { Logo } from "@/ui/Logo";

type Variant = (typeof LAYOUT)["footer"];

/**
 * Site footer. Layout from LAYOUT.footer (or the `variant` prop):
 * "columns" company + links + contact · "name" the same with the name set huge across the page ·
 * "visit" address large, hours, way there (places; needs SITE.address) · "statement" one big line and a button on a raised slab (software).
 * Shows only facts in SITE (no invented address, hours or phone). `demo` renders a <div> (for the /blocks/chrome catalogue).
 */
export function Footer({
  variant = LAYOUT.footer,
  statement,
  watermark,
  demo = false,
  sample,
}: {
  variant?: Variant;
  statement?: string;
  watermark?: string;
  demo?: boolean;
  /** catalogue only: sample address/hours so the visit layout can be previewed before the client sends them */
  sample?: {
    address: NonNullable<(typeof SITE)["address"]>;
    hours: NonNullable<(typeof SITE)["hours"]>;
  };
}) {
  const Tag = demo ? "div" : "footer";
  const address = SITE.address ?? sample?.address ?? null;
  const hours = SITE.hours ?? sample?.hours ?? null;
  const v = variant === "visit" && !address ? "columns" : variant;
  const nav = demo ? `Footer (${variant})` : "Footer";
  return (
    <Tag
      className={`relative overflow-hidden border-t border-line ${v === "statement" ? "bg-bg p-2" : "bg-bg"}`}
    >
      {v === "visit" && address ? (
        <VisitBody address={address} hours={hours} nav={nav} />
      ) : v === "statement" ? (
        <StatementBody statement={statement} nav={nav} />
      ) : (
        <>
          <Columns statement={statement} label={nav} />
          <Legal />
          {v === "name" && <BigName />}
        </>
      )}
      {watermark && (
        <span
          aria-hidden
          data-w={watermark}
          className="display pointer-events-none absolute -bottom-10 right-4 select-none text-[14rem] text-fg/[0.03] before:content-[attr(data-w)]"
        />
      )}
    </Tag>
  );
}

type Address = NonNullable<(typeof SITE)["address"]>;
type Hours = (typeof SITE)["hours"];

function VisitBody({
  address,
  hours,
  nav,
}: {
  address: Address;
  hours: Hours;
  nav: string;
}) {
  return (
    <>
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-12 pt-20 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow mb-6">Visit</p>
          <address className="display text-4xl not-italic leading-tight sm:text-6xl">
            {address.street}
            <br />
            {address.locality}
          </address>
          {address.mapUrl && (
            <a
              href={address.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-accent-ink underline underline-offset-4"
            >
              Get directions <span aria-hidden>↗</span>
            </a>
          )}
        </div>
        <div className="md:col-span-4 md:col-start-9">
          {hours && (
            <>
              <p className="eyebrow mb-4">Opening hours</p>
              <dl className="divide-y divide-line border-y border-line">
                {hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-6 py-3">
                    <dt className="text-muted">{h.days}</dt>
                    <dd className="tabular-nums">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <Contact className="mt-8" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Links row label={nav} />
      </div>
      <Legal />
      <BigName />
    </>
  );
}

function StatementBody({
  statement,
  nav,
}: {
  statement?: string;
  nav: string;
}) {
  return (
    <div className="rounded-[calc(var(--radius-card)*2)] bg-surface">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-20 sm:px-8">
        <p className="display max-w-4xl text-5xl sm:text-7xl">
          {statement ?? SITE.tagline}
        </p>
        <Button href={PRIMARY_CTA.href} className="mt-10 w-full">
          {PRIMARY_CTA.label}
        </Button>
      </div>
      <Columns statement={null} label={nav} />
      <Legal />
    </div>
  );
}

function Columns({
  statement,
  label,
}: {
  statement?: string | null;
  label: string;
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-12">
      <div className="md:col-span-5">
        <div className="flex items-center gap-4">
          <Logo size={56} />
          <div>
            <p className="font-bold uppercase tracking-[0.14em]">{SITE.name}</p>
            {SITE.founded && (
              <p className="text-sm text-muted">Since {SITE.founded}</p>
            )}
          </div>
        </div>
        {statement !== null && (
          <p className="display mt-10 max-w-md text-4xl text-fg/90">
            {statement ?? SITE.tagline}
          </p>
        )}
      </div>
      <div className="md:col-span-3">
        <p className="eyebrow mb-4">Explore</p>
        <Links label={label} />
      </div>
      <div className="md:col-span-4">
        <p className="eyebrow mb-4">Get in touch</p>
        <Contact />
      </div>
    </div>
  );
}

function Links({ row = false, label }: { row?: boolean; label: string }) {
  return (
    <nav aria-label={label}>
      <ul
        className={
          row
            ? "flex flex-wrap gap-x-8 gap-y-2 border-t border-line py-6"
            : "grid gap-2"
        }
      >
        {[{ href: "/", label: "Home" }, ...NAV].map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              className="inline-block py-0.5 text-muted transition-colors hover:text-fg"
            >
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Contact({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid gap-2 text-muted ${className}`}>
      {SITE.phone && SITE.phoneHref && (
        <li>
          <a href={SITE.phoneHref} className="text-fg hover:text-accent-ink">
            {SITE.phone}
          </a>
        </li>
      )}
      <li>
        <a href={`mailto:${SITE.email}`} className="break-all hover:text-fg">
          {SITE.email}
        </a>
      </li>
      {SITE.address && (
        <li>
          {SITE.address.street}, {SITE.address.locality} {SITE.address.postcode}
        </li>
      )}
      {SITE.socials.map((s) => (
        <li key={s.href}>
          <a
            href={s.href}
            className="hover:text-fg"
            rel="noopener noreferrer"
            target="_blank"
          >
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Legal() {
  const year = new Date().getFullYear(); // build time (static export)
  return (
    <div className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {year} {SITE.name}.
        </p>
        <p>Built by Fegno WebX.</p>
      </div>
      {PHOTO_CREDITS.length > 0 && (
        <p className="mx-auto max-w-7xl px-5 pb-6 text-xs text-muted sm:px-8">
          Photos:{" "}
          {PHOTO_CREDITS.map((c, i) => (
            <span key={c.page}>
              {i > 0 && ", "}
              <a
                href={c.page}
                className="underline underline-offset-2 hover:text-fg"
                rel="noopener noreferrer"
                target="_blank"
              >
                {c.by}
              </a>{" "}
              ({c.licence})
            </span>
          ))}
          , via Wikimedia Commons.
        </p>
      )}
    </div>
  );
}

/** The name set across the page in the display face. Decorative (data-w): the name is already in the footer. */
function BigName() {
  // size from the name's length so it spans the page without clipping (about 0.65em per letter)
  const size = `min(20rem, ${Math.round(150 / Math.max(4, SITE.shortName.length))}vw)`;
  return (
    <span
      aria-hidden
      data-w={SITE.shortName}
      style={{ fontSize: size }}
      className="display -mb-[0.12em] block select-none whitespace-nowrap px-2 text-center leading-[0.85] text-fg before:content-[attr(data-w)]"
    />
  );
}
