// Cloudflare Pages Function — the memory behind email alerts.
// tools/alerts.mjs must not send the same alert twice, and email (unlike a
// GitHub issue) leaves no record the next run can look up. So the runner keeps a
// list of already-sent alert keys here, in R2. Both verbs are token-gated: the
// list is operational state, not something to publish.
//
// GET  /api/alert-log                      -> { sent: [key, ...] }
// POST /api/alert-log   body { keys: [...] } -> merges them in
import { secretEquals } from "../lib/admin-auth.js";

const KEY = "history/alerts-sent.json";
const MAX = 2000;          // oldest keys fall off; an alert older than that is long past its window

async function authorised(request, env) {
  const token = request.headers.get("x-seed-token") || "";
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  return seedOk || adminOk;
}

const load = (env) => env.MEDIA.get(KEY).then((o) => (o ? o.json() : { sent: [] })).catch(() => ({ sent: [] }));

export async function onRequestGet({ request, env }) {
  if (!(await authorised(request, env))) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });
  return Response.json(await load(env), { headers: { "cache-control": "no-store" } });
}

export async function onRequestPost({ request, env }) {
  if (!(await authorised(request, env))) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });
  let body;
  try { body = await request.json(); } catch { return new Response("bad json", { status: 400 }); }
  const keys = body && body.keys;
  if (!Array.isArray(keys) || !keys.length || keys.length > 200 || !keys.every((k) => typeof k === "string" && k.length < 300)) {
    return new Response("bad keys", { status: 400 });
  }
  const log = await load(env);
  const merged = [...new Set([...log.sent, ...keys])].slice(-MAX);
  await env.MEDIA.put(KEY, JSON.stringify({ sent: merged, updatedAt: new Date().toISOString() }), {
    httpMetadata: { contentType: "application/json; charset=utf-8" },
  });
  return Response.json({ ok: true, total: merged.length });
}
