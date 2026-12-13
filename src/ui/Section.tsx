import type { ReactNode } from "react";

const tones = {
  bg: "bg-bg",
  surface: "bg-surface",
  accent: "bg-accent text-on-accent",
} as const;

export type Tone = keyof typeof tones;

/** Standard section: vertical rhythm, container width, optional top border. */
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
  return (
    <section
      aria-labelledby={labelledBy}
      className={`relative ${tones[tone]} ${border ? "border-t border-line" : ""} ${tight ? "py-16 md:py-20" : "py-24 md:py-32"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
    </section>
  );
}
