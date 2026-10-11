// Nearest-populated-place enrichment for CNEOS fireball rows. Shared by the live
// proxy (functions/api/fireball.js) and the archive seeder (tools/seed-fireballs.mjs),
// so a row looks the same whichever path produced it.
import { CITIES, COUNTRIES } from "./cities.js";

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

// Append nearest-place fields to the CNEOS payload in place. The client maps
// fields -> index, so new columns are picked up automatically. Rows without a
// reported location get null values.
export function enrichWithNearestPlace(data) {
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
