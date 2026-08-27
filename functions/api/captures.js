/* GET /api/captures — the live Observatory manifest from R2.

   Owner-only, like the page it feeds. This was public, which meant /observatory/
   could 404 all it liked while the manifest behind it listed every capture's
   title, target, gear, date and media path to anyone who asked. The Observatory
   page fetches this from the browser, so the unlock cookie rides along with it
   and nothing on the page had to change. */
import { corsHeaders } from "../lib/cors.js";
import { isUnlocked, notFound } from "../lib/private-gate.js";

export async function onRequestGet({ request, env }) {
  if (!isUnlocked(request)) return notFound(request);

  const empty = { gear: {}, captures: [], lastUpdated: "" };
  if (!env.MEDIA) return Response.json(empty);
  const obj = await env.MEDIA.get("captures.json");
  if (!obj) return Response.json(empty, { headers: { "cache-control": "no-store" } });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...corsHeaders(request, env)
    }
  });
}
