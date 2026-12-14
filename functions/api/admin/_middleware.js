// Every /api/admin/* route: a valid Cloudflare Access JWT, and for writes an
// Origin of this site. See functions/lib/access-auth.js.
import { verifyAccess, sameOrigin } from "../../lib/access-auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  if (!(await verifyAccess(request, env))) return Response.json({ error: "sign in through Cloudflare Access" }, { status: 403 });
  if (request.method !== "GET" && !sameOrigin(request)) return Response.json({ error: "wrong origin" }, { status: 403 });
  const out = await context.next();
  const res = new Response(out.body, out);   // a copy, since a response's headers may be read-only
  res.headers.set("cache-control", "no-store");
  return res;
}
