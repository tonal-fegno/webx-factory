import type { HttpCall } from "./types";

const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

/** A cURL that replays the failed call. Redacted values stay "[redacted]": put your own token back in to run it. */
export function toCurl({ req }: HttpCall) {
  const parts = [`curl -X ${req.method} ${q(req.url)}`];
  for (const [k, v] of Object.entries(req.headers)) parts.push(`-H ${q(`${k}: ${v}`)}`);
  if (req.body && !req.body.startsWith("[")) parts.push(`--data-raw ${q(req.body)}`);
  else if (req.body) parts.push(`# body: ${req.body}`);
  return parts.join(" \\\n  ");
}

/** Request + response as text for the bug report (goes into the Zoho description and the fix prompt). */
export function httpReport(h: HttpCall) {
  const lines = ["Request (cURL):", "```", toCurl(h), "```"];
  if (h.res) {
    lines.push(
      "",
      `Response: ${h.res.status} ${h.res.statusText}`.trim(),
      "```",
      ...Object.entries(h.res.headers).map(([k, v]) => `${k}: ${v}`),
      "",
      h.res.body ?? "(empty body)",
      "```",
    );
  } else lines.push("", "Response: none (network error, CORS or blocked request)");
  return lines.join("\n");
}
