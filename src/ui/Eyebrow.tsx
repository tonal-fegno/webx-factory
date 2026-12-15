import type { ReactNode } from "react";
import { LAYOUT } from "@/content/site";

/** The accent mark before an eyebrow label: a short rule or a dot (LAYOUT.eyebrow). Decorative. */
export function EyebrowMark({ mark = LAYOUT.eyebrow }: { mark?: "rule" | "dot" }) {
  return mark === "dot" ? (
    <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" />
  ) : (
    <span aria-hidden className="inline-block h-px w-8 shrink-0 bg-accent" />
  );
}

/** Small label above a heading, with the accent mark (rule or dot, from LAYOUT.eyebrow). */
export function Eyebrow({ children, className = "", mark }: { children: ReactNode; className?: string; mark?: "rule" | "dot" }) {
  return (
    <p className={`eyebrow flex items-center gap-3 ${className}`}>
      <EyebrowMark mark={mark} />
      {children}
    </p>
  );
}
