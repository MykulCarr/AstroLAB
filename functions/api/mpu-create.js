// POST /api/mpu-create — start a multipart upload. Returns { key, uploadId, id }.
import { requireAdmin } from "../lib/admin-auth.js";
export async function onRequestPost({ request, env }) {
  const deny = await requireAdmin(request, env);
  if (deny) return deny;
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let body = {};
  try { body = await request.json(); } catch {}
  const filename = String(body.filename || "");
  const contentType = String(body.contentType || "application/octet-stream");
  const ext = ((filename.includes(".") ? filename.split(".").pop() : (contentType.split("/")[1] || "bin")) || "bin")
    .toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const slug = String(body.target || body.title || "capture").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "capture";
  const id = `${slug}-${body.captureDate || ""}-${Math.random().toString(36).slice(2, 7)}`.replace(/-+/g, "-").replace(/-$/, "");
  const key = `media/${id}.${ext}`;

  const mpu = await env.MEDIA.createMultipartUpload(key, { httpMetadata: { contentType } });
  return Response.json({ key, uploadId: mpu.uploadId, id });
}
