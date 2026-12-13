"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, PRIMARY_CTA, SITE } from "@/content/site";
import { Logo } from "@/ui/Logo";

/**
 * Fixed header: transparent over the hero, solid after scroll.
 * Mobile menu is a native modal <dialog> (Modern Web Guidance: navigation-drawer): the page behind is inert,
 * focus moves into the menu, Esc closes it and focus returns to the menu button. No focus-trap JS needed.
 */
export function Header() {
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

  const items = [{ href: "/", label: "Home" }, ...NAV];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color] duration-500 ${
        scrolled ? "border-b border-line bg-bg/90 backdrop-blur-sm" : "border-b border-transparent"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
        Skip to content
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.shortName} home`}>
          <Logo size={40} />
          <span className="hidden text-sm font-bold uppercase tracking-[0.14em] sm:block">{SITE.shortName}</span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative text-sm font-medium uppercase tracking-[0.16em] transition-colors hover:text-fg ${
                      active ? "text-fg" : "text-muted"
                    } after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-accent after:transition-[width] after:duration-300 ${
                      active ? "after:w-full" : "after:w-0 hover:after:w-full"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href={PRIMARY_CTA.href}
                className="rounded-[var(--radius-btn)] bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-on-accent transition-colors hover:bg-fg hover:text-bg"
              >
                {PRIMARY_CTA.label}
              </Link>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Open menu"
          onClick={openMenu}
        >
          <span className="relative block h-3 w-6" aria-hidden>
            <span className="absolute left-0 top-0 h-0.5 w-6 bg-fg" />
            <span className="absolute bottom-0 left-0 h-0.5 w-6 bg-fg" />
          </span>
        </button>
      </div>

      <dialog
        ref={menu}
        id="mobile-nav"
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
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 text-muted">
            {SITE.phone && SITE.phoneHref && <a href={SITE.phoneHref} className="text-lg text-fg">{SITE.phone}</a>}
            <a href={`mailto:${SITE.email}`} className="break-all">{SITE.email}</a>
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
    </header>
  );
}
