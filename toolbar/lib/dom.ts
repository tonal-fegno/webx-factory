import type { Target } from "./types";

export const HOST_ID = "webx-toolbar";

const cssEsc = (s: string) => (typeof CSS !== "undefined" && CSS.escape ? CSS.escape(s) : s.replace(/[^\w-]/g, "\\$&"));

/** A short, stable CSS selector for an element (ids first, then tag:nth-of-type up the tree). */
export function selectorFor(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.documentElement && parts.length < 6) {
    if (node.id && document.querySelectorAll(`#${cssEsc(node.id)}`).length === 1) {
      parts.unshift(`#${cssEsc(node.id)}`);
      break;
    }
    let part = node.tagName.toLowerCase();
    const label = node.getAttribute("aria-labelledby");
    if (label && node.tagName === "SECTION") part += `[aria-labelledby="${label}"]`;
    else {
      const parent: Element | null = node.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter((c) => c.tagName === node!.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
      }
    }
    parts.unshift(part);
    if (label && node.tagName === "SECTION") break;
    node = node.parentElement;
  }
  return parts.join(" > ");
}

/** The section the element sits in, named by its heading, so a developer (or agent) can find the block. */
export function sectionOf(el: Element): string | null {
  const s = el.closest("section, header, footer, nav");
  if (!s) return null;
  const id = s.getAttribute("aria-labelledby");
  const h = (id && document.getElementById(id)) || s.querySelector("h1, h2, h3");
  const tag = s.tagName.toLowerCase();
  const text = (h as HTMLElement | null)?.innerText?.replace(/\s+/g, " ").trim();
  return text ? `${tag} "${text.slice(0, 80)}"${id ? ` (#${id})` : ""}` : tag;
}

export function describe(el: Element): Target {
  const r = el.getBoundingClientRect();
  const html = el.outerHTML.replace(/\s+/g, " ");
  return {
    selector: selectorFor(el),
    snippet: html.length > 300 ? html.slice(0, 300) + "…" : html,
    section: sectionOf(el),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
  };
}

export function isToolbar(el: Element | null) {
  return !!el && (el.id === HOST_ID || !!el.closest?.(`#${HOST_ID}`));
}

/** Scroll an element into view and return it, if the selector still matches. */
export function reveal(selector: string) {
  let el: Element | null = null;
  try {
    el = document.querySelector(selector);
  } catch {
    return null;
  }
  el?.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
  return el;
}
