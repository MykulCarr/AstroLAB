// /admin: Cloudflare Access at the edge, and checked again here
// so a gap in the Access setup 404s instead of serving the page.
import { verifyAccess } from "../lib/access-auth.js";
import { notFound } from "../lib/not-found.js";

export async function onRequest(context) {
  if (!(await verifyAccess(context.request, context.env))) return notFound(context.request);
  const out = await context.next();
  const res = new Response(out.body, out);
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex");
  return res;
}
