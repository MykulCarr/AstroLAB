// GET /api/captures — returns the live Observatory manifest from R2.
import { corsHeaders } from "../lib/cors.js";

export async function onRequestGet({ request, env }) {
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
