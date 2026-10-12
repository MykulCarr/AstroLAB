// Cloudflare Pages Function — admin seed for the "What's new" feed.
// tools/build-feed.mjs assembles the items (fireballs, launches, mission changes,
// busy meteor nights, hand-written notes) and POSTs { items, hidden } here. We merge
// by id, keep the first-seen time (`added`) so "new today" stays honest across reruns,
// drop anything the owner hid, and forget items older than MAX_AGE_DAYS.
//
// POST /api/feed-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
import { secretEquals } from "../lib/admin-auth.js";

export const FEED_KEY = "history/feed.json";
const MAX_AGE_DAYS = 45, MAX_ITEMS = 400;

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  if (!seedOk && !adminOk) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });

  let body;
  try { body = await request.json(); } catch { return new Response("bad json", { status: 400 }); }
  const { items, hidden = [] } = body || {};
  const str = (v, n) => typeof v === "string" && v.length > 0 && v.length <= n;
  const valid = (i) => i && str(i.id, 120) && str(i.title, 300) && str(i.kind, 20) && [1, 2, 3].includes(i.sig)
    && Number.isFinite(Date.parse(i.when)) && Number.isFinite(Date.parse(i.added))
    && (i.detail == null || typeof i.detail === "string") && (i.href == null || (typeof i.href === "string" && i.href.startsWith("/")));
  if (!Array.isArray(items) || items.length > 500 || !items.every(valid) || !Array.isArray(hidden) || !hidden.every((h) => typeof h === "string")) {
    return new Response("not a feed payload", { status: 400 });
  }

  const prev = await env.MEDIA.get(FEED_KEY).then((o) => o && o.json()).catch(() => null);
  const byId = new Map((prev ? prev.items : []).map((i) => [i.id, i]));
  for (const i of items) {
    const old = byId.get(i.id);
    byId.set(i.id, { id: i.id, kind: i.kind, sig: i.sig, title: i.title, detail: i.detail || "", href: i.href || "", when: i.when, added: old ? old.added : i.added });
  }
  const hide = new Set(hidden), cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
  const all = [...byId.values()].filter((i) => !hide.has(i.id) && Date.parse(i.added) >= cutoff)
    .sort((a, b) => b.added.localeCompare(a.added)).slice(0, MAX_ITEMS);
  await env.MEDIA.put(FEED_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), items: all }),
    { httpMetadata: { contentType: "application/json; charset=utf-8" } });

  return Response.json({ ok: true, total: all.length });
}
