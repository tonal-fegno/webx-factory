"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import "lenis/dist/lenis.css";

/**
 * Lenis smooth scrolling for mouse wheel / trackpad.
 * Touch devices keep native scrolling (Lenis default), and it is skipped entirely
 * when the visitor prefers reduced motion. Motion's useScroll reads window scroll,
 * so scroll-linked animations stay in sync.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      anchors: { offset: -80 },
      autoRaf: true,
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
