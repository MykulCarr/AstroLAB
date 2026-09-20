// Cloudflare Pages Function — serve tonight's AI-written sky digest.
// GET /api/digest
//
// R2 only — there is no live upstream to fall back to the way /api/ical and
// /api/launches have one. The "upstream" here is the ai-engine on the NUC,
// which only speaks Tailscale (unreachable from this Function or from a
// visitor) and is explicitly best-effort — the host it runs on sleeps. A
// missing or stale entry is not an error to surface, just nothing to show:
// the page hides the block, the same way it already handles an unreachable
// feed elsewhere on the site.
import { corsHeaders } from "../lib/cors.js";
import { DIGEST_KEY } from "../lib/digest.js";

const CACHE = "public, max-age=3600";        // an hour; the writer runs once/day
const STALE_AFTER_MS = 36 * 60 * 60 * 1000;  // one missed day is fine, two is stale

export async function onRequestGet({ request, env }) {
  const headers = { "content-type": "application/json", "cache-control": CACHE, ...corsHeaders(request, env) };
  const empty = () => new Response("null", { status: 200, headers });

  if (!env.MEDIA) return empty();

  const o = await env.MEDIA.get(DIGEST_KEY);
  if (!o) return empty();

  // `uploaded` is when build-digest.js wrote this, which is the age that
  // actually matters — a digest the job stopped refreshing is the failure
  // mode to hide, not a reason to keep showing yesterday's plan as tonight's.
  if (Date.now() - o.uploaded.getTime() > STALE_AFTER_MS) return empty();

  return new Response(await o.text(), { headers: { ...headers, "last-modified": o.uploaded.toUTCString() } });
}
