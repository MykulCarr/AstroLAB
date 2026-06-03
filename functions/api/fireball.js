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

// Nearest bundled city to a signed lat/lon. Linear scan (~12k rows) — trivial
// for the ~20 rows per request, and only runs on an edge-cache miss.
function nearestPlace(lat, lon) {
  let best = null, bestD = Infinity;
  for (const c of CITIES) {
    const d = haversineKm(lat, lon, c[1], c[2]);
    if (d < bestD) { bestD = d; best = c; }
  }
  if (!best) return null;
  return {
    name: best[0],
    country: COUNTRIES[best[3]] || best[3],
    distKm: Math.round(bestD),
    bearing: bearing(best[1], best[2], lat, lon),
  };
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);

  const limRaw = parseInt(url.searchParams.get("limit") || "20", 10);
  const limit = Number.isFinite(limRaw) ? Math.min(50, Math.max(1, limRaw)) : 20;

  // Allow a small whitelist of sort fields (optionally prefixed with - for desc).
  const sortRaw = url.searchParams.get("sort") || "-date";
  const ok = /^-?(date|energy|impact-e|vel|alt)$/.test(sortRaw);
  const sort = ok ? sortRaw : "-date";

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

    return new Response(JSON.stringify(data), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "access-control-allow-origin": "*"
      }
    });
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
