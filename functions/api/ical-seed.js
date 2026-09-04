// Cloudflare Pages Function — admin seed for the sky-events calendar.
// in-the-sky.org runs Anubis, an anti-scraper interstitial, and it challenges
// Cloudflare's egress no matter what User-Agent the Worker sends — verified by
// deploying a polite UA and still getting the challenge page. A GitHub runner
// is waved straight through, so the same shape as /api/launches-seed applies:
// a trusted client that CAN reach the source pushes the snapshot into R2, and
// the GET Function serves it without ever leaving Cloudflare.
//
// POST /api/ical-seed?year=2026   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
// body: the trimmed iCal text (content-type text/calendar)
import { secretEquals } from "../lib/admin-auth.js";
import { isCalendar, trimIcal, icalKey } from "../lib/ical.js";

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  // Both candidates are always compared, so the response time doesn't reveal
  // which token matched — or that only one of the two is configured.
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  if (!seedOk && !adminOk) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });

  /* Same window the GET Function clamps to, for the same reason: a bounded set
     of keys rather than one per 4-digit number anyone cares to POST. */
  const now = new Date().getUTCFullYear();
  const asked = parseInt(new URL(request.url).searchParams.get("year") || "", 10);
  if (!Number.isFinite(asked) || asked < now - 2 || asked > now + 5) {
    return new Response("year out of range", { status: 400 });
  }

  const raw = await request.text();
  /* Refuse anything that isn't a calendar. Without this the seeder could
     overwrite a good snapshot with a challenge page it was served itself —
     turning the one copy that still works into another silent blank. */
  if (!isCalendar(raw)) return new Response("not a calendar", { status: 400 });

  /* Trim here rather than in the seeder. The reader imports the same module a
     few lines away, so there is exactly one copy of the rules and no chance of
     the stored snapshot being trimmed differently from what a live upstream
     fetch would produce. It also keeps tools/seed-ical.js dependency-free and
     free of any import across the Functions boundary. */
  const text = trimIcal(raw);
  const events = (text.match(/^BEGIN:VEVENT/gmi) || []).length;
  if (!events) return new Response("no events", { status: 400 });

  await env.MEDIA.put(icalKey(asked), text, {
    httpMetadata: { contentType: "text/calendar; charset=utf-8" },
  });
  return Response.json({ ok: true, year: asked, events, bytes: text.length, trimmedFrom: raw.length });
}
