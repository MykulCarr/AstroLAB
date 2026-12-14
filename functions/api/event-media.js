// Cloudflare Pages Function — the pictures and clips in event cards' "Photos,
// video & news" pop-up, served from our own site so the visitor's browser never
// contacts the hosts below (the Function is the shield, as for /api/neo etc.).
// No visitor header goes upstream except Range, which video seeking needs.
//
// GET /api/event-media?u=<url>   only these URLs, never an open proxy:
//   NASA Skyfalls camera stills and clips  fireballs.ndc.nasa.gov/media/… , /static/event_videos/…
//   YouTube thumbnails                     i.ytimg.com/vi/<id>/hqdefault.jpg
//   news pictures Mike approved            an `img` listed in /data/event-media.json
const NASA = /^https:\/\/fireballs\.ndc\.nasa\.gov\/(media\/[\w/.-]+\.(png|jpe?g)|static\/event_videos\/[\w/.-]+\.mp4)$/i;
const YT_THUMB = /^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/(hq|mq)default\.jpg$/;
const UA = "AstroLAB/1.0 (+https://astrolaboratory.net; event media)";
const WEEK = 604800, MAX_IMG = 5e6;

async function approvedImages(env, origin) {
  try {
    const j = await env.ASSETS.fetch(new URL("/data/event-media.json", origin)).then((r) => r.json());
    return new Set(Object.values(j.links || {}).flat().map((l) => l.img).filter(Boolean));
  } catch { return new Set(); }
}

export async function onRequestGet({ request, env, waitUntil }) {
  const self = new URL(request.url);
  const u = self.searchParams.get("u") || "";
  const allowed = NASA.test(u) || YT_THUMB.test(u) || (/^https:\/\//.test(u) && (await approvedImages(env, self.origin)).has(u));
  if (!allowed) return new Response("not an event-media url", { status: 404 });

  // Clips: stream straight through, Range and all, so phones can seek. Not cached (10 MB each).
  if (/\.mp4$/i.test(u)) {
    const range = request.headers.get("range");
    const up = await fetch(u, { headers: { "User-Agent": UA, ...(range ? { Range: range } : {}) } });
    if (!up.ok || up.headers.get("content-type") !== "video/mp4") return new Response("upstream error", { status: 502 });
    const h = new Headers({ "content-type": "video/mp4", "cache-control": `public, max-age=${WEEK}`, "accept-ranges": "bytes" });
    for (const k of ["content-length", "content-range"]) if (up.headers.get(k)) h.set(k, up.headers.get(k));
    return new Response(up.body, { status: up.status, headers: h });
  }

  // Pictures: edge-cached for a week, so NASA/YouTube/the outlet see one fetch, not one per visitor.
  const cache = caches.default, key = new Request(self.toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const up = await fetch(u, { headers: { "User-Agent": UA } });
  const type = up.headers.get("content-type") || "";
  if (!up.ok || !/^image\/(png|jpeg|webp|gif)/.test(type) || +(up.headers.get("content-length") || 0) > MAX_IMG) {
    return new Response("upstream error", { status: 502 });
  }
  const res = new Response(up.body, { headers: { "content-type": type, "cache-control": `public, max-age=${WEEK}` } });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
