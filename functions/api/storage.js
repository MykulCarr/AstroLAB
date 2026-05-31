// GET /api/storage — passphrase-gated. Total R2 usage vs the 10 GB free tier.
export async function onRequestGet({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let bytes = 0, count = 0, cursor;
  do {
    const list = await env.MEDIA.list({ cursor, limit: 1000 });
    for (const o of list.objects) { bytes += o.size || 0; count++; }
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);

  return Response.json({ bytes, count, quota: 10 * 1024 * 1024 * 1024 }, { headers: { "cache-control": "no-store" } });
}
