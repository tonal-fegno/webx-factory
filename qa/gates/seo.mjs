// Gate: SEO. Static checks on the exported HTML: title, description, canonical, Open Graph, one h1,
// lang, valid JSON-LD, image alts, robots.txt, sitemap.xml covering every public page.
import fs from "node:fs";
import path from "node:path";
import { OUT, listPages } from "../lib.mjs";

export const name = "SEO";

const attr = (html, re) => (html.match(re) ?? [])[1];

export async function run() {
  const errors = [];
  const warnings = [];
  const pages = listPages();
  const titles = new Map();
  for (const p of pages) {
    if (p.noindex) continue;
    const html = fs.readFileSync(p.file, "utf8");
    const at = (m) => `${p.url}: ${m}`;
    const title = attr(html, /<title>([^<]*)<\/title>/);
    if (!title) errors.push(at("missing <title>"));
    else {
      if (title.length > 65) warnings.push(at(`title is ${title.length} chars (aim ≤ 60)`));
      if (titles.has(title)) errors.push(at(`duplicate title, same as ${titles.get(title)}`));
      titles.set(title, p.url);
    }
    const desc = attr(html, /<meta name="description" content="([^"]*)"/);
    if (!desc) errors.push(at("missing meta description"));
    else if (desc.length < 50 || desc.length > 165) warnings.push(at(`description is ${desc.length} chars (aim 70–160)`));
    if (!/<link rel="canonical" href="[^"]+"/.test(html)) errors.push(at("missing canonical"));
    for (const og of ["og:title", "og:description", "og:image"]) if (!html.includes(`property="${og}"`)) errors.push(at(`missing ${og}`));
    if (!/<html[^>]* lang="[^"]+"/.test(html)) errors.push(at("missing <html lang>"));
    const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
    if (h1 !== 1) errors.push(at(`${h1} <h1> elements (need exactly 1)`));
    for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(m[1]); } catch { errors.push(at("invalid JSON-LD")); }
    }
    const noAlt = [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)].length;
    if (noAlt) errors.push(at(`${noAlt} <img> without alt`));
    if (/example\.com/.test(attr(html, /<link rel="canonical" href="([^"]+)"/) ?? "")) warnings.push(at("canonical uses example.com: set NEXT_PUBLIC_SITE_URL / SITE.url"));
  }
  const robots = path.join(OUT, "robots.txt");
  if (!fs.existsSync(robots)) errors.push("robots.txt missing");
  else if (!/Sitemap:/i.test(fs.readFileSync(robots, "utf8"))) errors.push("robots.txt has no Sitemap line");
  const sm = path.join(OUT, "sitemap.xml");
  if (!fs.existsSync(sm)) errors.push("sitemap.xml missing");
  else {
    const locs = new Set([...fs.readFileSync(sm, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
    for (const p of pages) if (!p.noindex && !locs.has(p.url)) errors.push(`sitemap.xml is missing ${p.url}`);
    for (const l of locs) if (!pages.some((p) => p.url === l)) errors.push(`sitemap.xml lists ${l} but no such page`);
  }
  if (!fs.existsSync(path.join(OUT, "og.jpg")) && !fs.existsSync(path.join(OUT, "og.png"))) errors.push("public/og.jpg missing (run npm run og)");
  return { pass: errors.length === 0, summary: `${errors.length} error(s), ${warnings.length} warning(s)`, details: [...errors, ...warnings.map((w) => `warning: ${w}`)] };
}
