#!/usr/bin/env node
// Zoho Sprints client for the WebX Hub. Credentials come from .env.local (never committed):
//
//   ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN   Self Client at https://api-console.zoho.com, scope ZohoSprints.items.ALL,ZohoSprints.projects.READ
//   ZOHO_TEAM_ID        workspace (team) id: Zoho Sprints → Settings, or the number in the Sprints URL
//   ZOHO_PROJECT_ID     project the bugs go to
//   optional: ZOHO_SPRINT_ID (default: the project's backlog), ZOHO_BUG_TYPE_ID, ZOHO_PRIORITY_<LOW|MEDIUM|HIGH>_ID,
//             ZOHO_ACCOUNTS_URL (default https://accounts.zoho.com), ZOHO_SPRINTS_API (default https://sprintsapi.zoho.com/zsapi),
//             ZOHO_ITEM_URL (link template, {team} {project} {itemId} {itemNo}), ZOHO_ITEM_MODULE_ID (for comments)
//
//   node hub/zoho.mjs check     verify the credentials and print the ids the relay will use
import path from "node:path";

const env = process.env;
const REQUIRED = ["ZOHO_CLIENT_ID", "ZOHO_CLIENT_SECRET", "ZOHO_REFRESH_TOKEN", "ZOHO_TEAM_ID", "ZOHO_PROJECT_ID"];
export const zohoConfigured = () => REQUIRED.every((k) => env[k]);

let token = null;
let expires = 0;
async function accessToken() {
  if (token && Date.now() < expires) return token;
  const u = new URL("/oauth/v2/token", env.ZOHO_ACCOUNTS_URL ?? "https://accounts.zoho.com");
  u.search = new URLSearchParams({ refresh_token: env.ZOHO_REFRESH_TOKEN, client_id: env.ZOHO_CLIENT_ID, client_secret: env.ZOHO_CLIENT_SECRET, grant_type: "refresh_token" });
  const j = await (await fetch(u, { method: "POST" })).json();
  if (!j.access_token) throw new Error(`Zoho token refresh failed: ${JSON.stringify(j)}`);
  token = j.access_token;
  expires = Date.now() + ((j.expires_in ?? 3600) - 120) * 1000;
  return token;
}

async function api(path, { method = "GET", query, form, body } = {}) {
  const u = new URL((env.ZOHO_SPRINTS_API ?? "https://sprintsapi.zoho.com/zsapi") + path);
  for (const [k, v] of Object.entries(query ?? {})) u.searchParams.set(k, String(v));
  const r = await fetch(u, {
    method,
    headers: { Authorization: `Zoho-oauthtoken ${await accessToken()}`, "X-convert-response": "true" },
    body: form ? new URLSearchParams(form) : body,
  });
  const text = await r.text();
  let j;
  try {
    j = JSON.parse(text);
  } catch {
    j = { raw: text };
  }
  if (!r.ok || j.status === "failed" || j.status === "error") throw new Error(`Zoho ${method} ${path} → ${r.status} ${text.slice(0, 400)}`);
  return j.data ?? j;
}

/** First value in a nested response whose key matches. */
function find(obj, re) {
  if (!obj || typeof obj !== "object") return undefined;
  for (const [k, v] of Object.entries(obj)) if (re.test(k) && (typeof v === "string" || typeof v === "number")) return String(v);
  for (const v of Object.values(obj)) {
    const f = find(v, re);
    if (f !== undefined) return f;
  }
  return undefined;
}

let ids = null;
export async function resolveIds() {
  if (ids) return ids;
  const t = env.ZOHO_TEAM_ID;
  const p = env.ZOHO_PROJECT_ID;
  let sprint = env.ZOHO_SPRINT_ID;
  let projNo = "";
  if (!sprint) {
    // The project list has no backlog id; this endpoint returns only that.
    const d = await api(`/team/${t}/projects/${p}/`, { query: { action: "getbacklog" } });
    sprint = find(d, /^backlogId$/i);
    if (!sprint) throw new Error(`No backlog found for project ${p} in workspace ${t}; set ZOHO_SPRINT_ID`);
  }
  try {
    projNo = find(await api(`/team/${t}/projects/${p}/`, { query: { action: "details" } }), /^projNo$/i) ?? "";
  } catch {}
  let bug = env.ZOHO_BUG_TYPE_ID;
  if (!bug) {
    const d = await api(`/team/${t}/projects/${p}/itemtype/`, { query: { action: "data", index: 1, range: 50 } });
    bug = (d.projItemTypes ?? []).find((x) => /^bug$/i.test(x.itemTypeName))?.projItemTypeId;
    if (!bug) throw new Error("No 'Bug' item type in this project; set ZOHO_BUG_TYPE_ID");
  }
  const priority = { Low: env.ZOHO_PRIORITY_LOW_ID, Medium: env.ZOHO_PRIORITY_MEDIUM_ID, High: env.ZOHO_PRIORITY_HIGH_ID };
  if (!priority.Low || !priority.Medium || !priority.High) {
    const d = await api(`/team/${t}/projects/${p}/priority/`, { query: { action: "data", index: 1, range: 50 } });
    for (const x of d.projPriorities ?? []) if (x.priorityName in priority && !priority[x.priorityName]) priority[x.priorityName] = x.projPriorityId;
  }
  ids = { team: t, project: p, projNo, sprint, bug, priority };
  return ids;
}

