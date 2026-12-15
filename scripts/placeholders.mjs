#!/usr/bin/env node
// Generates neutral SAMPLE images into assets/images so the starter renders before real photos arrive.
// Delete assets/images/* and public/img/* when the client's photos are in.
import fs from "node:fs";
import sharp from "sharp";

const OUT = "assets/images";
fs.mkdirSync(OUT, { recursive: true });

const tones = [
  ["#3a3a3a", "#151515"],
  ["#4a4239", "#1b1814"],
  ["#2f3b38", "#121816"],
  ["#3b3340", "#151217"],
];

function photo(w, h, i, label) {
  const [a, b] = tones[i % tones.length];
  const cx = (0.3 + 0.4 * ((i * 37) % 10) / 10) * w;
  const cy = (0.35 + 0.3 * ((i * 53) % 10) / 10) * h;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <radialGradient id="l" cx="${cx / w}" cy="${cy / h}" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#l)"/>
  <circle cx="${w * 0.5}" cy="${h * 0.38}" r="${Math.min(w, h) * 0.12}" fill="#fff" fill-opacity=".08"/>
  <rect x="${w * 0.32}" y="${h * 0.52}" width="${w * 0.36}" height="${h * 0.5}" rx="${w * 0.12}" fill="#fff" fill-opacity=".08"/>
  <text x="${w / 2}" y="${h - 40}" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(w / 28)}" fill="#fff" fill-opacity=".35" letter-spacing="4">SAMPLE · ${label.toUpperCase()}</text>
</svg>`;
}

// Cut-out style figure on transparent background (for the spotlight hero).
// Vector, so it is rasterised at 1600px wide: a 3x phone needs ~1060px, 1600 covers the 1600w step.
const cutout = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2240" viewBox="0 0 1000 1400">
  <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d4c8"/><stop offset="1" stop-color="#8d887d"/></linearGradient></defs>
  <g fill="url(#s)">
    <circle cx="500" cy="250" r="130"/>
    <path d="M300 430 Q500 360 700 430 L780 900 Q760 960 700 960 L690 1400 L560 1400 L520 1000 L480 1000 L440 1400 L310 1400 L300 960 Q240 960 220 900 Z"/>
    <path d="M700 440 L960 300 L990 360 L760 560 Z"/>
  </g>
</svg>`;

const jobs = [
  ["hero-cutout.png", cutout, true],
  ["hero-photo.jpg", photo(1800, 1200, 0, "hero")],
  ["about.jpg", photo(1200, 1500, 1, "about")],
  ...[1, 2, 3].map((n) => [`service-${n}.jpg`, photo(1000, 1250, n, `service ${n}`)]),
  ...[1, 2, 3, 4].map((n) => [`team-${n}.jpg`, photo(900, 1125, n + 1, `team ${n}`)]),
  ["gallery-1.jpg", photo(1600, 1200, 2, "gallery")],
  ["gallery-2.jpg", photo(900, 1350, 3, "gallery")],
  ["gallery-3.jpg", photo(1000, 1000, 0, "gallery")],
  ["gallery-4.jpg", photo(1000, 1000, 1, "gallery")],
];

for (const [file, svg, png] of jobs) {
  const s = sharp(Buffer.from(svg));
  await (png ? s.png() : s.jpeg({ quality: 82 })).toFile(`${OUT}/${file}`);
  console.log(file);
}
