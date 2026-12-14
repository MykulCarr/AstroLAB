// GET  /api/admin/skywatch  -> { queue, public, suspects }
// POST /api/admin/skywatch  body { id, action: likely|open|reject, where, note, suspect }
//      -> the new lists, or 400 { errors: [{ field, msg }] }
// The admin middleware has already checked Access and the Origin.
import { load, save, decide, SUSPECTS } from "../../lib/skywatch-review.js";

export async function onRequestGet({ env }) {
  const r = await load(env);
  return Response.json({ queue: r.queue, public: r.public, suspects: SUSPECTS });
}

export async function onRequestPost({ request, env }) {
  if (!env.MEDIA) return Response.json({ errors: [{ field: null, msg: "no R2 binding" }] }, { status: 500 });
  let d;
  try { d = await request.json(); } catch { return Response.json({ errors: [{ field: null, msg: "not JSON" }] }, { status: 400 }); }
  const r = await load(env);
  const errors = decide(r, d);
  if (errors.length) return Response.json({ errors }, { status: 400 });
  await save(env, r);
  return Response.json({ queue: r.queue, public: r.public, suspects: SUSPECTS });
}
