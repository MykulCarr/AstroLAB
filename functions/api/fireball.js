// Cloudflare Pages Function — proxy NASA/JPL CNEOS Fireball (bolide) Data.
// Recent atmospheric-impact events detected by US Government sensors. The
// CNEOS API has no CORS headers, so a browser fetch is blocked; this
// server-side hop adds them. Key-free. Edge-cached 1h.
// GET /api/fireball?limit=20&sort=-date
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
    const body = await r.text();
    return new Response(body, {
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
