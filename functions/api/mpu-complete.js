// POST /api/mpu-complete — finish a multipart upload + write the capture.
// Body: { key, uploadId, id, parts:[{partNumber,etag}], meta, thumb (base64) }
export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let body = {};
  try { body = await request.json(); } catch {}
  const { key, uploadId, id, parts, meta = {}, thumb } = body;
  if (!key || !uploadId || !Array.isArray(parts) || !parts.length) return new Response("Bad params", { status: 400 });

  const mpu = env.MEDIA.resumeMultipartUpload(key, uploadId);
  await mpu.complete(parts.map((p) => ({ partNumber: p.partNumber, etag: p.etag })));

  let thumbPath = "";
  if (typeof thumb === "string" && thumb.length > 0) {
    try {
      const bin = Uint8Array.from(atob(thumb), (c) => c.charCodeAt(0));
      const tkey = `media/thumbs/${id}.jpg`;
      await env.MEDIA.put(tkey, bin, { httpMetadata: { contentType: "image/jpeg" } });
      thumbPath = `/${tkey}`;
    } catch {}
  }

  const manifest = await readManifest(env);
  const capture = {
    id,
    title: meta.title || meta.target || "Capture",
    target: meta.target || "",
    type: meta.type || "planet",
    media: meta.media || "image",
    src: `/${key}`,
    thumb: thumbPath,
    captureDate: meta.captureDate || new Date().toISOString().slice(0, 10),
    telescope: meta.telescope || "",
    camera: meta.camera || "",
    focalLength: meta.focalLength || "",
    filter: meta.filter || "",
    exposure: meta.exposure || "",
    seeing: meta.seeing || "",
    bortle: meta.bortle || "",
    processing: meta.processing || "",
    location: meta.location || "",
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    notes: meta.notes || "",
    featured: !!meta.featured,
    uploadedAt: Date.now()
  };
  if (capture.featured) manifest.captures.forEach((c) => { c.featured = false; });
  manifest.captures.unshift(capture);
  manifest.lastUpdated = new Date().toISOString().slice(0, 10);

  await env.MEDIA.put("captures.json", JSON.stringify(manifest, null, 2), { httpMetadata: { contentType: "application/json" } });
  return Response.json({ ok: true, capture });
}

async function readManifest(env) {
  const obj = await env.MEDIA.get("captures.json");
  if (!obj) return { gear: {}, captures: [], lastUpdated: "" };
  try {
    const m = JSON.parse(await obj.text());
    if (!Array.isArray(m.captures)) m.captures = [];
    return m;
  } catch {
    return { gear: {}, captures: [], lastUpdated: "" };
  }
}
