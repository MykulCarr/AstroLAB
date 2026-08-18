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
import { CITIES, COUNTRIES } from "../lib/cities.js";
import { corsHeaders } from "../lib/cors.js";

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

function haversineKm(lat1, lon1, lat2, lon2) {
  const t = Math.PI / 180;
  const dLat = (lat2 - lat1) * t;
  const dLon = (lon2 - lon1) * t;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * t) * Math.cos(lat2 * t) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

// Compass bearing FROM the city TO the event (i.e. the event lies <bearing> of the city).
function bearing(lat1, lon1, lat2, lon2) {
  const t = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * t) * Math.cos(lat2 * t);
  const x = Math.cos(lat1 * t) * Math.sin(lat2 * t) -
    Math.sin(lat1 * t) * Math.cos(lat2 * t) * Math.cos((lon2 - lon1) * t);
  const deg = (Math.atan2(y, x) / t + 360) % 360;
  return COMPASS[Math.round(deg / 45) % 8];
}

/* Cities bucketed by whole degree of latitude, built once per isolate rather
   than per request. The previous version scanned all 12,181 rows for every
   result row, so `?limit=50` cost ~609,000 haversine calls per request — and
   `cf: { cacheTtl }` only cached the upstream JPL fetch, not this work, so it
   ran again on every single hit. */
const BANDS = (() => {
  const m = new Map();
  for (const c of CITIES) {
    const b = Math.floor(c[1]);
    let list = m.get(b);
    if (!list) m.set(b, list = []);
    list.push(c);
  }
  return m;
})();

// One degree of latitude on the sphere haversineKm assumes (R = 6371 km) is
// 111.19 km. Rounding *down* keeps the bound below the true separation, so the
// search stops a little late rather than a little early — never wrong.
const KM_PER_DEG_LAT = 111.0;

/* Nearest bundled city to a signed lat/lon.

   Walks latitude bands outward from the query point and stops as soon as the
   nearest possible city in the next band is further than the best already
   found. A city in a band r steps away differs in latitude by at least (r-1)
   degrees, and great-circle distance is never less than the latitude
   separation — so the cut is exact, not approximate. Same answer as the linear
   scan, typically after touching a few hundred rows instead of 12,181. */
function nearestPlace(lat, lon) {
  const home = Math.floor(lat);
  let best = null, bestD = Infinity;

  for (let r = 0; r <= 180; r++) {
    if (best && (r - 1) * KM_PER_DEG_LAT > bestD) break;
    const bands = r === 0 ? [home] : [home - r, home + r];
    for (const b of bands) {
      const list = BANDS.get(b);
      if (!list) continue;
      for (const c of list) {
        const d = haversineKm(lat, lon, c[1], c[2]);
        if (d < bestD) { bestD = d; best = c; }
      }
    }
  }

  if (!best) return null;
  return {
    name: best[0],
    country: COUNTRIES[best[3]] || best[3],
    distKm: Math.round(bestD),
    bearing: bearing(best[1], best[2], lat, lon),
  };
}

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

// Append nearest-place fields to the CNEOS payload in place. The client maps
// fields -> index, so new columns are picked up automatically. Rows without a
// reported location get null values.
function enrichWithNearestPlace(data) {
  const fields = data.fields || [];
  const rows = data.data || [];
  if (!fields.length || !rows.length) return;

  const idx = Object.fromEntries(fields.map((f, i) => [f, i]));
  const iLat = idx.lat, iLatDir = idx["lat-dir"], iLon = idx.lon, iLonDir = idx["lon-dir"];
  if (iLat == null || iLon == null) return;

  data.fields = [...fields, "near-place", "near-country", "near-dist-km", "near-bearing"];

  for (const row of rows) {
    const latRaw = row[iLat], lonRaw = row[iLon];
    let place = null;
    if (latRaw != null && lonRaw != null) {
      const lat = parseFloat(latRaw) * (row[iLatDir] === "S" ? -1 : 1);
      const lon = parseFloat(lonRaw) * (row[iLonDir] === "W" ? -1 : 1);
      if (Number.isFinite(lat) && Number.isFinite(lon)) place = nearestPlace(lat, lon);
    }
    row.push(
      place ? place.name : null,
      place ? place.country : null,
      place ? place.distKm : null,
      place ? place.bearing : null,
    );
  }
}
