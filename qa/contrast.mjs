#!/usr/bin/env node
// Checks the active theme's colour tokens against WCAG AA (4.5:1 for text, 3:1 for large display text / UI).
// Run on its own (`npm run contrast`) while choosing colours, and as a gate.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const name = "Theme contrast";

function activeTheme() {
  const g = fs.readFileSync("src/app/globals.css", "utf8");
  const m = g.match(/@import\s+"\.\.\/themes\/([\w-]+)\.css"/);
  return m ? `src/themes/${m[1]}.css` : null;
}

function tokens(file) {
  const css = fs.readFileSync(file, "utf8");
  return Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)].map((m) => [m[1], m[2]]));
}

function lum(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// [foreground, background, minimum, what it is used for]
const PAIRS = [
  ["fg", "bg", 4.5, "body text"],
  ["muted", "bg", 4.5, "secondary text"],
  ["fg", "surface", 4.5, "text on panels"],
  ["muted", "surface", 4.5, "secondary text on panels"],
  ["muted", "surface-2", 3, "captions on image placeholders"],
  ["on-accent", "accent", 4.5, "button label"],
  ["accent-ink", "bg", 4.5, "accent text / links"],
  ["accent-ink", "surface", 4.5, "accent text on panels"],
  ["bg", "fg", 4.5, "button hover (inverted)"],
];

export async function run() {
  const file = activeTheme();
  if (!file) return { pass: false, summary: "no theme import found in globals.css", details: [] };
  const t = tokens(file);
  const issues = [];
  const rows = [];
  for (const [f, b, min, use] of PAIRS) {
    if (!t[f] || !t[b]) { issues.push(`${path.basename(file)}: --color-${!t[f] ? f : b} missing or not a hex value`); continue; }
    const r = ratio(t[f], t[b]);
    rows.push(`${f} on ${b}: ${r.toFixed(2)}:1 (${use})`);
    if (r < min) issues.push(`${f} (${t[f]}) on ${b} (${t[b]}) is ${r.toFixed(2)}:1, needs ${min}:1 for ${use}`);
  }
  return { pass: issues.length === 0, summary: `${path.basename(file)}: ${issues.length ? `${issues.length} pair(s) fail` : `all ${PAIRS.length} pairs pass AA`}`, details: [...issues, ...rows] };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = await run();
  console.log(r.summary);
  for (const d of r.details) console.log("  " + d);
  process.exit(r.pass ? 0 : 1);
}
