import type { ReactNode } from "react";
import { LAYOUT } from "@/content/site";

const tones = {
  bg: "bg-bg",
  surface: "bg-surface",
  accent: "bg-accent text-on-accent",
} as const;

export type Tone = keyof typeof tones;

/**
 * Standard section: vertical rhythm, container width, optional top border.
 * LAYOUT.sections = "seamless": every section on the page background and no rules (tone "accent" still shows).
 */
export function Section({
  labelledBy,
  tone = "bg",
  border = false,
  tight = false,
  className = "",
  children,
}: {
  labelledBy?: string;
  tone?: Tone;
  border?: boolean;
  tight?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const seamless = LAYOUT.sections === "seamless";
  const bg = seamless && tone === "surface" ? tones.bg : tones[tone];
  const rule = border && !seamless;
  return (
    <section
      aria-labelledby={labelledBy}
      className={`relative ${bg} ${rule ? "border-t border-line" : ""} ${tight ? "py-16 md:py-20" : "py-24 md:py-32"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
    </section>
  );
}
