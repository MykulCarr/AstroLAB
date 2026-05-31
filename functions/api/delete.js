// POST /api/delete — passphrase-gated. Removes a capture from captures.json
// and deletes its media object from R2. Body: { "id": "<capture id>" }.
export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let body = {};
  try { body = await request.json(); } catch {}
  const id = body.id;
  if (!id) return new Response("Missing id", { status: 400 });

  const obj = await env.MEDIA.get("captures.json");
  let manifest = { gear: {}, captures: [], lastUpdated: "" };
  if (obj) { try { manifest = JSON.parse(await obj.text()); } catch {} }
  if (!Array.isArray(manifest.captures)) manifest.captures = [];

  const cap = manifest.captures.find((c) => c.id === id);
  if (cap) {
    for (const p of [cap.src, cap.thumb]) {
      if (typeof p === "string" && p.startsWith("/media/")) {
        try { await env.MEDIA.delete(p.replace(/^\//, "")); } catch {}
      }
    }
  }
  const before = manifest.captures.length;
  manifest.captures = manifest.captures.filter((c) => c.id !== id);
  manifest.lastUpdated = new Date().toISOString().slice(0, 10);

  await env.MEDIA.put("captures.json", JSON.stringify(manifest, null, 2), { httpMetadata: { contentType: "application/json" } });
  return Response.json({ ok: true, removed: before - manifest.captures.length });
}
