/* Which recent headlines could add photos, video or news to an event card?
   ------------------------------------------------------------------------
   Feeds #w26je's 🎞 "Photos, video & news" buttons (#7bg2e). Mike's picks:
   every event card; only the feeds news-vs-pages.mjs already reads (no new
   keys); and nothing goes on the site by itself — the Sunday digest lists
   what was found, and a Claude session adds the ones Mike OKs to
   data/event-media.json, which the cards read.

   Event cards scanned:
     Skyfalls    NASA's eyewitness fireballs     /api/skyfall-archive
     Fireballs   CNEOS sensor fireballs          /api/fireball-archive
     Launches    recent launches                 /api/launches?scope=recent
     Sky events  eclipses and meteor showers     data/astronomy-events.json
     Impacts     the curated catalogue           assets/impacts.js (by name, any date)
   Dated cards match only headlines from the event day to TRAIL days after it.
   Skywatch (UAP) has reports, not event cards, so it is not scanned.

   Usage:  node tools/event-media.mjs [--days 7]     (prints the finds)
           import { eventMedia } from "./event-media.mjs" */

import { readFileSync } from "node:fs";
import { headlines } from "./news-vs-pages.mjs";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const root = new URL("../", import.meta.url);
const TRAIL = 10;                                    // days after an event its coverage still counts
const SKYWORDS = /\b(fireball|meteor|bolide|meteorite)s?\b/i;
const MEDIA = /\b(video|photos?|footage|camera|images?|watch|captured|pictures?)\b/i;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[\\s-]");
const word = (s) => new RegExp(`(^|[^\\w-])${esc(s)}(?![\\w-])`, "i");
const getJson = async (p) => { const r = await fetch(SITE + p, { headers: { "User-Agent": "AstroLAB-event-media/1.0" }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${p} -> ${r.status}`); return r.json(); };
const day = (t) => new Date(t).toISOString().slice(0, 10);

// Place words worth matching: "Trecastle, Ontario" → Trecastle, Ontario. Short words and directions are noise.
const placeWords = (s) => (s || "").split(/[,;/()]+|\s+(?:and|of|near|over)\s+/i).map((w) => w.trim())
  .filter((w) => w.length >= 4 && !/^(north|south|east|west|central|eastern|western|northern|southern|united states|usa)$/i.test(w));

/* Each card → { key, page, title, at (ms, null = any date), test(text) }. The key
   is what data/event-media.json uses, so an OK'd link lands on the right card. */
async function cards(since) {
  const out = [], recent = (ms) => ms >= since - TRAIL * 864e5;
  const skip = (what) => (e) => { console.warn(`event-media: ${what} unavailable (${e.message})`); return null; };

  const sf = await getJson("/api/skyfall-archive").catch(skip("skyfalls"));
  for (const e of sf?.events || []) {
    const at = Date.parse(e.t), places = placeWords(e.place).map(word);
    if (recent(at)) out.push({ key: `skyfall:${e.id}`, page: "Fireballs (seen)", title: `Fireball over ${e.place || "North America"}`, at,
      test: (t) => SKYWORDS.test(t) && (!places.length || places.some((re) => re.test(t))) });
  }

  const fb = await getJson("/api/fireball-archive").catch(skip("CNEOS fireballs"));
  if (fb) {
    const F = Object.fromEntries(fb.fields.map((f, i) => [f, i]));
    for (const r of fb.data) {
      const at = Date.parse(r[F.date].replace(" ", "T") + "Z"), places = [r[F["near-place"]], r[F["near-country"]]].filter(Boolean).map(word);
      if (recent(at)) out.push({ key: `fireball:${r[F.date]}`, page: "Fireballs (sensors)", title: `Fireball ${r[F.date]} UTC${r[F["near-country"]] ? `, off ${r[F["near-country"]]}` : ""}`, at,
        test: (t) => SKYWORDS.test(t) && places.some((re) => re.test(t)) });
    }
  }

  const ln = await getJson("/api/launches?scope=recent").catch(skip("launches"));
  for (const l of ln?.results || []) {
    const at = Date.parse(l.net), mission = (l.name.split("|")[1] || l.name).trim();
    if (!recent(at) || mission.length < 4 || /^unknown/i.test(mission)) continue;
    const re = word(mission);
    out.push({ key: `launch:${l.id}`, page: "Launches", title: l.name, at, test: (t) => re.test(t) });
  }

  // Recurring showers fall on this year's month/day; one-off events carry a date.
  const sky = JSON.parse(readFileSync(new URL("data/astronomy-events.json", root), "utf8"));
  const yr = new Date(since).getUTCFullYear();
  for (const e of [...sky.recurringEvents, ...sky.events]) {
    const at = e.date ? Date.parse(e.date) : Date.UTC(yr, e.month - 1, e.day);
    const name = e.title.replace(/^[^\p{L}]+/u, "").replace(/\s+Meteor Shower$/i, "").trim();
    if (!recent(at)) continue;
    const re = word(e.type === "meteor" ? name : name.replace(/^(Total|Partial|Annular|Penumbral)\s+/i, ""));
    out.push({ key: `sky:${e.id}`, page: "This month", title: e.title.replace(/^[^\p{L}]+/u, ""), at, test: (t) => re.test(t) });
  }

  // Impacts are history, so any date: a new Tunguska study is news about that card.
  const imp = readFileSync(new URL("assets/impacts.js", root), "utf8");
  for (const [, name] of imp.matchAll(/\{\s*name:\s*"([^"]+)"/g)) {
    const re = word(name.replace(/\s*\(.*?\)/g, ""));
    out.push({ key: `impact:${name}`, page: "Impacts", title: name, at: null, test: (t) => re.test(t) });
  }
  return out;
}

/* → [{ key, page, title, links: [{ date, site, title, url, media }] }], cards with photo/video-sounding links first. */
export async function eventMedia(days = 7) {
  const since = Date.now() - days * 864e5;
  const [all, news] = await Promise.all([cards(since), headlines(days)]);
  const found = [];
  for (const c of all) {
    const links = news.filter((a) => {
      const t = Date.parse(a.published_at);
      if (c.at != null && (t < c.at - 864e5 || t > c.at + TRAIL * 864e5)) return false;
      return c.test(`${a.title} ${a.summary || ""}`);
    }).map((a) => ({ date: a.published_at.slice(0, 10), site: a.news_site, title: a.title, url: a.url, media: MEDIA.test(`${a.title} ${a.summary || ""}`) }));
    if (links.length) found.push({ key: c.key, page: c.page, title: c.title, when: c.at && day(c.at), links });
  }
  const score = (f) => f.links.filter((l) => l.media).length;
  return found.sort((a, b) => score(b) - score(a) || b.links.length - a.links.length);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/").replace(/^(?=[A-Za-z]:)/, "/")}`) {
  const di = process.argv.indexOf("--days");
  const found = await eventMedia(di > -1 ? Number(process.argv[di + 1]) || 7 : 7);
  for (const f of found) {
    console.log(`${f.title} (${f.page}${f.when ? `, ${f.when}` : ""})  key: ${f.key}`);
    for (const l of f.links.slice(0, 4)) console.log(`    ${l.media ? "🎥" : "  "} ${l.date} ${l.site}: ${l.title}\n         ${l.url}`);
  }
  if (!found.length) console.log("No headlines matched an event card.");
}
