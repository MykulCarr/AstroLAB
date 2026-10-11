// Cloudflare Pages Function — admin seed for the meteor archive.
// tools/seed-meteors.mjs summarises the Global Meteor Network's daily files and
// POSTs { days: [{date, count, showers, top}] } here. We merge by date: GMN fills
// a day in over several days as stations upload, so a later post of the same date
// replaces the earlier one only if it counted at least as many meteors.
//
// POST /api/meteor-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
import { secretEquals } from "../lib/admin-auth.js";

export const METEOR_KEY = "history/meteors.json";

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
  const days = body && body.days;
  const valid = (d) => d && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Number.isInteger(d.count) && d.count > 0 && Array.isArray(d.top);
  if (!Array.isArray(days) || !days.length || days.length > 400 || !days.every(valid)) {
    return new Response("not a meteor payload", { status: 400 });
  }

  const prev = await env.MEDIA.get(METEOR_KEY).then((o) => o && o.json()).catch(() => null);
  const byDate = new Map((prev ? prev.days : []).map((d) => [d.date, d]));
  let changed = 0;
  for (const d of days) {
    const old = byDate.get(d.date);
    if (!old || d.count >= old.count) { byDate.set(d.date, d); changed++; }
  }
  const all = [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
  await env.MEDIA.put(METEOR_KEY, JSON.stringify({
    source: "Global Meteor Network (CC BY 4.0)",
    updatedAt: new Date().toISOString(),
    days: all,
  }), { httpMetadata: { contentType: "application/json; charset=utf-8" } });

  return Response.json({ ok: true, totalDays: all.length, changed });
}
