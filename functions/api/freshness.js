// Cloudflare Pages Function — when each data snapshot was last written.
// GET /api/freshness -> { checkedAt, snapshots: { name: ISO time | null } }
//
// Feeds the live "Updated" column on /sources. Reads only R2 object metadata
// (head), never the bodies, so it costs one small call per visit instead of the
// page downloading several large archives just to read a timestamp. A fixed
// list of public snapshots — operational state such as the alert log is not
// exposed. Nothing about the visitor is read or forwarded.
import { corsHeaders } from "../lib/cors.js";

// The sky calendar is stored per year, so its key is worked out per request.
const snapshots = () => ({
  launches: "cache/launches-upcoming.json",
  fireballs: "history/fireballs.json",
  skyfalls: "history/skyfalls.json",
  meteors: "history/meteors.json",
  feed: "history/feed.json",
  probes: "cache/probes.json",
  ical: `cache/ical-${new Date().getUTCFullYear()}.ics`,
});

export async function onRequestGet({ request, env }) {
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });
  const entries = await Promise.all(Object.entries(snapshots()).map(async ([name, key]) => {
    const h = await env.MEDIA.head(key).catch(() => null);
    return [name, h ? h.uploaded.toISOString() : null];
  }));
  return Response.json({ checkedAt: new Date().toISOString(), snapshots: Object.fromEntries(entries) }, {
    headers: { "cache-control": "public, max-age=300", ...corsHeaders(request, env) },
  });
}
