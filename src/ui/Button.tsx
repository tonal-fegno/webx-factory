import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "group inline-flex items-center justify-center gap-3 rounded-[var(--radius-btn)] px-6 py-4 text-sm font-semibold uppercase tracking-[0.16em] transition-[background,color,border-color,transform] duration-300 ease-[var(--ease-brand)] active:scale-[0.98]";

const styles = {
  primary: "bg-accent text-on-accent hover:bg-fg hover:text-bg",
  ghost: "border border-line text-fg hover:border-fg hover:bg-fg hover:text-bg",
  inverse: "bg-bg text-fg hover:bg-fg hover:text-bg",
} as const;

export type ButtonVariant = keyof typeof styles;

/** Link styled as a button. Internal hrefs use next/link; http/mailto/tel use <a>. */
export function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
}) {
  const cls = `${base} ${styles[variant]} ${className}`;
  const external = /^(https?:|mailto:|tel:)/.test(href);
  const inner = (
    <>
      {children}
      {arrow && (
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      )}
    </>
  );
  return external ? (
    <a href={href} className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
