"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LAYOUT, NAV, PRIMARY_CTA, SITE, type NavItem } from "@/content/site";
import { Logo } from "@/ui/Logo";
import { Pic } from "@/ui/Pic";

type Variant = (typeof LAYOUT)["header"];

/**
 * Fixed header: transparent over the hero, solid after scroll. Layout from LAYOUT.header (or the `variant` prop):
 * "classic" logo left, links right · "centre" links on the page axis · "split" links left, name centred (places).
 * A NAV item with `menu` opens a panel of picture cards: a native popover (popovertarget, Baseline) with light dismiss and Esc.
 * Mobile menu is a native modal <dialog> (Modern Web Guidance: navigation-drawer): page inert, Esc closes, focus returns.
 * `inline` renders it in the page flow (for the /blocks/chrome catalogue).
 */
export function Header({ variant = LAYOUT.header, inline = false }: { variant?: Variant; inline?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMenu = () => {
    menu.current?.showModal();
    setOpen(true);
  };
  const closeMenu = () => menu.current?.close(); // the dialog's onClose syncs state

  const items: NavItem[] = [{ href: "/", label: "Home" }, ...NAV];
  const id = `nav-${variant}${inline ? "-demo" : ""}`;

  const brand = (centred: boolean) => (
    <Link href="/" className={`flex items-center gap-3 ${centred ? "md:flex-col md:gap-1" : ""}`} aria-label={`${SITE.shortName} home`}>
      <Logo size={centred ? 34 : 40} />
      <span className={`hidden font-bold uppercase tracking-[0.14em] sm:block ${centred ? "text-xs" : "text-sm"}`}>{SITE.shortName}</span>
    </Link>
  );
  const links = (
    <ul className="flex items-center gap-8">
      {NAV.map((item) => (
        <li key={item.href}>{item.menu ? <MenuTrigger item={item} id={`${id}-${item.label}`} active={!!pathname?.startsWith(item.href)} /> : <NavLink item={item} active={!!pathname?.startsWith(item.href)} />}</li>
      ))}
    </ul>
  );
  const cta = (
    <Link
      href={PRIMARY_CTA.href}
      className="rounded-[var(--radius-btn)] bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-on-accent transition-colors hover:bg-fg hover:text-bg"
    >
      {PRIMARY_CTA.label}
    </Link>
  );
  const burger = (
    <button
      type="button"
      className="-mr-2 flex h-11 w-11 items-center justify-center justify-self-end md:hidden"
      aria-expanded={open}
      aria-controls={`${id}-mobile`}
      aria-label="Open menu"
      onClick={openMenu}
    >
      <span className="relative block h-3 w-6" aria-hidden>
        <span className="absolute left-0 top-0 h-0.5 w-6 bg-fg" />
        <span className="absolute bottom-0 left-0 h-0.5 w-6 bg-fg" />
      </span>
    </button>
  );

  const Tag = inline ? "div" : "header"; // one banner landmark per page
  const navLabel = inline ? `Main (${variant})` : "Main";
  return (
    <Tag
      className={`${inline ? "relative" : "fixed inset-x-0 top-0"} z-50 transition-[background,border-color] duration-500 ${
        scrolled || inline ? "border-b border-line bg-bg/90 backdrop-blur-sm" : "border-b border-transparent"
      }`}
    >
      {!inline && (
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
          Skip to content
        </a>
      )}
      {variant === "classic" ? (
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
          {brand(false)}
          <nav aria-label={navLabel} className="hidden items-center gap-8 md:flex">
            {links}
            {cta}
          </nav>
          {burger}
        </div>
      ) : (
        <div className="mx-auto grid h-18 max-w-7xl grid-cols-[1fr_auto] items-center gap-6 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
          {variant === "split" ? (
            <>
              <nav aria-label={navLabel} className="hidden md:block">
                {links}
              </nav>
              <div className="md:justify-self-center">{brand(true)}</div>
            </>
          ) : (
            <>
              {brand(false)}
              <nav aria-label={navLabel} className="hidden md:block">
                {links}
              </nav>
            </>
          )}
          <div className="hidden justify-self-end md:block">{cta}</div>
          {burger}
        </div>
      )}

      <dialog
        ref={menu}
        id={`${id}-mobile`}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        className="menu-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg p-0 text-fg md:hidden"
      >
        <div className="flex h-18 items-center justify-between border-b border-line px-5">
          <Link href="/" onClick={closeMenu} className="flex items-center gap-3" aria-label={`${SITE.shortName} home`}>
            <Logo size={40} />
          </Link>
          <button type="button" autoFocus onClick={closeMenu} aria-label="Close menu" className="-mr-2 flex h-11 w-11 items-center justify-center">
            <span className="relative block h-3 w-6" aria-hidden>
              <span className="absolute left-0 top-[5px] h-0.5 w-6 rotate-45 bg-fg" />
              <span className="absolute left-0 top-[5px] h-0.5 w-6 -rotate-45 bg-fg" />
            </span>
          </button>
        </div>
        <nav aria-label="Mobile" className="px-5 pb-10 pt-6">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="display flex items-baseline justify-between py-5 text-5xl"
                >
                  {item.label}
                  <span className="text-sm font-normal tracking-normal text-muted">0{i + 1}</span>
                </Link>
                {item.menu && (
                  <ul className="-mt-2 grid gap-1 pb-5">
                    {item.menu.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={closeMenu} className="flex min-h-11 items-baseline justify-between gap-4 text-lg text-muted hover:text-fg">
                          {c.label}
                          {c.price && <span className="text-sm">{c.price}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 text-muted">
            {SITE.phone && SITE.phoneHref && (
              <a href={SITE.phoneHref} className="text-lg text-fg">
                {SITE.phone}
              </a>
            )}
            <a href={`mailto:${SITE.email}`} className="break-all">
              {SITE.email}
            </a>
          </div>
          <Link
            href={PRIMARY_CTA.href}
            onClick={closeMenu}
            className="mt-8 block rounded-[var(--radius-btn)] bg-accent px-6 py-4 text-center text-sm font-semibold uppercase tracking-[0.18em] text-on-accent"
          >
            {PRIMARY_CTA.label}
          </Link>
        </nav>
      </dialog>
    </Tag>
  );
}

const linkCls = (active: boolean) =>
  `relative text-sm font-medium uppercase tracking-[0.16em] transition-colors hover:text-fg ${active ? "text-fg" : "text-muted"} after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-accent after:transition-[width] after:duration-300 ${
    active ? "after:w-full" : "after:w-0 hover:after:w-full"
  }`;

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
      {item.label}
    </Link>
  );
}

/** Desktop menu: a button that toggles a native popover panel of picture cards (light dismiss, Esc, focus handled by the browser). */
function MenuTrigger({ item, id, active }: { item: NavItem; id: string; active: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const el = panel.current;
    const onToggle = (e: Event) => setExpanded((e as ToggleEvent).newState === "open");
    el?.addEventListener("toggle", onToggle);
    return () => el?.removeEventListener("toggle", onToggle);
  }, []);
  const close = () => panel.current?.hidePopover();
  return (
    <>
      <button type="button" popoverTarget={id} aria-expanded={expanded} aria-controls={id} className={`${linkCls(active)} inline-flex items-center gap-1.5`}>
        {item.label}
        <span aria-hidden className={`text-[0.6rem] transition-transform ${expanded ? "rotate-180" : ""}`}>
          ▼
        </span>
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        className="menu-panel fixed inset-x-0 bottom-auto top-18 m-0 w-full max-w-none border-b border-line bg-bg p-0 text-fg shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)]"
      >
        <div className="mx-auto grid max-w-7xl gap-6 px-8 py-8 md:grid-cols-[1fr_3fr]">
          <div>
            <p className="eyebrow">{item.label}</p>
            <Link href={item.href} onClick={close} className="mt-4 inline-flex items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline">
              See all <span aria-hidden>→</span>
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3">
            {item.menu?.map((c) => (
              <li key={c.href}>
                <Link href={c.href} onClick={close} className="group block">
                  {c.image && (
                    <span className="block overflow-hidden rounded-[var(--radius-card)] bg-surface-2">
                      <Pic name={c.image} alt="" sizes="22vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    </span>
                  )}
                  <span className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{c.label}</span>
                    {c.price && <span className="text-sm text-muted">{c.price}</span>}
                  </span>
                  {c.line && <span className="mt-1 block text-sm text-muted">{c.line}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
