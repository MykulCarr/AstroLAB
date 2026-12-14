// Cloudflare Pages Function — admin seed for NASA's eyewitness-fireball write-ups.
// tools/seed-skyfalls.mjs reads fireballs.ndc.nasa.gov/skyfalls and POSTs
// { events: [{ id, t, place, summary, … }] } here. Merged by NASA's event id:
// an event is never dropped, and a re-post replaces it, because NASA fills a
// page in over the days after first posting it.
//
// POST /api/skyfall-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
import { secretEquals } from "../lib/admin-auth.js";

export const SKYFALL_KEY = "history/skyfalls.json";
// Just the newest event, for the home page's "Latest fireball" tile — a few
// hundred bytes instead of the whole ~250 KB archive on every home page view.
export const SKYFALL_LATEST_KEY = "history/skyfalls-latest.json";

// Camera stills/clips are NASA site paths, which /api/event-media serves; nothing else.
const mediaOk = (m) => m == null || (typeof m.credit === "string" && m.credit.length <= 200 &&
  Array.isArray(m.items) && m.items.length <= 12 && m.items.every((x) =>
    /^\/media\/[\w/.-]+\.(png|jpe?g)$/i.test(x.img) && (x.video == null || /^\/static\/event_videos\/[\w/.-]+\.mp4$/i.test(x.video))));
const ok = (e) => e && /^\d{8}-\d{6}$/.test(e.id) && !Number.isNaN(Date.parse(e.t)) &&
  typeof e.summary === "string" && e.summary.length <= 2000 && /^https:\/\/fireballs\.ndc\.nasa\.gov\//.test(e.url) &&
  mediaOk(e.media);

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
  const events = body && body.events;
  if (!Array.isArray(events) || !events.length || events.length > 500 || !events.every(ok)) {
    return new Response("not a skyfall payload", { status: 400 });
  }

  const prev = await env.MEDIA.get(SKYFALL_KEY).then((o) => o && o.json()).catch(() => null);
  const byId = new Map((prev ? prev.events : []).map((e) => [e.id, e]));
  const before = byId.size;
  for (const e of events) byId.set(e.id, e);
  const all = [...byId.values()].sort((a, b) => b.id.localeCompare(a.id));
  await env.MEDIA.put(SKYFALL_KEY, JSON.stringify({
    source: "NASA Meteoroid Environment Office — Skyfalls (fireballs.ndc.nasa.gov)",
    updatedAt: new Date().toISOString(),
    count: all.length,
    events: all,
  }), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
  const { id, t, place, origin, url } = all[0];
  await env.MEDIA.put(SKYFALL_LATEST_KEY, JSON.stringify({ id, t, place, origin, url }),
    { httpMetadata: { contentType: "application/json; charset=utf-8" } });

  return Response.json({ ok: true, total: all.length, added: all.length - before });
}
