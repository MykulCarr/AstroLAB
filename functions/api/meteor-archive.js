// Cloudflare Pages Function — serve the meteor archive built by meteor-seed.js.
// GET /api/meteor-archive
import { corsHeaders } from "../lib/cors.js";
import { METEOR_KEY } from "./meteor-seed.js";

export async function onRequestGet({ request, env }) {
  const obj = env.MEDIA ? await env.MEDIA.get(METEOR_KEY) : null;
  if (!obj) return new Response("archive not seeded yet", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
      ...corsHeaders(request, env),
    },
  });
}
