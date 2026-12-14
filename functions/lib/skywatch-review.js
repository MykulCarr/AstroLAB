// Skywatch's "Seen by the public" review (#lrzhb). One R2 file holds all three lists:
//   queue     finds the weekly scan posted, waiting for Mike on /admin
//   public    the ones he added, shown on /skywatch (via /api/skywatch-public)
//   rejected  ids he called "not real" — never queued again
// A sighting's id is its YouTube id when it has one, else its URL, so the same
// video found twice is one item.
export const REVIEW_KEY = "skywatch/review.json";
export const SUSPECTS = [
  "Rocket launch plume", "Starlink satellite train", "International Space Station", "Satellite glint",
  "A bright planet", "Meteor or fireball", "Re-entering rocket or satellite", "Aircraft or drone", "Balloon or lantern",
];
const MAX_QUEUE = 50, MAX_REJECTED = 500;

const ytId = (u) => (/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/.exec(u) || [])[1];
export const idOf = (url) => ytId(url) || url;
const str = (s, max) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
const day = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

export async function load(env) {
  const j = await env.MEDIA?.get(REVIEW_KEY).then((o) => o && o.json()).catch(() => null);
  return { queue: j?.queue || [], public: j?.public || [], rejected: j?.rejected || [] };
}
export const save = (env, r) => env.MEDIA.put(REVIEW_KEY, JSON.stringify(r), { httpMetadata: { contentType: "application/json" } });

/* Finds from the scan → how many were new. Anything already queued, shown or rejected is skipped. */
export function addFinds(r, finds) {
  const known = new Set([...r.queue.map((x) => x.id), ...r.public.map((x) => x.id), ...r.rejected]);
  let added = 0;
  for (const f of finds) {
    if (!f || !/^https:\/\//.test(f.url) || f.url.length > 500 || !str(f.title, 300) || !str(f.site, 120) || !day(f.date)) continue;
    const id = idOf(f.url);
    if (known.has(id)) continue;
    known.add(id);
    r.queue.push({ id, url: f.url, title: f.title, site: f.site, date: f.date });
    added++;
  }
  r.queue = r.queue.slice(-MAX_QUEUE);
  return added;
}

/* One of Mike's decisions → [] or [{ field, msg }].
   likely  on the page as "Likely explained: <suspect>"   needs where + suspect
   open    on the page as "Unverified"                     needs where
   reject  off the page (or out of the queue), never re-suggested */
export function decide(r, d) {
  const errors = [];
  if (!d || typeof d.id !== "string") return [{ field: "id", msg: "missing" }];
  const inQueue = r.queue.find((x) => x.id === d.id), inPublic = r.public.find((x) => x.id === d.id);
  const item = inQueue || inPublic;
  if (!item) return [{ field: "id", msg: "not in the review list" }];
  if (!["likely", "open", "reject"].includes(d.action)) return [{ field: "action", msg: "must be likely, open or reject" }];

  if (d.action === "reject") {
    r.queue = r.queue.filter((x) => x.id !== d.id);
    r.public = r.public.filter((x) => x.id !== d.id);
    r.rejected = [...r.rejected, d.id].slice(-MAX_REJECTED);
    return [];
  }
  if (!str(d.where, 80)) errors.push({ field: "where", msg: "say where it was seen (up to 80 characters)" });
  if (d.note != null && d.note !== "" && !str(d.note, 300)) errors.push({ field: "note", msg: "up to 300 characters" });
  if (d.action === "likely" && !SUSPECTS.includes(d.suspect)) errors.push({ field: "suspect", msg: "pick one of the usual suspects" });
  if (errors.length) return errors;

  const entry = { id: item.id, url: item.url, title: item.title, site: item.site, date: item.date,
    where: d.where.trim(), note: d.note?.trim() || null, suspect: d.action === "likely" ? d.suspect : null };
  r.queue = r.queue.filter((x) => x.id !== d.id);
  r.public = [entry, ...r.public.filter((x) => x.id !== d.id)];
  return [];
}
