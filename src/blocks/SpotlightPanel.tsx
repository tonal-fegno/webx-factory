"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Award-site "cursor spotlight": a soft light on a dark panel follows the pointer with a short lag and shows a fine
 * dot grid around it; it rests at its spot when the pointer leaves, on touch screens and under reduced motion.
 * Pure CSS custom properties, no re-renders. Use behind a hero or a product frame on tech/software pages.
 */
export function SpotlightPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--sx", `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty("--sy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const leave = () => {
    ref.current?.style.removeProperty("--sx");
    ref.current?.style.removeProperty("--sy");
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`spotlight relative overflow-hidden rounded-[var(--radius-card)] bg-surface ${className}`}
    >
      <div aria-hidden className="spotlight__light pointer-events-none absolute inset-0" />
      <div className="relative">{children}</div>
    </div>
  );
}
