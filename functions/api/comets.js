// Cloudflare Pages Function — comet orbits from the Minor Planet Center.
// The MPC publishes every comet's orbital elements in one daily text file. We fetch
// it server-side (so the visitor's IP and headers never reach the MPC — the same
// shield as /api/neo) and return every comet as compact JSON (~120 KB for ~1,000; the
// notable ones such as Halley are decades from perihelion, so no date window). The Comets page computes positions and predicted brightness from it.
// The composed response is edge-cached for 12 h: the file changes once a day.
//
// GET /api/comets  →  { fetched, count, comets: [{ name, tp, q, e, w, node, i, H, k }] }
import { parseCometEls } from "../lib/mpc-comets.js";
import { corsHeaders } from "../lib/cors.js";

const SOURCE = "https://www.minorplanetcenter.net/iau/MPCORB/CometEls.txt";
const TTL = 12 * 3600;

function withCors(res, request, env) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(corsHeaders(request, env))) out.headers.set(k, v);
  return out;
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default;
  // Versioned key: bump it whenever the response's shape or contents change, or the edge
  // keeps serving the old one for up to 12 h (v2: every comet, not just those near perihelion).
  const cacheKey = new Request(`${new URL(request.url).origin}/api/comets?v=2`, { method: "GET" });
  const hit = await cache.match(cacheKey);
  if (hit) return withCors(hit, request, env);

  try {
    const r = await fetch(SOURCE, { headers: { Accept: "text/plain" }, cf: { cacheTtl: TTL, cacheEverything: true } });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });
    const comets = parseCometEls(await r.text(), Date.now(), Infinity);
    if (!comets.length) return new Response("Upstream returned no comets", { status: 502 });

    const fresh = new Response(JSON.stringify({ fetched: new Date().toISOString(), count: comets.length, comets }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${TTL}` },
    });
    const store = cache.put(cacheKey, fresh.clone()).catch(() => {});
    if (typeof waitUntil === "function") waitUntil(store); else await store;
    return withCors(fresh, request, env);
  } catch {
    return new Response("Proxy error", { status: 502 });
  }
}
