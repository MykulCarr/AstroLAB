// PUT /api/mpu-part?key=&uploadId=&part=N — upload one part. Body = raw bytes.
export async function onRequestPut({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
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
