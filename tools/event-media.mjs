/* Which recent headlines could add photos, video or news to an event card?
   ------------------------------------------------------------------------
   Feeds #w26je's 🎞 "Photos, video & news" buttons (#7bg2e). Mike's picks:
   every event card; the feeds news-vs-pages.mjs already reads, plus YouTube
   search for dated cards (2026-12-12, when YOUTUBE_KEY is set — a free
   YouTube Data API key; without it the scan runs on the feeds alone); and
   nothing goes on the site by itself — the Sunday digest lists
   what was found, and a Claude session adds the ones Mike OKs to
   data/event-media.json, which the cards read.

   Event cards scanned:
     Skyfalls    NASA's eyewitness fireballs     /api/skyfall-archive
     Fireballs   CNEOS sensor fireballs          /api/fireball-archive
     Launches    recent launches                 /api/launches?scope=recent
     Sky events  eclipses and meteor showers     data/astronomy-events.json
     Impacts     the curated catalogue           assets/impacts.js (by name, any date)
   Dated cards match only headlines from the event day to TRAIL days after it.
   Skywatch    one card, "skywatch:public": sky sightings people shared with
               photos/video (#lrzhb). Not an event, so it spans the whole scan window.
               The weekly digest posts these to /api/skywatch-queue for review on
               /admin instead of listing them (functions/lib/skywatch-review.js).
   YouTube: one search per dated card (the card's `q`), limited to the same
   event-day-to-TRAIL window, results still have to pass the card's test.
   A search costs 100 of the free 10,000 daily units, so at most YT_MAX runs.

   Usage:  node tools/event-media.mjs [--days 7] [--queue] [--skywatch]   (prints the finds; --queue also sends Skywatch finds to /admin; --skywatch scans only that card)
           import { eventMedia } from "./event-media.mjs" */

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { headlines } from "./news-vs-pages.mjs";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const root = new URL("../", import.meta.url);
const TRAIL = 10;                                    // days after an event its coverage still counts
const SKYWORDS = /\b(fireball|meteor|bolide|meteorite)s?\b/i;
const UAPWORDS = /\b(UAPs?|UFOs?|unidentified (anomalous|aerial|flying)|(strange|mysterious|unexplained|odd|weird) (lights?|objects?|glow)|lights? (in|over) the sky)\b/i;
// Skywatch takes itself seriously: thumbnail-bait titles never reach the digest.
const CLICKBAIT = /\b(shocking|mothership|alien|disclosure|proof|insane|terrifying|unbelievable|compilation|top \d+|won.?t believe|don.?t want you|they.?re hiding|caught on (camera|video)|what is really)\b|!|\.\.\.|…/i;
const bait = (title) => CLICKBAIT.test(title) || /\b[A-Z]{5,}\b/.test(title);  // a SHOUTED word, case-sensitive
const MEDIA = /\b(video|photos?|footage|camera|images?|watch|captured|pictures?)\b/i;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[\\s-]");
const word = (s) => new RegExp(`(^|[^\\w-])${esc(s)}(?![\\w-])`, "i");
const getJson = async (p) => { const r = await fetch(SITE + p, { headers: { "User-Agent": "AstroLAB-event-media/1.0" }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${p} -> ${r.status}`); return r.json(); };
const day = (t) => new Date(t).toISOString().slice(0, 10);
const YT_MAX = 30;
// YouTube returns titles HTML-escaped ("China&#39;s"); the digest is plain text.
const unent = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
// GitHub passes the key as a secret; locally it may sit in ~/.secrets/astrolab/youtube-key.
const ytKey = () => { try { return process.env.YOUTUBE_KEY || readFileSync(`${homedir()}/.secrets/astrolab/youtube-key`, "utf8").trim(); } catch { return ""; } };

// Place words worth matching: "Trecastle, Ontario" → Trecastle, Ontario. Short words and directions are noise.
const placeWords = (s) => (s || "").split(/[,;/()]+|\s+(?:and|of|near|over)\s+/i).map((w) => w.trim())
  .filter((w) => w.length >= 4 && !/^(north|south|east|west|central|eastern|western|northern|southern|united states|usa)$/i.test(w));

/* Each card → { key, page, title, at (ms, null = any date), test(text) }. The key
   is what data/event-media.json uses, so an OK'd link lands on the right card. */
async function cards(since) {
  const out = [], recent = (ms) => ms >= since - TRAIL * 864e5;
  const skip = (what) => (e) => { console.warn(`event-media: ${what} unavailable (${e.message})`); return null; };

  // Skywatch: anything people filmed in the sky this week. First, so a short YouTube quota still covers it. YouTube's q takes | as OR.
  out.push({ key: "skywatch:public", page: "Skywatch", title: "Sky sightings people shared", at: since,
    q: "lights in the sky news|unexplained lights residents report|UAP sighting news", test: (t) => UAPWORDS.test(t), bait });
  const sf = await getJson("/api/skyfall-archive").catch(skip("skyfalls"));
  for (const e of sf?.events || []) {
    const at = Date.parse(e.t), places = placeWords(e.place).map(word);
    if (recent(at)) out.push({ key: `skyfall:${e.id}`, page: "Fireballs (seen)", title: `Fireball over ${e.place || "North America"}`, at,
      q: `fireball ${e.place || ""}`.trim(), test: (t) => SKYWORDS.test(t) && (!places.length || places.some((re) => re.test(t))) });
  }

  const fb = await getJson("/api/fireball-archive").catch(skip("CNEOS fireballs"));
  if (fb) {
    const F = Object.fromEntries(fb.fields.map((f, i) => [f, i]));
    for (const r of fb.data) {
      const at = Date.parse(r[F.date].replace(" ", "T") + "Z"), where = [r[F["near-place"]], r[F["near-country"]]].filter(Boolean), places = where.map(word);
      if (recent(at)) out.push({ key: `fireball:${r[F.date]}`, page: "Fireballs (sensors)", title: `Fireball ${r[F.date]} UTC${r[F["near-country"]] ? `, off ${r[F["near-country"]]}` : ""}`, at,
        q: where.length ? `fireball ${where.join(" ")}` : null, test: (t) => SKYWORDS.test(t) && places.some((re) => re.test(t)) });
    }
  }

  const ln = await getJson("/api/launches?scope=recent").catch(skip("launches"));
  for (const l of ln?.results || []) {
    const at = Date.parse(l.net), mission = (l.name.split("|")[1] || l.name).trim();
    if (!recent(at) || mission.length < 4 || /^unknown/i.test(mission)) continue;
    const re = word(mission);
    out.push({ key: `launch:${l.id}`, page: "Launches", title: l.name, at, q: `${mission} launch`, test: (t) => re.test(t) });
  }

  // Recurring showers fall on this year's month/day; one-off events carry a date.
  const sky = JSON.parse(readFileSync(new URL("data/astronomy-events.json", root), "utf8"));
  const yr = new Date(since).getUTCFullYear();
  for (const e of [...sky.recurringEvents, ...sky.events]) {
    const at = e.date ? Date.parse(e.date) : Date.UTC(yr, e.month - 1, e.day);
    const name = e.title.replace(/^[^\p{L}]+/u, "").replace(/\s+Meteor Shower$/i, "").trim();
    if (!recent(at)) continue;
    const re = word(e.type === "meteor" ? name : name.replace(/^(Total|Partial|Annular|Penumbral)\s+/i, ""));
    out.push({ key: `sky:${e.id}`, page: "This month", title: e.title.replace(/^[^\p{L}]+/u, ""), at, q: name, test: (t) => re.test(t) });
  }


  // Impacts are history, so any date: a new Tunguska study is news about that card.
  const imp = readFileSync(new URL("assets/impacts.js", root), "utf8");
  for (const [, name] of imp.matchAll(/\{\s*name:\s*"([^"]+)"/g)) {
    const re = word(name.replace(/\s*\(.*?\)/g, ""));
    out.push({ key: `impact:${name}`, page: "Impacts", title: name, at: null, test: (t) => re.test(t) });
  }
  return out;
}

/* YouTube videos for one card, in its window, that pass its test. The key goes in the
   query string, so errors report only the status — never the URL. */
async function youtube(c, key) {
  const u = new URLSearchParams({ part: "snippet", type: "video", maxResults: "5", q: c.q, key,
    publishedAfter: new Date(c.at - 864e5).toISOString(), publishedBefore: new Date(Math.min(Date.now(), c.at + TRAIL * 864e5)).toISOString() });
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${u}`, { signal: AbortSignal.timeout(20000) });
  // The error reason (e.g. keyInvalid, quotaExceeded) is safe to log; the URL holds the key and is not.
  if (!r.ok) throw new Error(`YouTube search -> ${r.status} ${(await r.json().catch(() => ({}))).error?.errors?.[0]?.reason || ""}`.trim());
  return ((await r.json()).items || []).filter((v) => c.test(unent(`${v.snippet.title} ${v.snippet.description}`)) && !c.bait?.(unent(v.snippet.title)))
    .map((v) => ({ date: v.snippet.publishedAt.slice(0, 10), site: `YouTube · ${unent(v.snippet.channelTitle)}`, title: unent(v.snippet.title),
      url: `https://www.youtube.com/watch?v=${v.id.videoId}`, media: true }));
}

/* → [{ key, page, title, links: [{ date, site, title, url, media }] }], cards with photo/video-sounding links first. */
export async function eventMedia(days = 7, only = null) {
  const since = Date.now() - days * 864e5;
  // `only` = one card key (the nightly Skywatch run): one YouTube search instead of ~30.
  const [every, news] = await Promise.all([cards(since), headlines(days).catch((e) => { console.warn(`event-media: news feeds unavailable (${e.message})`); return []; })]);
  const all = only ? every.filter((c) => c.key === only) : every;
  const found = [], key = ytKey();
  let searches = 0, ytDown = !key;
  for (const c of all) {
    const links = news.filter((a) => {
      const t = Date.parse(a.published_at);
      if (c.at != null && (t < c.at - 864e5 || t > c.at + TRAIL * 864e5)) return false;
      return c.test(`${a.title} ${a.summary || ""}`);
    }).map((a) => ({ date: a.published_at.slice(0, 10), site: a.news_site, title: a.title, url: a.url, img: a.image_url || null, media: MEDIA.test(`${a.title} ${a.summary || ""}`) }));
    // Only events that have already happened: a future date makes an empty window, which YouTube rejects (400).
    if (!ytDown && c.q && c.at != null && c.at < Date.now() && searches < YT_MAX) {
      searches++;
      // One failure (quota, bad key) stops YouTube for this run; the feed finds still go out.
      links.push(...await youtube(c, key).catch((e) => { console.warn(`event-media: ${e.message}`); ytDown = true; return []; }));
    }
    if (links.length) found.push({ key: c.key, page: c.page, title: c.title, when: c.at && day(c.at), links });
  }
  const score = (f) => f.links.filter((l) => l.media).length;
  return found.sort((a, b) => score(b) - score(a) || b.links.length - a.links.length);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/").replace(/^(?=[A-Za-z]:)/, "/")}`) {
  const di = process.argv.indexOf("--days");
  const found = await eventMedia(di > -1 ? Number(process.argv[di + 1]) || 7 : 7, process.argv.includes("--skywatch") ? "skywatch:public" : null);
  for (const f of found) {
    console.log(`${f.title} (${f.page}${f.when ? `, ${f.when}` : ""})  key: ${f.key}`);
    for (const l of f.links.slice(0, 4)) console.log(`    ${l.media ? "🎥" : "  "} ${l.date} ${l.site}: ${l.title}\n         ${l.url}${l.img ? `\n         picture: ${l.img}` : ""}`);
  }
  if (!found.length) console.log("No headlines matched an event card.");
  // --queue: also send the Skywatch finds to /admin's review queue (needs SEED_TOKEN), as the Sunday digest does.
  const sky = found.find((f) => f.key === "skywatch:public");
  if (process.argv.includes("--queue") && sky) {
    const r = await fetch(`${SITE}/api/skywatch-queue`, { method: "POST", headers: { "x-seed-token": process.env.SEED_TOKEN || "", "content-type": "application/json" },
      body: JSON.stringify({ finds: sky.links.map(({ url, title, site, date }) => ({ url, title, site, date })) }) });
    console.log(`Skywatch review queue: ${r.status} ${await r.text()}`);
  }
}
