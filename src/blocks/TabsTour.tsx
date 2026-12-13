"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type Tab = { label: string; title: string; body: string; visual: ReactNode };

/**
 * Software tour: 3–6 jobs, one at a time, in a frame that stays still. Click or arrow keys, never timed.
 * ARIA tabs (tablist/tab/tabpanel) with a roving tabindex; selection follows focus. The first panel is open in the HTML;
 * the others are hidden="until-found" so find-in-page still reaches them (Modern Web Guidance: tabs).
 * `visual` is any node: an AppFrame with a screenshot, a Pic, a diagram.
 */
export function TabsTour({ id, label, items }: { id: string; label: string; items: Tab[] }) {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // find-in-page opened a hidden panel (beforematch bubbles): select its tab
    const el = root.current;
    const onMatch = (e: Event) => {
      const i = panels.current.indexOf(e.target as HTMLDivElement);
      if (i >= 0) setSel(i);
    };
    el?.addEventListener("beforematch", onMatch);
    return () => el?.removeEventListener("beforematch", onMatch);
  }, []);
  const onKey = (e: KeyboardEvent) => {
    const n = items.length;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (sel + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (sel - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setSel(next);
    tabs.current[next]?.focus();
  };
  return (
    <div ref={root} className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="vertical"
        onKeyDown={onKey}
        className="flex gap-2 overflow-x-auto pb-2 lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {items.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === sel}
            tabIndex={i === sel ? 0 : -1}
            onClick={() => setSel(i)}
            className="group shrink-0 rounded-[var(--radius-card)] border border-transparent px-5 py-4 text-left transition-colors hover:bg-surface aria-selected:border-line aria-selected:bg-surface"
          >
            <span className="flex items-center gap-3 font-semibold">
              <span aria-hidden className="h-4 w-0.5 bg-line transition-colors group-aria-selected:bg-accent" />
              {t.label}
            </span>
            <span className="mt-2 hidden pl-[1.1rem] text-sm leading-relaxed text-muted lg:group-aria-selected:block">{t.title}</span>
          </button>
        ))}
      </div>
      <div className="lg:col-span-8">
        {items.map((t, i) => (
          <div
            key={t.label}
            ref={(el) => {
              panels.current[i] = el;
            }}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${i}`}
            tabIndex={i === sel ? 0 : undefined}
            hidden={i === sel ? undefined : ("until-found" as unknown as boolean)}
          >
            {t.visual}
            <h3 className="display mt-6 text-3xl">{t.title}</h3>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">{t.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