/** People in the project, for "Assign to". Cached for 10 minutes. Returns [{ id, name, email }]. */
let members = null;
let membersAt = 0;
export async function projectMembers() {
  if (members && Date.now() - membersAt < 600_000) return members;
  const i = await resolveIds();
  let d;
  try {
    d = await api(`/team/${i.team}/projects/${i.project}/users/`, { query: { action: "data", index: 1, range: 200 } });
  } catch (e) {
    // Project users need a scope some tokens lack; the workspace list (ZohoSprints.teamusers.READ) is a good stand-in.
    try {
      d = await api(`/team/${i.team}/users/`, { query: { action: "data", index: 1, range: 200, type: 1 } });
    } catch (e2) {
      throw new Error(`${e.message} | workspace users: ${e2.message}`);
    }
  }
  members = parseUsers(d);
  membersAt = Date.now();
  return members;
}

/**
 * Zoho returns users as positional rows ({ userIds, userJObj: { id: [...] }, user_prop: { displayName: 0, emailId: 1 } }),
 * or as objects in the converted format. Read either; never guess positions that user_prop does not name.
 */
function parseUsers(d) {
  const out = [];
  if (d?.userJObj && d?.user_prop) {
    const at = (row, k) => (typeof d.user_prop[k] === "number" ? row[d.user_prop[k]] : undefined);
    for (const id of d.userIds ?? Object.keys(d.userJObj)) {
      const row = d.userJObj[id];
      if (Array.isArray(row)) out.push({ id: String(id), name: String(at(row, "displayName") ?? at(row, "userName") ?? id), email: at(row, "emailId") ?? "" });
    }
    return out;
  }
  // Converted format: objects whose keys vary by API version (userId / zsuserId, displayName / userDisplayName / name).
  const pick = (o, re) => Object.entries(o).find(([k, v]) => re.test(k) && (typeof v === "string" || typeof v === "number"))?.[1];
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    const id = pick(v, /^(zs)?user_?id$|^id$/i);
    const name = pick(v, /^(user)?(display)?_?name$/i);
    if (id && typeof name === "string") out.push({ id: String(id), name, email: pick(v, /^(email|emailid|mail)$/i) ?? "" });
    else Object.values(v).forEach(walk);
  };
  walk(d);
  // userDisplayName maps { id: name } in some responses
  if (!out.length && d?.userDisplayName && typeof d.userDisplayName === "object")
    for (const [id, name] of Object.entries(d.userDisplayName)) if (typeof name === "string") out.push({ id, name, email: "" });
  return [...new Map(out.map((u) => [u.id, u])).values()];
}

// Zoho renders the description as HTML; the report quotes page markup, so show it as text.
const escapeHtml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Create a Bug item in the backlog (or ZOHO_SPRINT_ID). Returns { itemId, itemNo, url }. */
export async function createBug({ title, description, priority = "Medium", assignee }) {
  const i = await resolveIds();
  const form = { name: title.slice(0, 250), projitemtypeid: i.bug, description: escapeHtml(description).replace(/\n/g, "<br>") };
  if (i.priority[priority]) form.projpriorityid = i.priority[priority];
  if (assignee) form.users = JSON.stringify([String(assignee)]);
  const d = await api(`/team/${i.team}/projects/${i.project}/sprints/${i.sprint}/item/`, { method: "POST", form });
  const itemId = find(d, /^(itemId|addedItemId)$/i) ?? find(d, /itemid/i);
  const itemNo = find(d, /^itemNo$/i) ?? "";
  const tpl = env.ZOHO_ITEM_URL ?? "https://sprints.zoho.com/team/{team}";
  const url = tpl.replace("{team}", env.ZOHO_TEAM_NAME ?? "").replace("{project}", i.projNo).replace("{itemId}", itemId ?? "").replace("{itemNo}", itemNo);
  return { itemId, itemNo, url, sprintId: i.sprint };
}

