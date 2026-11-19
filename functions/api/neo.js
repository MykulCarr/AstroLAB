// Cloudflare Pages Function — proxy NASA/JPL CNEOS Close Approach Data.
// The CNEOS API has no CORS headers, so a browser fetch is blocked; this
// server-side hop adds them. Key-free. Edge-cached 1h.
// GET /api/neo?days=7&dist=0.05  (days 1–60, dist in AU 0.001–0.5)
// GET /api/neo?kind=c            comet close approaches within 0.1 AU, 1900–2100
import { corsHeaders } from "../lib/cors.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  const daysRaw = parseInt(url.searchParams.get("days") || "7", 10);
  const days = Number.isFinite(daysRaw) ? Math.min(60, Math.max(1, daysRaw)) : 7;

  const distRaw = parseFloat(url.searchParams.get("dist") || "0.05");
  const dist = Number.isFinite(distRaw) ? Math.min(0.5, Math.max(0.001, distRaw)) : 0.05;

  // ?kind=c: every comet close approach within 0.1 AU, 1900–2100, for the Comets page's
  // "Close to Earth" timeline. A fixed window, so it is one cache entry, not one per query.
  const comets = url.searchParams.get("kind") === "c";
  const upstream = "https://ssd-api.jpl.nasa.gov/cad.api?" + new URLSearchParams(comets
    ? { "kind": "c", "date-min": "1900-01-01", "date-max": "2100-12-31", "dist-max": "0.1", "sort": "date", "fullname": "true" }
    : { "date-min": "now", "date-max": `+${days}`, "dist-max": String(dist), "sort": "date" });

  try {
    const r = await fetch(upstream, {
      headers: { "Accept": "application/json" },
      cf: { cacheTtl: 3600, cacheEverything: true }
    });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });
    const body = await r.text();
    return new Response(body, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600",
        ...corsHeaders(request, env)
      }
    });
  } catch (e) {
    return new Response("Proxy error", { status: 502 });
  }
}
