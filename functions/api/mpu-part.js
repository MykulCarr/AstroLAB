// PUT /api/mpu-part?key=&uploadId=&part=N — upload one part. Body = raw bytes.
import { requireAdmin } from "../lib/admin-auth.js";
export async function onRequestPut({ request, env }) {
  const deny = await requireAdmin(request, env);
  if (deny) return deny;
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  const url = new URL(request.url);
  const key = url.searchParams.get("key");
  const uploadId = url.searchParams.get("uploadId");
  const partNumber = parseInt(url.searchParams.get("part") || "0", 10);
  if (!key || !uploadId || !partNumber) return new Response("Bad params", { status: 400 });

  const buf = await request.arrayBuffer();
  const mpu = env.MEDIA.resumeMultipartUpload(key, uploadId);
  const uploaded = await mpu.uploadPart(partNumber, buf);
  return Response.json({ partNumber, etag: uploaded.etag });
}
