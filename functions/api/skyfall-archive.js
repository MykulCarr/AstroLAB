// Cloudflare Pages Function — serve the eyewitness-fireball archive that
// skyfall-seed.js builds in R2 (NASA Meteoroid Environment Office write-ups).
// GET /api/skyfall-archive
import { corsHeaders } from "../lib/cors.js";
import { SKYFALL_KEY } from "./skyfall-seed.js";

export async function onRequestGet({ request, env }) {
  const obj = env.MEDIA ? await env.MEDIA.get(SKYFALL_KEY) : null;
  if (!obj) return new Response("archive not seeded yet", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
      ...corsHeaders(request, env),
    },
  });
}
