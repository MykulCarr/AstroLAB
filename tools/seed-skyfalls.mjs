/* Archive NASA's write-ups of eyewitness fireballs ("Skyfalls").
   ----------------------------------------------------------------
   CNEOS (seed-fireballs.mjs) only logs what U.S. Government sensors catch —
   mostly big events over the ocean. The fireballs people actually see and the
   news covers are written up separately by NASA's Meteoroid Environment Office
   at fireballs.ndc.nasa.gov/skyfalls: 215 since 2018, of which CNEOS had 8. The
   Great Lakes fireball of 25 Nov 2026 (1,300 witnesses) is how we found out.

   There is no API, so this reads NASA's own HTML: the list pages for ids and
   place names, then each event page for the summary and the data table. US
   Government work, public domain. Only new events, plus anything from the last
   three weeks (NASA fills a page in after first posting it), are fetched.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/seed-skyfalls.mjs
     node tools/seed-skyfalls.mjs --dry-run      # fetch and parse, post nothing
     node tools/seed-skyfalls.mjs --all          # re-read every event page */

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run"), ALL = process.argv.includes("--all");
const NASA = "https://fireballs.ndc.nasa.gov/skyfalls/";
const UA = "AstroLAB/1.0 (+https://astrolaboratory.net; fireball archive)";
const REFRESH_DAYS = 21;
// Seeding beta (SITE=https://beta.astrolaboratory.net) needs its Access service token.
const ACCESS = process.env.CF_ACCESS_CLIENT_ID
  ? { "CF-Access-Client-Id": process.env.CF_ACCESS_CLIENT_ID, "CF-Access-Client-Secret": process.env.CF_ACCESS_CLIENT_SECRET } : {};

if (!TOKEN && !DRY) { console.error("Set SEED_TOKEN (or ADMIN_TOKEN). Use --dry-run to build without posting."); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", deg: "°", rarr: "→" };
const text = (h) => h.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m)
  .replace(/\s+/g, " ").trim();
const rows = (html) => [...html.matchAll(/<tr[\s\S]*?<\/tr>/gi)]
  .map((r) => [...r[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => text(c[1])));

// Polite: one request at a time, half a second apart, one retry on a blip.
async function get(url) {
  for (const wait of [0, 15]) {
    if (wait) await sleep(wait * 1000);
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.ok) { await sleep(500); return await r.text(); }
      if (r.status < 500) throw new Error(`${url} -> ${r.status}`);
    } catch (e) { if (wait) throw e; console.error(`retrying ${url}: ${e.message}`); }
  }
}

