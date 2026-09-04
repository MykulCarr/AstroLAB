// Cloudflare Pages Function — serve the In-The-Sky.org annual sky calendar.
// GET /api/ical?year=2026
//
// R2 first, upstream second. in-the-sky.org deployed Anubis (an anti-scraper
// proof-of-work interstitial) in early September 2026; it challenges browser-
// like User-Agents and, from Cloudflare's egress, challenges regardless of what
// the Worker sends. So the snapshot is built by a GitHub runner — which is
// waved through — and pushed to R2 by tools/seed-ical.js. See ical-seed.js.
//
// The upstream path is kept rather than deleted: it costs a few lines, covers a
// year nobody has seeded yet, and takes over again by itself if in-the-sky.org
// ever stops challenging us.
import { corsHeaders } from "../lib/cors.js";
import { trimIcal, isCalendar, icalKey } from "../lib/ical.js";

const CACHE = "public, max-age=21600";   // 6 h, matching the seed schedule

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  /* Clamp the year to a window we'd actually display. Accepting any 4-digit
     value meant 10,000 distinct upstream URLs — and in-the-sky.org is a small
     volunteer site, so an indexed crawler or a bored visitor walking the range
     would hammer someone else's server on our behalf. Eight values instead. */
  const now = new Date().getUTCFullYear();
  const asked = parseInt(url.searchParams.get("year") || "", 10);
  const year = Number.isFinite(asked) ? Math.min(now + 5, Math.max(now - 2, asked)) : now;

  const send = (body, source, extra = {}) => new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "cache-control": CACHE,
      "x-ical-source": source,          // so the currency check can tell how it was served
      ...extra,
      ...corsHeaders(request, env),
    },
  });

  if (env.MEDIA) {
    const o = await env.MEDIA.get(icalKey(year));
    // `uploaded` is the seed time, which is the age that actually matters —
    // a snapshot the runner stopped refreshing is the failure mode to catch.
    if (o) return send(o.body, "r2", { "last-modified": o.uploaded.toUTCString() });
  }

  try {
    const r = await fetch(`https://in-the-sky.org/newscalyear_ical.php?year=${year}&maxdiff=7`, {
      headers: {
        "Accept": "text/calendar, text/plain, */*",
        /* Anubis waves through clients that identify themselves plainly and
           challenges anything that looks like a browser. This does not get us
           past it from Cloudflare — that is why the seeder exists — but it is
           the right thing to send a small volunteer site either way. */
        "User-Agent": "AstroLAB/1.0 (+https://astrolaboratory.net; astronomy calendar proxy)",
      },
      cf: { cacheTtl: 21600, cacheEverything: true },
    });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });

    const text = await r.text();
    if (!isCalendar(text)) return new Response("Upstream did not return a calendar", { status: 502 });
    return send(trimIcal(text), "upstream");
  } catch (e) {
    return new Response("Proxy error", { status: 502 });
  }
}
