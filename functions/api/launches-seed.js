// Cloudflare Pages Function — admin seed for the launch cache.
// Cloudflare's shared egress IP is persistently rate-limited by LL2, so the normal Function
// often can't (re)build the snapshots itself. This endpoint lets a trusted client that CAN
// reach LL2 push a pre-built snapshot straight into R2 (same shape the GET Function reads).
//
// POST /api/launches-seed?scope=upcoming|recent   header x-seed-token: <ADMIN_TOKEN>
// body: { signature?, builtAt?, results: [ ...slimmed launches... ] }
import { secretEquals } from "../lib/admin-auth.js";

const KEY = { upcoming: "cache/launches-upcoming.json", recent: "cache/launches-recent.json" };

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  // Both candidates are always compared, so the response time doesn't reveal
  // which token matched — or that only one of the two is configured.
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  if (!seedOk && !adminOk) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });

  const scope = new URL(request.url).searchParams.get("scope") === "recent" ? "recent" : "upcoming";
  let body;
  try { body = await request.json(); } catch { return new Response("bad json", { status: 400 }); }
  const results = Array.isArray(body.results) ? body.results : [];
  if (!results.length) return new Response("no results", { status: 400 });

  const now = Date.now();
  const snap = { scope, signature: body.signature || `seed:${now}`, builtAt: body.builtAt || now, checkedAt: now, results };
  await env.MEDIA.put(KEY[scope], JSON.stringify(snap));
  return Response.json({ ok: true, scope, count: results.length });
}
