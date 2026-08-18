// Cloudflare Pages Function — proxy the In-The-Sky.org annual iCal feed.
// Server-side fetch sidesteps browser CORS; edge-cached 6h. GET /api/ical?year=2026
import { corsHeaders } from "../lib/cors.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  /* Clamp the year to a window we'd actually display. Accepting any 4-digit
     value meant 10,000 distinct upstream URLs — and in-the-sky.org is a small
     volunteer site, so an indexed crawler or a bored visitor walking the range
     would hammer someone else's server on our behalf. Eight values instead. */
  const now = new Date().getUTCFullYear();
  const asked = parseInt(url.searchParams.get("year") || "", 10);
  const year = String(Number.isFinite(asked) ? Math.min(now + 5, Math.max(now - 2, asked)) : now);

  const upstream = `https://in-the-sky.org/newscalyear_ical.php?year=${year}&maxdiff=7`;

  try {
    const r = await fetch(upstream, {
      headers: { "Accept": "text/calendar, text/plain, */*" },
      cf: { cacheTtl: 21600, cacheEverything: true }
    });
    if (!r.ok) return new Response(`Upstream ${r.status}`, { status: 502 });

    const body = trimIcal(await r.text());
    return new Response(body, {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "cache-control": "public, max-age=21600",
        ...corsHeaders(request, env)
      }
    });
  } catch (e) {
    return new Response("Proxy error", { status: 502 });
  }
}

/* A year of the upstream feed is ~178 KB, and 43% of that is DESCRIPTION prose
   neither consumer reads — index.html and thismonth.js parse only SUMMARY,
   DTSTART, URL and UID. DTSTAMP is another 7% nobody uses.

   Dropping them roughly halves the download for every visitor while leaving
   valid iCal, so no parser has to change.

   iCal folds long values across lines, with continuations starting in a space
   or tab. Dropping a property therefore means dropping its continuation lines
   too — otherwise the orphaned remnants parse as garbage properties. */
const DROP = /^(DESCRIPTION|DTSTAMP|X-[A-Z-]+)[;:]/i;

function trimIcal(text) {
  const out = [];
  let dropping = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^[ \t]/.test(line)) {          // folded continuation of the line above
      if (!dropping) out.push(line);
      continue;
    }
    dropping = DROP.test(line);
    if (!dropping) out.push(line);
  }
  return out.join("\r\n");
}
