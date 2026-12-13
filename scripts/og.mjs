#!/usr/bin/env node
// Renders public/og.jpg (1200×630 social share image) from the site name, tagline and active theme colours.
// For a bespoke design, replace public/og.jpg with an exported image of the same size.
//   npm run og                       uses assets/images/hero-cutout.png if present
//   npm run og -- assets/images/x.png
import fs from "node:fs";
import sharp from "sharp";

const site = fs.readFileSync("src/content/site.ts", "utf8");
const pick = (k) => site.match(new RegExp(`\\b${k}:\\s*"([^"]+)"`))?.[1] ?? "";
const name = pick("name");
const tagline = pick("tagline");
const theme = fs.readFileSync("src/app/globals.css", "utf8").match(/themes\/([\w-]+)\.css/)?.[1] ?? "ink";
const css = fs.readFileSync(`src/themes/${theme}.css`, "utf8");
const tok = (k) => css.match(new RegExp(`--color-${k}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1];
const [bg, fg, accent, muted] = [tok("bg") ?? "#0a0a0a", tok("fg") ?? "#ffffff", tok("accent") ?? "#d11f27", tok("muted") ?? "#999999"];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const words = tagline.split(" ");
const lines = [];
for (const w of words) {
  const last = lines[lines.length - 1];
  if (last && (last + " " + w).length <= 16) lines[lines.length - 1] = last + " " + w;
  else lines.push(w);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${bg}"/>
  <circle cx="930" cy="330" r="290" fill="${accent}"/>
  <text x="72" y="96" font-family="sans-serif" font-size="24" font-weight="700" letter-spacing="5" fill="${muted}">${esc(name.toUpperCase())}</text>
  ${lines.slice(0, 3).map((l, i) => `<text x="68" y="${250 + i * 96}" font-family="sans-serif" font-size="92" font-weight="800" fill="${fg}">${esc(l.toUpperCase())}</text>`).join("\n  ")}
  <rect x="72" y="540" width="64" height="4" fill="${accent}"/>
</svg>`;

const layers = [];
const cut = process.argv[2] ?? "assets/images/hero-cutout.png";
if (fs.existsSync(cut)) {
  const fig = await sharp(cut).resize({ height: 560, fit: "inside" }).png().toBuffer();
  const { width } = await sharp(fig).metadata();
  layers.push({ input: fig, top: 70, left: Math.round(930 - width / 2) });
}
fs.mkdirSync("public", { recursive: true });
await sharp(Buffer.from(svg)).composite(layers).jpeg({ quality: 86 }).toFile("public/og.jpg");
console.log(`public/og.jpg written (${theme} theme)`);
