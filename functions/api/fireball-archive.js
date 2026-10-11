// Cloudflare Pages Function — serve the fireball archive that fireball-seed.js
// builds in R2 (every CNEOS event since 1988, plus nearest-city columns).
// GET /api/fireball-archive
import { corsHeaders } from "../lib/cors.js";
import { ARCHIVE_KEY } from "./fireball-seed.js";

export async function onRequestGet({ request, env }) {
  const obj = env.MEDIA ? await env.MEDIA.get(ARCHIVE_KEY) : null;
  if (!obj) return new Response("archive not seeded yet", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
      ...corsHeaders(request, env),
    },
  });
}
