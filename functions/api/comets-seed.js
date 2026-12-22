// Cloudflare Pages Function — admin seed for the comet list.
// Since Dec 2026 the Minor Planet Center never answers a fetch made from the
// astrolaboratory.net zone (it hangs, then Cloudflare returns 502), while the
// same request from .pages.dev or a GitHub runner works. So, the same shape as
// /api/ical-seed: tools/seed-comets.mjs fetches CometEls.txt on the runner and
// posts it here; /api/comets serves the stored copy without leaving Cloudflare.
//
// POST /api/comets-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
// body: the raw CometEls.txt (content-type text/plain)
import { secretEquals } from "../lib/admin-auth.js";
import { parseCometEls, COMETS_KEY } from "../lib/mpc-comets.js";

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  // Both always compared, so timing doesn't reveal which token matched.
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  if (!seedOk && !adminOk) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });

  // Parsed here with the reader's own module, so the stored copy is exactly what a
  // live fetch would produce. The MPC lists ~1,000 comets: anything far short of
  // that is an error page or a truncated download, and must not replace a good copy.
  const comets = parseCometEls(await request.text(), Date.now(), Infinity);
  if (comets.length < 500) return new Response(`only ${comets.length} comets — refusing to overwrite`, { status: 400 });

  const body = JSON.stringify({ fetched: new Date().toISOString(), count: comets.length, comets });
  await env.MEDIA.put(COMETS_KEY, body, { httpMetadata: { contentType: "application/json; charset=utf-8" } });
  return Response.json({ ok: true, count: comets.length, bytes: body.length });
}
