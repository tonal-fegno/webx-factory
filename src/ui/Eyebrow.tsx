import type { ReactNode } from "react";

/** Small label above a heading, with the accent rule. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-3 ${className}`}>
      <span aria-hidden className="inline-block h-px w-8 bg-accent" />
      {children}
    </p>
  );
}
