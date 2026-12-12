#!/usr/bin/env node
// Cut a subject out of a studio photo with a plain background (black, white, grey, backdrop).
// Flood-fills the background from the image edges, softens the edge, trims, and writes a transparent PNG
// to assets/images/<name>-cut.png plus a preview on the theme accent in qa/report/cutout-preview-<name>.jpg.
//
//   npm run cutout -- brief/photo.jpg [name] [tolerance=24]
//
// Works well on clean studio shots (the Dom's Academy hero). For busy backgrounds use a proper matting
// tool (rembg, Photoshop "Remove background") and drop the PNG into assets/images yourself. ALWAYS look at the preview.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [src, nameArg, tolArg] = process.argv.slice(2);
if (!src) { console.error("Usage: npm run cutout -- <image> [name] [tolerance]"); process.exit(1); }
const name = (nameArg ?? path.parse(src).name).toLowerCase().replace(/[^a-z0-9]+/g, "-");
const tol = Number(tolArg ?? 24);

const { data, info } = await sharp(src).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: ch } = info;
const px = (i) => [data[i * ch], data[i * ch + 1], data[i * ch + 2]];

// Background colour = median of the border pixels.
const border = [];
for (let x = 0; x < w; x += 4) border.push(px(x), px((h - 1) * w + x));
for (let y = 0; y < h; y += 4) border.push(px(y * w), px(y * w + w - 1));
const med = [0, 1, 2].map((c) => border.map((p) => p[c]).sort((a, b) => a - b)[border.length >> 1]);
const dist = (i) => { const p = px(i); return Math.hypot(p[0] - med[0], p[1] - med[1], p[2] - med[2]); };

// Flood fill from every border pixel that is close to the background colour.
const bg = new Uint8Array(w * h);
const stack = [];
const seed = (i) => { if (!bg[i] && dist(i) < tol) { bg[i] = 1; stack.push(i); } };
for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
while (stack.length) {
  const i = stack.pop(); const x = i % w; const y = (i / w) | 0;
  if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
}

// Alpha: background 0, subject 255, background pixels near the threshold get partial alpha for a soft edge.
const alpha = Buffer.alloc(w * h);
for (let i = 0; i < w * h; i++) alpha[i] = bg[i] ? Math.max(0, Math.min(255, ((dist(i) - tol * 0.5) / (tol * 0.5)) * 255)) : 255;
const softAlpha = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer();

fs.mkdirSync("assets/images", { recursive: true });
const out = `assets/images/${name}-cut.png`;
const rgba = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) {
  rgba[i * 4] = data[i * ch]; rgba[i * 4 + 1] = data[i * ch + 1]; rgba[i * 4 + 2] = data[i * ch + 2]; rgba[i * 4 + 3] = softAlpha[i];
}
const png = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 }).png().toFile(out);

const theme = fs.readFileSync("src/app/globals.css", "utf8").match(/themes\/([\w-]+)\.css/)?.[1] ?? "ink";
const accent = fs.readFileSync(`src/themes/${theme}.css`, "utf8").match(/--color-accent:\s*(#[0-9a-fA-F]{6})/)?.[1] ?? "#d11f27";
fs.mkdirSync("qa/report", { recursive: true });
const cut = await sharp(out).resize({ height: 900, fit: "inside" }).toBuffer();
const meta = await sharp(cut).metadata();
await sharp({ create: { width: meta.width + 80, height: meta.height + 80, channels: 3, background: accent } })
  .composite([{ input: cut, top: 40, left: 40 }]).jpeg().toFile(`qa/report/cutout-preview-${name}.jpg`);
console.log(`${out} written (background ${med.join(",")}, tolerance ${tol}). Check qa/report/cutout-preview-${name}.jpg, then run npm run images.`);
