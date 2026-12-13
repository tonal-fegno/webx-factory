"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * prefers-reduced-motion that is hydration-safe: the server and the first client render both say "false",
 * then React re-renders with the real value. Use it (not Motion's useReducedMotion) when the answer changes markup.
 */
export function useReduced() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