/** Sprint ids an item may have moved to since it was created: upcoming and active sprints. */
async function openSprints() {
  const i = await resolveIds();
  const d = await api(`/team/${i.team}/projects/${i.project}/sprints/`, { query: { action: "data", index: 1, range: 100, type: "[1,2]" } }).catch(() => ({}));
  const ids = new Set(Array.isArray(d.sprintIds) ? d.sprintIds.map(String) : []);
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) (/^sprintId$/i.test(k) && (typeof x === "string" || typeof x === "number") ? ids.add(String(x)) : walk(x));
  };
  walk(d);
  return [...ids];
}

/** The project's status id for a name like "QA Ready" (case and spaces ignored). */
export async function statusId(name) {
  const i = await resolveIds();
  const d = await api(`/team/${i.team}/projects/${i.project}/itemstatus/`, { query: { action: "data", index: 1, range: 100 } });
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, "");
  const list = d.statuses ?? [];
  const s = list.find((x) => norm(x.statusName) === norm(name));
  if (!s) throw new Error(`No status "${name}" in this project (has: ${list.map((x) => x.statusName).join(", ")})`);
  return String(s.statusId);
}

/** Module id of work items (DefaultModule_3), needed for comments. */
async function itemModuleId() {
  if (env.ZOHO_ITEM_MODULE_ID) return env.ZOHO_ITEM_MODULE_ID;
  const i = await resolveIds();
  const d = await api(`/team/${i.team}/settings/customization/modules/`, { query: { action: "data", index: 1, range: 250 } });
  const m = (d.custommodules ?? []).find((x) => x.referenceName === "DefaultModule_3" || x.moduleName === "item");
  if (!m) throw new Error("Item module not found; set ZOHO_ITEM_MODULE_ID");
  return String(m.moduleId);
}

/**
 * Move an item to a status and comment on it. The item may have left the backlog for a sprint since it was
 * created, so try the sprint it was created in, then the backlog, then every upcoming/active sprint.
 */
export async function updateItem(itemId, { status, comment, sprintId }) {
  const i = await resolveIds();
  const result = {};
  if (status) {
    const sid = await statusId(status);
    const tried = [...new Set([sprintId, i.sprint, ...(await openSprints())].filter(Boolean).map(String))];
    let last;
    for (const s of tried) {
      try {
        await api(`/team/${i.team}/projects/${i.project}/sprints/${s}/item/${itemId}/`, { method: "POST", form: { statusid: sid } });
        result.sprint = s;
        break;
      } catch (e) {
        last = e;
      }
    }
    if (!result.sprint) throw new Error(`Could not move item ${itemId} (tried ${tried.length} sprints): ${last?.message}`);
    result.status = status;
  }
  if (comment) {
    const mod = await itemModuleId();
    await api(`/team/${i.team}/projects/${i.project}/modules/${mod}/entity/${itemId}/notes/`, { method: "POST", form: { action: "addnotes", name: escapeHtml(comment).replace(/\n/g, "<br>") } });
    result.comment = true;
  }
  return result;
}

/** Attach the screenshot to the item. Best effort: the relay keeps the local copy either way. */
export async function attachScreenshot(itemId, file, buf) {
  const i = await resolveIds();
  const fd = new FormData();
  fd.append("action", "attachment");
  fd.append("uploadfile", new Blob([buf], { type: "image/jpeg" }), file);
  return api(`/team/${i.team}/projects/${i.project}/sprints/${i.sprint}/item/${itemId}/attachments/`, { method: "POST", body: fd });
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  try {
    process.loadEnvFile(".env.local");
  } catch {}
  if (process.argv[2] === "check") {
    if (!zohoConfigured()) {
      console.log(`Missing: ${REQUIRED.filter((k) => !env[k]).join(", ")} (put them in .env.local)`);
      process.exit(1);
    }
    console.log(await resolveIds());
    try {
      const m = await projectMembers();
      console.log(`members (for "Assign to"): ${m.length ? m.map((u) => u.name).join(", ") : "none found"}`);
    } catch (e) {
      console.log(`members: not readable (${e.message.slice(0, 160)}). Bugs still work, without "Assign to". If it is a scope error, add ZohoSprints.teamusers.READ to the Self Client scope and make a new refresh token.`);
    }
  } else console.log("usage: node hub/zoho.mjs check");
}
