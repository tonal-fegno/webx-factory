"use client";

import { useSyncExternalStore } from "react";

/** Hub base URL: empty = same origin (npm run preview); otherwise the hosted WebX Hub. */
export const HUB = process.env.NEXT_PUBLIC_WEBX_HUB ?? "";
export const SITE = process.env.NEXT_PUBLIC_WEBX_SITE ?? "local/site";

export type View = "team" | "client" | "visitor" | "offline";
export type Session = {
  view: View;
  user: string | null;
  avatar?: string | null;
  perm: string;
  previewKey?: string;
  features: { login: boolean; fix: boolean; zoho: boolean };
};

const TOKEN = "webx-token";
const KEY = "webx-key";
const FORCE = "webx-view";

/** A preview link for clients carries ?webx=<key>; remember it for the tab. ?webx-view=client demos the client view. */
function readUrlParams() {
  const q = new URLSearchParams(location.search);
  if (q.get("webx")) sessionStorage.setItem(KEY, q.get("webx")!);
  if (q.get("webx-view")) sessionStorage.setItem(FORCE, q.get("webx-view")!);
}

export async function api(path: string, init: RequestInit = {}) {
  const h = new Headers(init.headers);
  h.set("X-Webx-Site", SITE);
  const tok = sessionStorage.getItem(TOKEN);
  if (tok && sessionStorage.getItem(FORCE) !== "client") h.set("Authorization", `Bearer ${tok}`);
  const key = sessionStorage.getItem(KEY);
  if (key) h.set("X-Webx-Key", key);
  if (sessionStorage.getItem(FORCE) === "client") h.set("X-Webx-View", "client");
  return fetch(`${HUB}/__webx${path}`, { ...init, headers: h, cache: "no-store" });
}

// ── session store ────────────────────────────────────────────────────────────
let session: Session | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export async function refreshSession() {
  readUrlParams();
  try {
    const r = await api("/session");
    if (!r.ok) throw new Error(String(r.status));
    session = await r.json();
  } catch {
    // No hub (e.g. a static preview without one): everything still works locally, bugs download as .json
    session = { view: "offline", user: null, perm: "none", features: { login: false, fix: false, zoho: false } };
  }
  emit();
}

export function useSession() {
  return useSyncExternalStore(
    (cb) => {
      if (subs.size === 0 && !session) refreshSession();
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => session,
    () => null,
  );
}

/** GitHub login in a popup; the hub sends the signed token back to this window.
 * postMessage needs window.opener, which Cross-Origin-Opener-Policy cuts once the popup visits github.com,
 * so a hub on the site's own origin also answers on a BroadcastChannel. */
export function login(): Promise<string | null> {
  window.open(`${HUB || location.origin}/__webx/auth/login?${new URLSearchParams({ site: SITE, origin: location.origin })}`, "webx-login", "width=520,height=680");
  const hubOrigin = HUB ? new URL(HUB).origin : location.origin;
  const channel = "BroadcastChannel" in window ? new BroadcastChannel("webx-login") : null;
  return new Promise((resolve) => {
    let done = false;
    const finish = (data: { token?: string; error?: string } | null) => {
      if (done) return;
      done = true;
      removeEventListener("message", onMsg);
      channel?.close();
      clearTimeout(timer);
      if (data?.token) {
        sessionStorage.setItem(TOKEN, data.token);
        sessionStorage.removeItem(FORCE);
      }
      refreshSession().then(() => resolve(data?.error ?? null));
    };
    const onMsg = (e: MessageEvent) => {
      if (e.origin === hubOrigin && e.data?.type === "webx-auth") finish(e.data);
    };
    addEventListener("message", onMsg);
    if (channel) channel.onmessage = (e) => e.data?.type === "webx-auth" && finish(e.data);
    // The popup's `closed` flag is unreliable under COOP, so give the person time to sign in instead.
    const timer = setTimeout(() => finish(null), 5 * 60_000);
  });
}

export function logout() {
  sessionStorage.removeItem(TOKEN);
  refreshSession();
}

/** True when this tab was switched to the client view as a demo (not a real client link). */
export const isForcedClient = () => sessionStorage.getItem(FORCE) === "client";

/** Switch between the team and client view on your own machine (demo). */
export function setForcedView(v: "client" | null, key?: string) {
  if (key) sessionStorage.setItem(KEY, key);
  if (v) sessionStorage.setItem(FORCE, v);
  else sessionStorage.removeItem(FORCE);
  // Drop ?webx-view from the address bar too, or the next session read would switch the view straight back.
  const u = new URL(location.href);
  if (u.searchParams.has(FORCE)) {
    u.searchParams.delete(FORCE);
    history.replaceState(history.state, "", u);
  }
  refreshSession();
}

/** The link to send a client: this page plus the preview key. */
export function clientLink(key: string) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("webx", key);
  return u.href;
}
