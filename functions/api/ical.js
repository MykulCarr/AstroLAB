// Cloudflare Pages Function — proxy the In-The-Sky.org annual iCal feed.
// Server-side fetch sidesteps browser CORS; edge-cached 6h. GET /api/ical?year=2026
import { corsHeaders } from "../lib/cors.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const yearParam = url.searchParams.get("year") || "";
  const year = /^\d{4}$/.test(yearParam) ? yearParam : String(new Date().getUTCFullYear());
  const upstream = `https://in-the-sky.org/newscalyear_ical.php?year=${year}&maxdiff=7`;

  try {
    const r = await fetch(upstream, {
      headers: { "Accept": "text/calendar, text/plain, */*" },
      cf: { cacheTtl: 21600, cacheEverything: true }
    });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });
    const body = await r.text();
    return new Response(body, {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "cache-control": "public, max-age=21600",
        ...corsHeaders(request, env)
      }
    });
  } catch (e) {
    return new Response("Proxy error", { status: 502 });
  }
}
