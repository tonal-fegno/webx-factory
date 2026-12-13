"use client";

import { useSyncExternalStore } from "react";
import { onCLS, onFCP, onINP, onLCP, onTTFB, type MetricWithAttribution as Metric } from "web-vitals/attribution";

export type { Metric };
import type { LogEntry } from "./types";

// ── Console log (filled by capture.ts) ───────────────────────────────────────
const noLogs: LogEntry[] = [];
function subscribeLogs(cb: () => void) {
  const w = window.__webx;
  if (!w) return () => {};
  w.subs.add(cb);
  return () => w.subs.delete(cb);
}
let logCache = { n: -1, logs: noLogs };
function logSnapshot() {
  const w = window.__webx;
  if (!w) return noLogs;
  if (w.n !== logCache.n) logCache = { n: w.n, logs: w.logs.slice() };
  return logCache.logs;
}
export function useLogs() {
  return useSyncExternalStore(subscribeLogs, logSnapshot, () => noLogs);
}

// ── Web vitals (Google's web-vitals library, live) ───────────────────────────
export type VitalName = "LCP" | "CLS" | "INP" | "FCP" | "TTFB";
export const THRESHOLDS: Record<VitalName, [number, number]> = {
  LCP: [2500, 4000],
  CLS: [0.1, 0.25],
  INP: [200, 500],
  FCP: [1800, 3000],
  TTFB: [800, 1800],
};
let vitals: Partial<Record<VitalName, Metric>> = {};
const vitalSubs = new Set<() => void>();
let started = false;
function startVitals() {
  if (started) return;
  started = true;
  const set = (m: Metric) => {
    vitals = { ...vitals, [m.name]: m };
    vitalSubs.forEach((f) => f());
  };
  const opts = { reportAllChanges: true };
  onLCP(set, opts);
  onCLS(set, opts);
  onINP(set, opts);
  onFCP(set, opts);
  onTTFB(set, opts);
}
export function useVitals() {
  return useSyncExternalStore(
    (cb) => {
      startVitals();
      vitalSubs.add(cb);
      return () => vitalSubs.delete(cb);
    },
    () => vitals,
    () => vitals,
  );
}
export function vitalsSnapshot() {
  return Object.fromEntries(Object.entries(vitals).map(([k, m]) => [k, `${fmtVital(k as VitalName, m.value)} (${m.rating})`]));
}
/** The element behind a vital, from web-vitals attribution (LCP element, biggest layout shift, slowest interaction). */
export function vitalTarget(m: Metric): string | null {
  const a = m.attribution as { target?: string; largestShiftTarget?: string; interactionTarget?: string; url?: string };
  const t = a.target ?? a.largestShiftTarget ?? a.interactionTarget ?? null;
  return t ? `${t}${a.url ? ` (${a.url})` : ""}` : a.url ?? null;
}
export function fmtVital(name: VitalName, v: number) {
  return name === "CLS" ? v.toFixed(3) : v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`;
}

// ── Resources (Resource Timing) ──────────────────────────────────────────────
/** When the toolbar loaded: JS and fetches after this are mostly the toolbar's own (axe-core, header checks). */
export const TOOLBAR_START = typeof performance !== "undefined" ? performance.now() : 0;
let resources: PerformanceResourceTiming[] = [];
const resSubs = new Set<() => void>();
let resObserver: PerformanceObserver | null = null;
function subscribeResources(cb: () => void) {
  if (!resObserver) {
    resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    resObserver = new PerformanceObserver((list) => {
      const seen = new Set(resources.map((r) => r.name + r.startTime));
      resources = [...resources, ...(list.getEntries() as PerformanceResourceTiming[]).filter((r) => !seen.has(r.name + r.startTime))];
      resSubs.forEach((f) => f());
    });
    resObserver.observe({ type: "resource", buffered: false });
  }
  resSubs.add(cb);
  return () => resSubs.delete(cb);
}
export function useResources() {
  return useSyncExternalStore(subscribeResources, () => resources, () => resources);
}
