/* Summarise the Global Meteor Network's daily trajectory files into the site's
   meteor archive. GMN (globalmeteornetwork.org, CC BY 4.0) publishes every
   meteor its camera network triangulates — about 4,000 a night. We keep one small
   summary per day (count, shower breakdown, the most massive meteors) rather than
   millions of rows, and POST it to /api/meteor-seed, which merges by date.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/seed-meteors.mjs            # last 3 days
     SEED_TOKEN=<...> node tools/seed-meteors.mjs --days 60                  # one-off backfill
     node tools/seed-meteors.mjs --dry-run                                   # parse, post nothing */

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");
const di = process.argv.indexOf("--days");
const DAYS = di > -1 ? Math.min(400, parseInt(process.argv[di + 1], 10) || 3) : 3;
const BASE = "https://globalmeteornetwork.org/data/traj_summary_data/daily/";
const UA = "AstroLAB/1.0 (+https://astrolaboratory.net; meteor summary)";
const TOP = 12;   // notable meteors kept per day

if (!TOKEN && !DRY) { console.error("Set SEED_TOKEN (or ADMIN_TOKEN). Use --dry-run to parse without posting."); process.exit(1); }

const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getText(url) {
  for (const wait of [0, 20, 60]) {
    if (wait) await sleep(wait * 1000);
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.ok) return await r.text();
      if (r.status < 500) throw new Error(`${r.status} for ${url}`);
    } catch (e) { console.error(`fetch failed: ${describe(e)}`); }
  }
  throw new Error(`GMN unreachable: ${url}`);
}

// One day's file -> { date, count, showers, top }. Columns are found by header
// name, not position, so an added column doesn't silently shift the data.
function summarise(text, date) {
  const lines = text.split(/\r\n|\r|\n/);   // the files mix line endings
  const head = lines.find((l) => l.startsWith("#") && l.includes("Unique trajectory"));
  if (!head) throw new Error(`no header in ${date}`);
  const names = head.replace(/^#/, "").split(";").map((s) => s.trim());
  const col = (n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`column "${n}" missing`); return i; };
  const C = { time: 2, shower: col("IAU"), lat: col("LatBeg"), lon: col("LonBeg"), ht: col("HtBeg"), v: col("Vinit"), mass: col("Mass kg") };
  // "IAU" appears twice (number, then code) — the code is the second.
  C.shower = names.indexOf("IAU", names.indexOf("IAU") + 1);

  const rows = [], showers = {};
  for (const l of lines) {
    if (!l.trim() || l.startsWith("#")) continue;
    const f = l.split(";").map((s) => s.trim());
    const code = (f[C.shower] && f[C.shower] !== "...") ? f[C.shower] : "spo";
    showers[code] = (showers[code] || 0) + 1;
    const mass = parseFloat(f[C.mass]);
    rows.push({ f, mass: Number.isFinite(mass) ? mass : 0 });
  }
  if (!rows.length) throw new Error(`no meteors in ${date}`);
  const top = rows.sort((a, b) => b.mass - a.mass).slice(0, TOP).map(({ f, mass }) => [
    f[C.time].slice(11, 19), +parseFloat(f[C.lat]).toFixed(2), +parseFloat(f[C.lon]).toFixed(2),
    +parseFloat(f[C.ht]).toFixed(1), +parseFloat(f[C.v]).toFixed(1), +mass.toPrecision(3), (f[C.shower] && f[C.shower] !== "...") ? f[C.shower] : "spo",
  ]);
  const count = Object.values(showers).reduce((a, b) => a + b, 0);
  const best = Object.entries(showers).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { date, count, showers: Object.fromEntries(best), top };
}

const listing = await getText(BASE);
const files = [...listing.matchAll(/href="(traj_summary_(\d{8})_solrange[^"]*\.txt)"/g)].map((m) => [m[2], m[1]]);
// Newest day first; skip today's partial file by taking only complete days.
const wanted = files.sort((a, b) => b[0].localeCompare(a[0])).slice(0, DAYS);
if (!wanted.length) throw new Error("GMN listing had no daily files");

const days = [];
for (const [ymd, file] of wanted) {
  const date = `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6)}`;
  const d = summarise(await getText(BASE + file), date);
  console.log(`${date}: ${d.count} meteors, top shower ${Object.keys(d.showers)[0]}, biggest ${d.top[0][5]} kg`);
  days.push(d);
}
if (DRY) process.exit(0);

const r = await fetch(`${SITE}/api/meteor-seed`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-seed-token": TOKEN },
  body: JSON.stringify({ days }),
});
const out = await r.text();
if (!r.ok) { console.error(`seed failed ${r.status}: ${out.slice(0, 200)}`); process.exit(1); }
console.log(`seeded: ${out}`);
