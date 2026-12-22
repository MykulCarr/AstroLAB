/* Push the Minor Planet Center's comet list into R2, from a machine the MPC answers.
   ------------------------------------------------------------------------------
   Since Dec 2026 the MPC never answers a fetch made from the astrolaboratory.net
   zone, so /api/comets 502'd and the home page's comet tile and /comets went blank.
   A GitHub runner gets straight through, so it fetches CometEls.txt and posts it to
   /api/comets-seed, which parses and stores it; /api/comets serves that copy.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/seed-comets.mjs
     node tools/seed-comets.mjs --dry-run      (fetch only, post nothing) */

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");
const SOURCE = "https://www.minorplanetcenter.net/iau/MPCORB/CometEls.txt";

if (!TOKEN && !DRY) {
  console.error("Set SEED_TOKEN (or ADMIN_TOKEN). Use --dry-run to fetch without posting.");
  process.exit(1);
}

// Node hides the real network error (ECONNRESET, a timeout…) in e.cause.
const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);

async function fetchElements() {
  for (const wait of [0, 30]) {   // one retry: a blip shouldn't cost a run
    if (wait) await new Promise((ok) => setTimeout(ok, wait * 1000));
    try {
      const r = await fetch(SOURCE, { headers: { "User-Agent": "AstroLAB/1.0 (+https://astrolaboratory.net)" }, signal: AbortSignal.timeout(60_000) });
      if (r.ok) return await r.text();
      console.error(`MPC answered ${r.status}`);
    } catch (e) { console.error(`MPC fetch failed — ${describe(e)}`); }
  }
  return null;
}

const text = await fetchElements();
/* An unreachable MPC is a skip, not a failure: the copy in R2 still serves, comet
   orbits barely change in a day, and tools/health.mjs emails if that copy gets old. */
if (!text) { console.error("keeping the copy already in R2"); process.exit(0); }

const lines = text.split("\n").filter((l) => l.trim()).length;
console.log(`CometEls.txt: ${lines} comets, ${(text.length / 1024).toFixed(0)} KB`);
if (DRY) process.exit(0);

const r = await fetch(`${SITE}/api/comets-seed`, {
  method: "POST",
  headers: { "content-type": "text/plain", "x-seed-token": TOKEN },
  body: text,
});
console.log(`POST ${r.status} ${(await r.text()).slice(0, 160)}`);
if (!r.ok) process.exit(1);
