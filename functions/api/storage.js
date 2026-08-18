// GET /api/storage — passphrase-gated. Total R2 usage vs the 10 GB free tier.
import { requireAdmin } from "../lib/admin-auth.js";
export async function onRequestGet({ request, env }) {
  const deny = await requireAdmin(request, env);
  if (deny) return deny;
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });

  let bytes = 0, count = 0, cursor;
  do {
    const list = await env.MEDIA.list({ cursor, limit: 1000 });
    for (const o of list.objects) { bytes += o.size || 0; count++; }
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);

  return Response.json({ bytes, count, quota: 10 * 1024 * 1024 * 1024 }, { headers: { "cache-control": "no-store" } });
}
