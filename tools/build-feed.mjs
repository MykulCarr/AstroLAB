/* Build the site's "What's new" feed and POST it to /api/feed-seed.
   Sources: the fireball archive, NASA's eyewitness-fireball reports, launches, mission changes (git history of
   data/missions.json), unusually busy meteor nights, and hand-written notes.
   Rules and the hide-list live in tools/feed-rules.json.

   Usage:
     SEED_TOKEN=<seed or admin token> node tools/build-feed.mjs
     node tools/build-feed.mjs --dry-run        # print the items, post nothing
   Needs full git history (actions/checkout fetch-depth: 0) for the mission changes. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { setting } from "./settings-client.mjs";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");
const here = (f) => new URL(f, import.meta.url);
const RULES = JSON.parse(readFileSync(here("./feed-rules.json"), "utf8"));
const ALERTS = await setting("alerts");   // the launch names that count, shared with the email alerts
const DAY = 864e5, now = Date.now();

if (!TOKEN && !DRY) { console.error("Set SEED_TOKEN (or ADMIN_TOKEN). Use --dry-run to build without posting."); process.exit(1); }

const getJson = async (path) => {
  const r = await fetch(SITE + path, { headers: { "User-Agent": "AstroLAB-feed/1.0" } });
  if (!r.ok) throw new Error(`${path} -> ${r.status}`);
  return r.json();
};
// `added` is when it becomes news: the event time for something already past, now for something just announced.
const item = (id, kind, sig, when, title, detail, href) =>
  ({ id, kind, sig, when: new Date(when).toISOString(), added: new Date(Math.min(when, now)).toISOString(), title, detail, href });
const kt = (v) => (v >= 1 ? v.toFixed(v < 10 ? 1 : 0) : v.toFixed(2)) + " kt";

async function fireballs() {
  const a = await getJson("/api/fireball-archive");
  const F = Object.fromEntries(a.fields.map((f, i) => [f, i]));
  const cutoff = now - RULES.fireballDays * DAY;
  return a.data.flatMap((r) => {
    const t = Date.parse(r[F.date].replace(" ", "T") + "Z"), e = parseFloat(r[F["impact-e"]]);
    if (!(t >= cutoff) || !Number.isFinite(e)) return [];
    const sig = e >= RULES.fireballKt.high ? 3 : e >= RULES.fireballKt.notable ? 2 : 1;
    const place = r[F["near-place"]] ? `${Math.round(r[F["near-dist-km"]] * 0.621371).toLocaleString()} mi ${r[F["near-bearing"]]} of ${r[F["near-place"]]}` : "location not reported";
    return [item(`fireball:${r[F.date]}`, "fireball", sig, t, `Fireball, ${kt(e)}`, place, "/fireballs")];
  });
}

// NASA writes these up days after the event, so the window is wider than CNEOS's.
async function skyfalls() {
  const cutoff = now - RULES.skyfallDays * DAY;
  return (await getJson("/api/skyfall-archive")).events.filter((e) => Date.parse(e.t) >= cutoff).map((e) =>
    item(`skyfall:${e.id}`, "fireball", 2, Date.parse(e.t), `Fireball seen over ${e.place || "North America"}`,
      [e.origin, e.summary.split(/(?<=\.)\s/)[0].slice(0, 160)].filter(Boolean).join(" · "), "/fireballs"));
}

async function launches() {
  const wanted = (n) => ALERTS.launchKeywords.some((k) => n.toLowerCase().includes(k.toLowerCase()));
  const [up, rec] = await Promise.all([getJson("/api/launches?scope=upcoming"), getJson("/api/launches?scope=recent")]);
  const make = (l, past) => item(`launch:${l.id}`, "launch", wanted(l.name) ? 3 : 1, Date.parse(l.net), `${past ? "Launched" : "Launch"}: ${l.name}`,
    [l.provider, l.place || l.site, l.statusName].filter(Boolean).join(" · "), "/launches");
  return [
    ...(up.results || []).filter((l) => Date.parse(l.net) <= now + RULES.launchDaysAhead * DAY).map((l) => make(l, false)),
    ...(rec.results || []).filter((l) => Date.parse(l.net) >= now - RULES.launchDaysBack * DAY && /success/i.test(l.statusName)).map((l) => make(l, true)),
  ];
}

// One item per mission whose status or dates changed in a commit of the last 30 days.
function missions() {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
  const out = [];
  try {
    const log = git("log", "--since=30.days", "--format=%H %cI", "--", "data/missions.json").trim().split("\n").filter(Boolean);
    for (const line of log) {
      const [sha, when] = line.split(" ");
      let before;
      try { before = JSON.parse(git("show", `${sha}~1:data/missions.json`)); } catch { continue; }
      const after = JSON.parse(git("show", `${sha}:data/missions.json`)), was = new Map(before.map((m) => [m.id, m]));
      for (const m of after) {
        const o = was.get(m.id), at = Date.parse(when);
        if (!o) out.push(item(`mission:${m.id}:${sha.slice(0, 7)}`, "mission", 2, at, `Mission added: ${m.name}`, m.status.label, "/missions"));
        else if (o.status.label !== m.status.label) out.push(item(`mission:${m.id}:${sha.slice(0, 7)}`, "mission", 3, at, `${m.name}: ${o.status.label} → ${m.status.label}`, "Status updated", "/missions"));
        else if (o.when !== m.when) out.push(item(`mission:${m.id}:${sha.slice(0, 7)}`, "mission", 2, at, `${m.name}: dates updated`, String(m.when), "/missions"));
      }
    }
  } catch (e) { console.error(`mission history unavailable: ${e.message.split("\n")[0]}`); }
  return out;
}

// Planet events worth going out for, from the site's sky calendar — the same set that
// pings Home Assistant (bridge/sky-alerts.js) — from `planetDaysBack` to `planetDaysAhead`.
const PL = "(Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune)";
const MAJOR_PLANET = new RegExp(`^${PL} at (opposition|greatest elongation)|^${PL} at (greatest|peak) brightness|^Conjunction of ${PL} and ${PL}$|^Lunar occultation of ${PL}$`, "i");
const PLANET_WHY = [[/opposition/i, "Up all night and at its brightest for the year"], [/elongation east/i, "Best evening view"],
  [/elongation west/i, "Best morning view"], [/occultation/i, "The Moon passes in front — from part of the Earth only"],
  [/brightness/i, "At its brightest"], [/conjunction/i, "Two planets close together"]];
async function planets() {
  const out = [], from = now - RULES.planetDaysBack * DAY, to = now + RULES.planetDaysAhead * DAY;
  for (const y of new Set([new Date(from).getUTCFullYear(), new Date(to).getUTCFullYear()])) {
    const r = await fetch(`${SITE}/api/ical?year=${y}`, { headers: { "User-Agent": "AstroLAB-feed/1.0" } });
    if (!r.ok) throw new Error(`/api/ical ${y} -> ${r.status}`);
    for (const b of (await r.text()).replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1)) {
      const s = ((b.match(/\nSUMMARY:(.*)/) || [])[1] || "").trim(), uid = ((b.match(/\nUID:(.*)/) || [])[1] || s).trim();
      const d = b.match(/\nDTSTART[^:]*:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
      if (!d || !MAJOR_PLANET.test(s)) continue;
      const t = Date.UTC(+d[1], +d[2] - 1, +d[3], +(d[4] || 12), +(d[5] || 0));
      if (t < from || t > to) continue;
      const planet = s.match(new RegExp(PL, "i"))[1];
      out.push(item(`planet:${uid}`, "planet", /opposition/i.test(s) ? 3 : 2, t, s,
        (PLANET_WHY.find(([re]) => re.test(s)) || [null, ""])[1], `/${planet.toLowerCase()}`));
    }
  }
  return out;
}

async function meteors() {
  const days = (await getJson("/api/meteor-archive")).days.slice(2);   // the newest two days are still filling in
  const base = days.slice(1, 31), avg = base.reduce((a, d) => a + d.count, 0) / Math.max(1, base.length);
  return days.slice(0, 7).filter((d) => d.count >= avg * RULES.busyMeteorFactor).map((d) =>
    item(`meteors:${d.date}`, "meteors", 2, Date.parse(`${d.date}T23:59:00Z`), `Busy meteor night: ${d.count.toLocaleString()} tracked`,
      `${Math.round(d.count / avg * 10) / 10}× the 30-night average`, "/fireballs"));
}

const manual = RULES.manual.map((m) => item(m.id, "site", m.sig, Date.parse(m.t), m.title, m.detail, m.href));

const items = [];
for (const [name, fn] of [["fireballs", fireballs], ["skyfalls", skyfalls], ["launches", launches], ["missions", missions], ["meteors", meteors], ["planets", planets]]) {
  try { const got = await fn(); console.log(`${name}: ${got.length}`); items.push(...got); }
  catch (e) { console.error(`${name} skipped: ${e.message}`); }   // one source down must not blank the feed
}
items.push(...manual);
const hide = new Set(RULES.hidden), keep = items.filter((i) => !hide.has(i.id));
console.log(`${keep.length} items (${items.length - keep.length} hidden)`);
if (DRY) { for (const i of keep.sort((a, b) => b.added.localeCompare(a.added))) console.log(`${"•".repeat(i.sig)} ${i.added.slice(0, 16)} ${i.title} — ${i.detail}`); process.exit(0); }

const r = await fetch(`${SITE}/api/feed-seed`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-seed-token": TOKEN },
  body: JSON.stringify({ items: keep, hidden: RULES.hidden }),
});
const text = await r.text();
if (!r.ok) { console.error(`feed seed failed ${r.status}: ${text.slice(0, 200)}`); process.exit(1); }
console.log(`seeded: ${text}`);
