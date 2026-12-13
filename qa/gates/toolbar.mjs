// Gate: the WebX preview toolbar must not ship to production. Fails if any trace of it is in out/.
// (Run `npm run gates`, which builds without WEBX_TOOLBAR. A preview build in out/ fails this on purpose.)
import fs from "node:fs";
import path from "node:path";
import { OUT } from "../lib.mjs";

export const name = "Preview toolbar not in production";

const MARKERS = ["webx-toolbar", "webx-capture", "__webx"];

export async function run() {
  const hits = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html|js|txt|json)$/.test(e.name)) {
        const t = fs.readFileSync(p, "utf8");
        const m = MARKERS.find((k) => t.includes(k));
        if (m) hits.push(`${path.relative(OUT, p)} contains "${m}"`);
      }
    }
  })(OUT);
  return {
    pass: hits.length === 0,
    summary: hits.length ? `toolbar code found in ${hits.length} file(s)` : "no toolbar code in out/",
    details: hits.length ? [...hits.slice(0, 10), "Build without WEBX_TOOLBAR=1 (npm run build) before running gates."] : [],
  };
}
