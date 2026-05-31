// POST /api/update — passphrase-gated. Edit a capture's metadata (not its file).
// Body: { id, meta }
export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let body = {};
  try { body = await request.json(); } catch {}
  const { id, meta = {} } = body;
  if (!id) return new Response("Missing id", { status: 400 });

  const obj = await env.MEDIA.get("captures.json");
  let manifest = { gear: {}, captures: [], lastUpdated: "" };
  if (obj) { try { manifest = JSON.parse(await obj.text()); } catch {} }
  if (!Array.isArray(manifest.captures)) manifest.captures = [];

  const cap = manifest.captures.find((c) => c.id === id);
  if (!cap) return new Response("Not found", { status: 404 });

  const FIELDS = ["title", "target", "type", "captureDate", "telescope", "camera", "focalLength", "filter", "exposure", "seeing", "bortle", "processing", "location", "notes"];
  for (const f of FIELDS) if (meta[f] !== undefined) cap[f] = meta[f];
  if (Array.isArray(meta.tags)) cap.tags = meta.tags;

  if (meta.featured === true) { manifest.captures.forEach((c) => { c.featured = false; }); cap.featured = true; }
  else if (meta.featured === false) cap.featured = false;

  manifest.lastUpdated = new Date().toISOString().slice(0, 10);
  await env.MEDIA.put("captures.json", JSON.stringify(manifest, null, 2), { httpMetadata: { contentType: "application/json" } });
  return Response.json({ ok: true, capture: cap });
}
