// Cloudflare Pages Function — proxy NASA/JPL CNEOS Fireball (bolide) Data.
// Recent atmospheric-impact events detected by US Government sensors. The
// CNEOS API has no CORS headers, so a browser fetch is blocked; this
// server-side hop adds them. Key-free. Edge-cached 1h.
//
// As an enhancement we also resolve, server-side, the nearest populated
// place to each event (most fireballs are over open ocean, so a plain
// reverse-geocode returns nothing — instead we find the closest city from
// a bundled GeoNames dataset and report the great-circle distance/bearing).
// The result is appended as extra fields so the client renders it inline.
//
// GET /api/fireball?limit=20&sort=-date
import { enrichWithNearestPlace } from "../lib/fireball-enrich.js";
import { corsHeaders } from "../lib/cors.js";

/* CORS is applied per request, never stored, so one origin's allowance can't be
   served to another from the cache. */
function withCors(res, request, env) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(corsHeaders(request, env))) out.headers.set(k, v);
  return out;
}

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);

  const limRaw = parseInt(url.searchParams.get("limit") || "20", 10);
  const limit = Number.isFinite(limRaw) ? Math.min(50, Math.max(1, limRaw)) : 20;

  // Allow a small whitelist of sort fields (optionally prefixed with - for desc).
  const sortRaw = url.searchParams.get("sort") || "-date";
  const ok = /^-?(date|energy|impact-e|vel|alt)$/.test(sortRaw);
  const sort = ok ? sortRaw : "-date";

  /* Cache the *composed* response, not just the upstream fetch. `cf: cacheTtl`
     only ever cached JPL's reply, so the nearest-city enrichment was recomputed
     on every hit. Keying on the normalised parameters means ?limit=999 and
     ?limit=50 share one entry, and the whole surface is 50 limits x 10 sorts —
     bounded, so the query string can't be varied to force endless misses. */
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/fireball?limit=${limit}&sort=${encodeURIComponent(sort)}`, { method: "GET" });

  const hit = await cache.match(cacheKey);
  if (hit) return withCors(hit, request, env);

  const upstream = "https://ssd-api.jpl.nasa.gov/fireball.api?" + new URLSearchParams({
    limit: String(limit),
    sort,
  });

  try {
    const r = await fetch(upstream, {
      headers: { "Accept": "application/json" },
      cf: { cacheTtl: 3600, cacheEverything: true }
    });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });

    const data = await r.json();
    enrichWithNearestPlace(data);

    const fresh = new Response(JSON.stringify(data), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600",
      }
    });
    const store = cache.put(cacheKey, fresh.clone()).catch(() => {});
    if (typeof waitUntil === "function") waitUntil(store); else await store;

    return withCors(fresh, request, env);
  } catch (e) {
    return new Response("Proxy error", { status: 502 });
  }
}

