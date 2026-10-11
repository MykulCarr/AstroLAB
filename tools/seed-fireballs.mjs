/* Rebuild the fireball archive from JPL's full CNEOS history.
   Pulls every event since 1988, adds the nearest-city columns (same code the live
   proxy uses), and POSTs it to /api/fireball-seed, which merges it into R2 without
   ever dropping a row already archived.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/seed-fireballs.mjs
     node tools/seed-fireballs.mjs --dry-run      # build and count, post nothing */
import { enrichWithNearestPlace } from "../functions/lib/fireball-enrich.js";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");
const UA = "AstroLAB/1.0 (+https://astrolaboratory.net; fireball archive)";

if (!TOKEN && !DRY) { console.error("Set SEED_TOKEN (or ADMIN_TOKEN). Use --dry-run to build without posting."); process.exit(1); }

const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One retry-with-backoff for a network blip or 5xx; a 4xx is a real answer.
async function getJson(url) {
  for (const wait of [0, 20, 60]) {
    if (wait) await sleep(wait * 1000);
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (r.ok) return await r.json();
      if (r.status < 500) throw new Error(`upstream ${r.status}`);
    } catch (e) { console.error(`fetch failed: ${describe(e)}`); }
  }
  throw new Error("JPL unreachable after 3 tries");
}

const data = await getJson("https://ssd-api.jpl.nasa.gov/fireball.api?date-min=1988-01-01");
if (!data.data?.length) throw new Error("JPL returned no fireball rows — refusing to seed");
enrichWithNearestPlace(data);
console.log(`built ${data.data.length} events, newest ${data.data[0][data.fields.indexOf("date")]}`);
if (DRY) process.exit(0);

const r = await fetch(`${SITE}/api/fireball-seed`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-seed-token": TOKEN },
  body: JSON.stringify({ fields: data.fields, data: data.data }),
});
const text = await r.text();
if (!r.ok) { console.error(`seed failed ${r.status}: ${text.slice(0, 200)}`); process.exit(1); }
console.log(`seeded: ${text}`);
