// GET /media/* — streams an Observatory media object from R2.
export async function onRequestGet({ params, env }) {
  if (!env.MEDIA) return new Response("Storage unavailable", { status: 500 });
  const path = Array.isArray(params.path) ? params.path.join("/") : params.path;
  const obj = await env.MEDIA.get(`media/${path}`);
  if (!obj) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  /* `private`, not `public`: these are owner-only now (see _middleware.js), and
     a shared cache told it may store them could hand one to a browser that
     never carried the unlock cookie. The owner's own browser still caches for
     a year, which is all this needed to do. */
  headers.set("cache-control", "private, max-age=31536000, immutable");
  return new Response(obj.body, { headers });
}
