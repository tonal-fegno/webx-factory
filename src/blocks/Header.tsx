"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV, PRIMARY_CTA, SITE } from "@/content/site";
import { Logo } from "@/ui/Logo";

/** Fixed header: transparent over the hero, solid after scroll. Full-screen mobile menu with Esc to close. */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = [{ href: "/", label: "Home" }, ...NAV];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color] duration-500 ${
        scrolled || open ? "border-b border-line bg-bg/90 backdrop-blur-sm" : "border-b border-transparent"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
        Skip to content
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.shortName} home`} onClick={() => setOpen(false)}>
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
          className="relative z-50 -mr-2 flex h-11 w-11 items-center justify-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-3 w-6" aria-hidden>
            <span className={`absolute left-0 top-0 h-0.5 w-6 bg-fg transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
            <span className={`absolute bottom-0 left-0 h-0.5 w-6 bg-fg transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      <div
        id="mobile-nav"
        data-lenis-prevent
        hidden={!open}
        className="fixed inset-0 top-18 z-40 h-[calc(100dvh-4.5rem)] overflow-y-auto bg-bg px-5 pb-10 pt-6 md:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item, i) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="display flex items-baseline justify-between py-5 text-5xl">
                  {item.label}
                  <span className="text-sm font-normal tracking-normal text-muted">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 text-muted">
            <a href={SITE.phoneHref} className="text-lg text-fg">{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="break-all">{SITE.email}</a>
          </div>
          <Link
            href={PRIMARY_CTA.href}
            onClick={() => setOpen(false)}
            className="mt-8 block rounded-[var(--radius-btn)] bg-accent px-6 py-4 text-center text-sm font-semibold uppercase tracking-[0.18em] text-on-accent"
          >
            {PRIMARY_CTA.label}
          </Link>
        </nav>
      </div>
    </header>
  );
}
