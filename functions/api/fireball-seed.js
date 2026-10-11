// Cloudflare Pages Function — admin seed for the fireball archive.
// The runner (tools/seed-fireballs.mjs) pulls JPL's full CNEOS history, adds the
// nearest-city columns, and POSTs it here. We MERGE into R2 rather than replace:
// a row once archived is never dropped, so the site keeps its own history even if
// JPL revises or trims its feed. Enrichment happens on the runner because a
// ~1,000-row nearest-city search would blow the Functions CPU budget.
//
// POST /api/fireball-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
// body: { fields: [...], data: [[...], ...] }  (CNEOS shape + near-* columns)
import { secretEquals } from "../lib/admin-auth.js";

export const ARCHIVE_KEY = "history/fireballs.json";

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
  const { fields, data } = body || {};
  if (!Array.isArray(fields) || !Array.isArray(data) || !fields.includes("date") || !data.length) {
    return new Response("not a fireball payload", { status: 400 });
  }
  const iDate = fields.indexOf("date");

  /* Refuse a payload that would shrink the archive's column set: the reader maps
     field name -> index, so mismatched columns would silently scramble rows. */
  const prev = await env.MEDIA.get(ARCHIVE_KEY).then((o) => o && o.json()).catch(() => null);
  if (prev && JSON.stringify(prev.fields) !== JSON.stringify(fields)) {
    return new Response("field layout changed — migrate the archive deliberately", { status: 409 });
  }

  // Identity of an event = when + where. Existing rows win on a clash.
  const iLat = fields.indexOf("lat"), iLon = fields.indexOf("lon");
  const key = (r) => `${r[iDate]}|${r[iLat]}|${r[iLon]}`;
  const merged = new Map((prev ? prev.data : []).map((r) => [key(r), r]));
  const before = merged.size;
  for (const r of data) if (!merged.has(key(r))) merged.set(key(r), r);

  const rows = [...merged.values()].sort((a, b) => String(b[iDate]).localeCompare(String(a[iDate])));
  await env.MEDIA.put(ARCHIVE_KEY, JSON.stringify({
    source: "NASA/JPL CNEOS Fireball API",
    updatedAt: new Date().toISOString(),
    count: rows.length,
    fields,
    data: rows,
  }), { httpMetadata: { contentType: "application/json; charset=utf-8" } });

  return Response.json({ ok: true, total: rows.length, added: rows.length - before });
}
