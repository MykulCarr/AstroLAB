// Cloudflare Pages Function — serve the "What's new" feed built by feed-seed.js.
// GET /api/feed
import { corsHeaders } from "../lib/cors.js";
import { FEED_KEY } from "./feed-seed.js";

export async function onRequestGet({ request, env }) {
  const obj = env.MEDIA ? await env.MEDIA.get(FEED_KEY) : null;
  if (!obj) return new Response("feed not seeded yet", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=600",
      ...corsHeaders(request, env),
    },
  });
}
