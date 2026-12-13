// Gate: security headers. Checks vercel.json defines the required headers, that they are actually
// served, and that the CSP has no unsafe-eval / wildcard sources.
import { BASE, vercelHeaders } from "../lib.mjs";

export const name = "Security headers";

const REQUIRED = ["Content-Security-Policy", "Strict-Transport-Security", "X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy", "Cross-Origin-Opener-Policy"];

export async function run() {
  const issues = [];
  const prod = vercelHeaders({ local: false });
  for (const h of REQUIRED) if (!prod[h]) issues.push(`vercel.json is missing ${h}`);
  const csp = prod["Content-Security-Policy"] ?? "";
  if (/unsafe-eval/.test(csp)) issues.push("CSP allows 'unsafe-eval'");
  if (/(^|\s)\*(\s|;|$)/.test(csp)) issues.push("CSP has a bare * source");
  for (const d of ["default-src", "frame-ancestors", "object-src", "base-uri", "form-action"]) if (!csp.includes(d)) issues.push(`CSP is missing ${d}`);
  if (!/max-age=(\d+)/.test(prod["Strict-Transport-Security"] ?? "") || Number(RegExp.$1) < 31536000) issues.push("HSTS max-age should be ≥ 1 year");
  const res = await fetch(BASE + "/");
  for (const h of REQUIRED) if (h !== "Strict-Transport-Security" && !res.headers.get(h)) issues.push(`served response lacks ${h}`);
  return { pass: issues.length === 0, summary: issues.length ? `${issues.length} issue(s)` : `${REQUIRED.length} headers set, CSP strict`, details: issues };
}