/* "+43.070, -83.053" -> [43.07, -83.053];  "107.3 km → 51.1 km (…)" -> [107.3, 51.1] */
const latLon = (s) => { const m = (s || "").match(/([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
const alts = (s) => { const m = (s || "").match(/([\d.]+)\s*km\s*→\s*([\d.]+)\s*km/); return m ? [+m[1], +m[2]] : null; };
const kms = (s) => { const m = (s || "").match(/([\d.]+)\s*km\/s/); return m ? +m[1] : null; };
const val = (s) => (s && s !== "-" ? s : null);

/* The camera stills NASA posts under "Images and Video from …", each linking its
   clip. Paths only (the site serves them through /api/event-media, never from
   NASA directly); the heading names whose cameras they are, for the credit. */
function parseMedia(html) {
  const m = html.match(/<h3[^>]*>\s*(Images?[^<]*?)<\/h3>([\s\S]*?)(?:<h3|$)/i);
  if (!m) return null;
  const items = [...m[2].matchAll(/<a[^>]+href="([^"]+)"[^>]*>\s*<img[^>]+src="([^"]+)"/gi)]
    .map(([, video, img]) => ({ img, video: /\.mp4$/i.test(video) ? video : null }))
    .filter((x) => /^\/media\/[\w/.-]+\.(png|jpe?g)$/i.test(x.img) && (!x.video || /^\/static\/event_videos\/[\w/.-]+\.mp4$/i.test(x.video)))
    .slice(0, 12);
  if (!items.length) return null;
  const from = text(m[1]).replace(/^Images?( and Videos?)? from\s*/i, "") || "NASA";
  return { credit: from, items };
}

/* Some camera networks encode clips as H.264 "High 4:4:4" (profile 244), which no
   browser plays — Chrome and Firefox call the file corrupted. Read each clip's
   profile from its avcC box (the moov box sits at the start or the end of the
   file, so two small Range reads at most) and keep only Baseline/Main/Extended/
   High; an unplayable clip leaves its still. `vetted` marks a checked media set. */
const PLAYABLE = new Set([66, 77, 88, 100]);
async function h264Profile(url) {
  for (const range of ["bytes=0-65535", "bytes=-262144"]) {
    const r = await fetch(url, { headers: { "User-Agent": UA, Range: range } });
    if (!r.ok) throw new Error(`${url} -> ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    await sleep(300);
    const at = buf.indexOf("avcC");
    if (at > 0) return buf[at + 5];
  }
  return null;
}
async function vetMedia(media) {
  if (!media) return null;
  let sure = true;   // a failed read keeps the clip and leaves the set unvetted, so the next run retries
  for (const x of media.items) {
    if (!x.video) continue;
    let profile;
    try { profile = await h264Profile(`https://fireballs.ndc.nasa.gov${x.video}`); }
    catch (e) { console.error(`  could not check ${x.video}: ${e.message}`); sure = false; continue; }
    if (!PLAYABLE.has(profile)) { console.log(`  unplayable clip (profile ${profile}): ${x.video}`); x.video = null; }
  }
  return sure ? { ...media, vetted: true } : media;
}

function parseEvent(id, html) {
  // NASA's own account: the paragraphs above the first sub-heading, minus the thank-you line.
  const intro = html.split(/<h3/i)[0];
  const summary = [...intro.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => text(m[1]))
    .filter((p) => p && !/^we thank/i.test(p)).slice(0, 2).join("\n\n").slice(0, 1500);
  const d = Object.fromEntries(rows(html).filter((c) => c.length === 2));
  // Cameras when NASA's network saw it, else the path NASA fitted to witness reports.
  const by = d["NASA Camera Start Lat/Lon"] ? "NASA Camera" : d["Chicken Little Start Lat/Lon"] ? "Chicken Little" : null;
  const t = id.replace(/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)$/, "$1-$2-$3T$4:$5:$6Z");
  return {
    id, t, summary,
    mag: val(d.Magnitude) != null && Number.isFinite(+d.Magnitude) ? +d.Magnitude : null,
    size: val(d.Size), origin: val(d.Origin), ams: val(d["AMS Event"]),
    method: by === "NASA Camera" ? "NASA cameras" : by ? "witness reports" : null,
    start: by && latLon(d[`${by} Start Lat/Lon`]), end: by && latLon(d[`${by} End Lat/Lon`]),
    altKm: by && alts(d[`${by} Altitude`]), kms: by && kms(d[`${by} Speed`]),
    url: `${NASA}events/${id}/`,
    media: parseMedia(html),
  };
}

// What we already hold: an empty archive (404) means this is the backfill.
const have = await fetch(`${SITE}/api/skyfall-archive`, { headers: { "User-Agent": UA, ...ACCESS } })
  .then((r) => (r.ok ? r.json() : { events: [] })).catch(() => ({ events: [] }));
const known = new Map(have.events.map((e) => [e.id, e]));
const fresh = (id) => Date.now() - Date.parse(id.replace(/^(\d{4})(\d\d)(\d\d).*/, "$1-$2-$3")) < REFRESH_DAYS * 864e5;
// Re-read an event that is new, recent, or archived before we kept its media
// (2026-12-13) or before its clips were checked for playability — so the first
// run after either change backfills by itself.
const stale = (e) => !("media" in e) || (e.media && !e.media.vetted);
const due = (id) => ALL || !known.has(id) || fresh(id) || stale(known.get(id));

// Walk the list newest-first until a page has nothing new or recent. A page
// number past the end serves the last page again, so a repeat also ends it.
const listed = [], seen = new Set();
for (let page = 1; page <= 40; page++) {
  const found = rows(await get(`${NASA}?page=${page}`)).filter((c) => /^\d{8}-\d{6}$/.test(c[0]) && !seen.has(c[0]))
    .map((c) => ({ id: c[0], place: val(c[3]) }));
  found.forEach((e) => seen.add(e.id));
  listed.push(...found);
  if (!found.length || !found.some((e) => due(e.id))) break;
}
if (!listed.length) throw new Error("NASA's Skyfalls list parsed to nothing — page layout changed? Refusing to seed.");

const todo = listed.filter((e) => due(e.id));
console.log(`listed ${listed.length}, archive has ${known.size}, reading ${todo.length} event page(s)`);
const events = [];
for (const { id, place } of todo) {
  try {
    const e = parseEvent(id, await get(`${NASA}events/${id}/`));
    events.push({ ...e, media: await vetMedia(e.media), place });
  }
  catch (e) { console.error(`skipped ${id}: ${e.message}`); }   // one bad page must not stop the rest
}
for (const e of events.slice(0, 3)) console.log(`  ${e.id} ${e.place} · ${e.method || "no path"} · ${e.summary.slice(0, 80)}…`);
const withMedia = events.filter((e) => e.media);
console.log(`${withMedia.length} with camera media (${[...new Set(withMedia.map((e) => e.media.credit))].join(" · ")})`);
if (DRY || !events.length) { console.log(DRY ? `dry run: ${events.length} parsed` : "nothing new"); process.exit(0); }

const r = await fetch(`${SITE}/api/skyfall-seed`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-seed-token": TOKEN, "User-Agent": UA, ...ACCESS },
  body: JSON.stringify({ events }),
});
const out = await r.text();
if (!r.ok) { console.error(`seed failed ${r.status}: ${out.slice(0, 200)}`); process.exit(1); }
console.log(`seeded: ${out}`);
