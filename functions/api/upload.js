// POST /api/upload — passphrase-gated. Writes media to R2 and appends the
// capture to captures.json. Body: multipart (file + meta JSON).
import { parseExif, exifExposureLine } from "../../lib/exif.mjs";

export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let form;
  try { form = await request.formData(); } catch { return new Response("Bad form data", { status: 400 }); }
  const file = form.get("file");
  if (!file || typeof file === "string") return new Response("No file", { status: 400 });
  if (file.size > 200 * 1024 * 1024) return new Response("File too large (200 MB max)", { status: 413 });

  let meta = {};
  try { meta = JSON.parse(form.get("meta") || "{}"); } catch {}

  const ext = ((file.name && file.name.includes(".") ? file.name.split(".").pop() : (file.type.split("/")[1] || "bin")) || "bin")
    .toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const slug = String(meta.target || meta.title || "capture").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "capture";
  const rand = Math.random().toString(36).slice(2, 7);
  const id = `${slug}-${meta.captureDate || ""}-${rand}`.replace(/-+/g, "-").replace(/-$/g, "");
  const key = `media/${id}.${ext}`;

  // Auto-extract EXIF from JPEGs to fill fields the user left blank.
  let exifExposure = "", exifDate = "";
  if (/^jpe?g$/i.test(ext) || file.type === "image/jpeg") {
    try {
      const head = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer());
      const ex = parseExif(head);
      exifExposure = exifExposureLine(ex);
      exifDate = ex.date || "";
    } catch {}
  }

  await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });

  let thumbPath = "";
  const thumb = form.get("thumb");
  if (thumb && typeof thumb !== "string" && thumb.size > 0) {
    const tkey = `media/thumbs/${id}.jpg`;
    await env.MEDIA.put(tkey, thumb.stream(), { httpMetadata: { contentType: "image/jpeg" } });
    thumbPath = `/${tkey}`;
  }

  const manifest = await readManifest(env);
  const capture = {
    id,
    title: meta.title || meta.target || "Capture",
    target: meta.target || "",
    type: meta.type || "planet",
    media: meta.media || (file.type.startsWith("video/") ? "video" : "image"),
    src: `/${key}`,
    thumb: thumbPath,
    captureDate: meta.captureDate || exifDate || new Date().toISOString().slice(0, 10),
    telescope: meta.telescope || "",
    camera: meta.camera || "",
    focalLength: meta.focalLength || "",
    filter: meta.filter || "",
    exposure: meta.exposure || exifExposure || "",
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
