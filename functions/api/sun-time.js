// Cloudflare Pages Function — when Helioviewer's newest Sun picture was really taken.
// Helioviewer answers any date with its closest picture and never says how old it is, so
// Space Weather once showed two-day-old pictures as current. It sends no CORS header, so
// the page can't ask it directly. Edge-cached 10 min.
// GET /api/sun-time?id=11 → { newest: "2026-12-27T01:17:29Z" }
import { corsHeaders } from "../lib/cors.js";

// Helioviewer's source numbers for the six filters on the page (WAVES in assets/spaceweather.js).
const SOURCES = ["10", "11", "12", "13", "18", "19"];

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get("id");
  if (!SOURCES.includes(id)) return new Response("Unknown id", { status: 400 });
  // Rounded to 10 minutes, so every visitor in that window shares one cached answer.
  const now = new Date(Math.floor(Date.now() / 6e5) * 6e5).toISOString().slice(0, 19) + "Z";
  try {
    const r = await fetch(`https://api.helioviewer.org/v2/getClosestImage/?date=${now}&sourceId=${id}`,
      { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });
    const newest = new Date(`${(await r.json()).date.replace(" ", "T")}Z`).toISOString();   // throws if there's no date
    return new Response(JSON.stringify({ newest }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=600", ...corsHeaders(request, env) },
    });
  } catch { return new Response("Proxy error", { status: 502 }); }
}
