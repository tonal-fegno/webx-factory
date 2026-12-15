#!/usr/bin/env node
// Run by .github/workflows/webx-zoho-merged.yml when a PR is merged. If the PR body carries the WebX marker
// (added by the Fix with AI workflow, or by hand:  <!-- webx-zoho {"key":"WX-6","itemId":"123"} -->),
// move that Zoho Sprints item to ZOHO_QA_STATUS (default "QA Ready") and comment with the PR link and summary.
//
// Env: PR_BODY, PR_URL, PR_NUMBER, PR_TITLE, MERGED_BY, ZOHO_* (see hub/zoho.mjs), optional ZOHO_QA_STATUS.
import { zohoConfigured, updateItem } from "../hub/zoho.mjs";

const env = process.env;
const body = env.PR_BODY ?? "";
const m = body.match(/<!--\s*webx-zoho\s+(\{[^]*?\})\s*-->/);
if (!m) {
  console.log("No webx-zoho marker in the PR body: nothing to update in Zoho.");
  process.exit(0);
}
let ref;
try {
  ref = JSON.parse(m[1]);
} catch {
  console.log("::warning::webx-zoho marker is not valid JSON; skipping.");
  process.exit(0);
}
if (!/^\d+$/.test(String(ref.itemId ?? ""))) {
  console.log("::warning::webx-zoho marker has no numeric itemId; skipping.");
  process.exit(0);
}
if (!zohoConfigured()) {
  console.log("::warning::ZOHO_* secrets are not set; skipping the Zoho update.");
  process.exit(0);
}

// The "What Claude changed" section of the PR, or the first lines of a hand-written body.
const section = body.match(/##\s*What Claude changed\s*\n([^]*?)(?=\n##\s|\n<!--|$)/)?.[1]?.trim();
const summary = (section || body.replace(/<!--[^]*?-->/g, "").trim()).split("\n").slice(0, 12).join("\n").slice(0, 1500);
const status = env.ZOHO_QA_STATUS || "QA Ready";
const comment = [
  `${ref.key ?? "Bug"} fixed in PR #${env.PR_NUMBER}: ${env.PR_TITLE}`,
  `Merged by ${env.MERGED_BY}: ${env.PR_URL}`,
  "",
  "What changed:",
  summary || "(no summary in the PR)",
  "",
  `Moved to ${status} by the WebX workflow. Please check it on the preview.`,
].join("\n");

const r = await updateItem(String(ref.itemId), { status, comment, sprintId: ref.sprintId });
console.log(`Zoho item ${ref.itemId}: status ${r.status} (sprint ${r.sprint}), comment ${r.comment ? "added" : "skipped"}`);
