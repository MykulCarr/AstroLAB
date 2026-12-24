// /admin and /admin/upload: Cloudflare Access at the edge, and checked again here
// so a gap in the Access setup 404s instead of serving the pages.
import { verifyAccess } from "../lib/access-auth.js";
import { notFound, unlockCookie } from "../lib/private-gate.js";

export async function onRequest(context) {
  if (!(await verifyAccess(context.request, context.env))) return notFound(context.request);
  const out = await context.next();
  const res = new Response(out.body, out);
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex");
  // Past Access means it's you, so unlock the Observatory/Telescope menu links too.
  res.headers.append("set-cookie", unlockCookie());
  return res;
}
