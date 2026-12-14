// POST /api/skywatch-queue   header x-seed-token (SEED_TOKEN or ADMIN_TOKEN, as the seeds take)  body { finds: [{ url, title, site, date }] }
// The weekly digest posts the scan's Skywatch finds here; they wait on /admin for Mike.
// -> { added, waiting }
import { secretEquals } from "../lib/admin-auth.js";
import { load, save, addFinds } from "../lib/skywatch-review.js";

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  const ok = (env.SEED_TOKEN && await secretEquals(token, env.SEED_TOKEN)) || (env.ADMIN_TOKEN && await secretEquals(token, env.ADMIN_TOKEN));
  if (!ok) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });
  let body;
  try { body = await request.json(); } catch { return new Response("bad json", { status: 400 }); }
  if (!Array.isArray(body?.finds) || body.finds.length > 50) return new Response("not a finds payload", { status: 400 });
  const r = await load(env);
  const added = addFinds(r, body.finds);
  if (added) await save(env, r);
  return Response.json({ added, waiting: r.queue.length });
}
