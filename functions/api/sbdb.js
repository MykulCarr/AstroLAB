// Cloudflare Pages Function — proxy JPL Small-Body Database (SBDB) orbital elements.
// JPL's API has no CORS headers, so the browser can't call it directly; this server hop
// adds them and edge-caches the result (orbital elements barely change → cache 12 h).
// GET /api/sbdb?des=2018%20GE  →  slim { des, name, epoch, a, e, i, om, w, ma, per, q, ad }
import { corsHeaders } from "../lib/cors.js";

const json = (obj, status, cache, cors) => new Response(JSON.stringify(obj), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, ...cors },
});

export async function onRequestGet({ request, env }) {
  // Bound to this request so every J() below carries the right CORS answer.
  const cors = corsHeaders(request, env);
  const J = (obj, status = 200, cache = "no-store") => json(obj, status, cache, cors);

  const url = new URL(request.url);
  const des = (url.searchParams.get("des") || "").trim();
  if (!des) return J({ error: "missing des" }, 400);

  const upstream = `https://ssd-api.jpl.nasa.gov/sbdb.api?full-prec=true&sstr=${encodeURIComponent(des)}`;
  try {
    const r = await fetch(upstream, { headers: { Accept: "application/json" }, cf: { cacheTtl: 43200, cacheEverything: true } });
    if (!r.ok) return J({ error: `upstream ${r.status}` }, 502);
    const d = await r.json();
    const orb = d.orbit || {};
    const els = {};
    for (const e of orb.elements || []) els[e.name] = parseFloat(e.value);
    const obj = d.object || {};
    return J({
      des,
      name: obj.fullname || obj.des || des,
      cls: (obj.orbit_class && obj.orbit_class.name) || "",
      clsCode: (obj.orbit_class && obj.orbit_class.code) || "",
      epoch: parseFloat(orb.epoch),
      a: els.a, e: els.e, i: els.i, om: els.om, w: els.w, ma: els.ma,
      per: els.per, q: els.q, ad: els.ad,
    }, 200, "public, max-age=21600");
  } catch (e) {
    return J({ error: String((e && e.message) || e) }, 502);
  }
}
