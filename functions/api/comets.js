// Cloudflare Pages Function — comet orbits from the Minor Planet Center.
// The MPC publishes every comet's orbital elements in one daily text file. We serve
// every comet as compact JSON (~120 KB for ~1,000; the notable ones such as Halley are
// decades from perihelion, so no date window). The Comets page and the home page's
// comet tile compute positions and predicted brightness from it. The visitor's IP and
// headers never reach the MPC — the same shield as /api/neo.
//
// Where it comes from, in order:
//   1. the edge cache (12 h: the file changes once a day);
//   2. the copy in R2, written daily from Mike's PC by tools/refresh-comets.mjs — since
//      Dec 2026 the MPC times out data-center traffic (our zone hung ~20 s then 502'd;
//      GitHub runners can't connect either), while a home connection gets straight in;
//   3. the MPC itself, kept for a fresh setup with nothing seeded yet, and so it takes
//      over again by itself if the MPC ever answers the zone.
//
// GET /api/comets  →  { fetched, count, comets: [{ name, tp, q, e, w, node, i, H, k }] }
import { parseCometEls, COMETS_KEY } from "../lib/mpc-comets.js";
import { corsHeaders } from "../lib/cors.js";

const SOURCE = "https://www.minorplanetcenter.net/iau/MPCORB/CometEls.txt";
const TTL = 12 * 3600;

function withCors(res, request, env) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(corsHeaders(request, env))) out.headers.set(k, v);
  return out;
}

async function fromUpstream() {
  // Capped: a hung MPC used to hold the page for ~20 s before failing.
  const r = await fetch(SOURCE, { headers: { Accept: "text/plain" }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`Upstream ${r.status}`);
  const comets = parseCometEls(await r.text(), Date.now(), Infinity);
  if (!comets.length) throw new Error("Upstream returned no comets");
  return JSON.stringify({ fetched: new Date().toISOString(), count: comets.length, comets });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default;
  // Versioned key: bump it whenever the response's shape or contents change, or the edge
  // keeps serving the old one for up to 12 h (v2: every comet, not just those near perihelion).
  const cacheKey = new Request(`${new URL(request.url).origin}/api/comets?v=2`, { method: "GET" });
  const hit = await cache.match(cacheKey);
  if (hit) return withCors(hit, request, env);

  let body = null, source = "r2";
  const stored = env.MEDIA && await env.MEDIA.get(COMETS_KEY);
  if (stored) body = await stored.text();
  else {
    try { body = await fromUpstream(); source = "upstream"; } catch { return new Response("Proxy error", { status: 502 }); }
  }

  const fresh = new Response(body, {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${TTL}`, "x-comets-source": source },
  });
  const store = cache.put(cacheKey, fresh.clone()).catch(() => {});
  if (typeof waitUntil === "function") waitUntil(store); else await store;
  return withCors(fresh, request, env);
}
