// Cloudflare Pages Function — serve the eyewitness-fireball archive that
// skyfall-seed.js builds in R2 (NASA Meteoroid Environment Office write-ups).
// GET /api/skyfall-archive            -> everything
// GET /api/skyfall-archive?latest=1   -> just the newest event { id, t, place, origin, url }
import { corsHeaders } from "../lib/cors.js";
import { SKYFALL_KEY, SKYFALL_LATEST_KEY } from "./skyfall-seed.js";

export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).searchParams.has("latest") ? SKYFALL_LATEST_KEY : SKYFALL_KEY;
  const obj = env.MEDIA ? await env.MEDIA.get(key) : null;
  if (!obj) return new Response("archive not seeded yet", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
      ...corsHeaders(request, env),
    },
  });
}
