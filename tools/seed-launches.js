/* Rebuild the launch cache from a machine that can actually reach LL2.
   ------------------------------------------------------------------
   Why this exists: Launch Library 2 rate-limits per IP, and Cloudflare's shared
   egress address is persistently throttled. The Function tries to refresh its
   own R2 snapshot in the background and, when LL2 says no, serves the stale
   copy rather than an error — which is the right call for one bad afternoon and
   the wrong one for two months. Found in exactly that state: 73 days old, still
   listing June launches as upcoming.

   A home connection has its own IP and is not throttled, so this fetches LL2
   here, slims each launch to the same shape functions/api/launches.js produces,
   and POSTs it to /api/launches-seed.

   The durable fix is a free LL2 API key set as the LL2_TOKEN Pages secret —
   then the limit is per key rather than per IP and the Function refreshes
   itself. This script is the stopgap, and the recovery path if that ever lapses.

   Usage (token never goes in the repo):
     SEED_TOKEN=<admin token> node tools/seed-launches.js
     SEED_TOKEN=<admin token> node tools/seed-launches.js --check-token
     SEED_TOKEN=<admin token> node tools/seed-launches.js --dry-run

   PowerShell:
     $env:SEED_TOKEN = "..."; node tools/seed-launches.js

   LL2's anonymous tier allows roughly 15 requests an hour, and a full rebuild
   needs about eight. Two runs in quick succession will therefore hit 429 — so
   every page fetched is cached to tools/.launch-cache.json and reused for an
   hour. A failed POST can then be retried without spending LL2 quota again. */

const fs = require("fs");

const LL2 = "https://ll.thespacedevs.com/2.3.0";
const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");

const WINDOW_DAYS = 365;   // how far back "recent" reaches — matches the Function
const PAGE = 100;
const MAX_PAGES = 8;

const CHECK_TOKEN = process.argv.includes("--check-token");

/* Node's fetch reports every network-layer failure as the bare "fetch failed"
   and hides the real reason in e.cause; unwrap it or a failed run logs two
   words you can do nothing with. Same helper in tools/seed-ical.js. */
const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);

if (!TOKEN && !DRY) {
  console.error("Set SEED_TOKEN (or ADMIN_TOKEN) in the environment. Use --dry-run to build without posting.");
  process.exit(1);
}

/* Probe the token without spending any LL2 quota. The endpoint checks the
   token before it looks at the body, so an empty result set separates the two
   failures cleanly: 403 means the token is wrong, 400 means it was accepted
   and only the (deliberately empty) payload was refused. */
async function checkToken() {
  const r = await fetch(`${SITE}/api/launches-seed?scope=upcoming`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-seed-token": TOKEN },
    body: JSON.stringify({ results: [] }),
  });
  const body = (await r.text()).trim();
  if (r.status === 403) {
    console.log(`  token REJECTED (403 ${body})`);
    console.log(`  The value in SEED_TOKEN does not match ADMIN_TOKEN or SEED_TOKEN in the Pages project.`);
    console.log(`  Sent ${TOKEN.length} characters starting "${TOKEN.slice(0, 3)}…" — check for quotes or trailing spaces.`);
    return false;
  }
  if (r.status === 400) { console.log(`  token accepted (400 ${body} — expected, the probe sends no launches)`); return true; }
  console.log(`  unexpected ${r.status} ${body}`);
  return false;
}

const CACHE_FILE = "tools/.launch-cache.json";
const CACHE_TTL = 60 * 60 * 1000;
let cache = {};
try {
  const raw = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
  if (Date.now() - raw.t < CACHE_TTL) cache = raw.pages || {};
} catch { /* no cache yet */ }
const saveCache = () => { try { fs.writeFileSync(CACHE_FILE, JSON.stringify({ t: Date.now(), pages: cache })); } catch {} };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Retries on 429 rather than abandoning a half-built snapshot — LL2's window is
   an hour, so the wait is worth it against re-running the whole thing later.
   Also retries 5xx: LL2's gateway sometimes times out (504) on one page out of
   five, and that single page used to fail the whole scheduled run. */
const fetchJson = async (url) => {
  if (cache[url]) return cache[url];
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch(url, { headers: { Accept: "application/json" } });
    if (r.ok) {
      const j = await r.json();
      cache[url] = j; saveCache();
      return j;
    }
    if (r.status === 429 && attempt < 3) {
      const wait = attempt * 60;
      console.log(`\n  LL2 rate-limited — waiting ${wait}s before retry ${attempt + 1}/3 (their window is hourly)`);
      await sleep(wait * 1000);
      continue;
    }
    if (r.status >= 500 && attempt < 3) {
      console.log(`\n  LL2 ${r.status} — waiting 20s before retry ${attempt + 1}/3`);
      await sleep(20000);
      continue;
    }
    throw new Error(`LL2 ${r.status} on ${url.replace(LL2, "")}`);
  }
};

/* Must stay in step with slim() in functions/api/launches.js — the page reads
   these field names directly. The two _prov* fields the Function uses for
   provider-link enrichment are resolved here instead, since we have the full
   payload in hand and no request budget to worry about. */
function slim(l) {
  const lsp = l.launch_service_provider || {};
  const m = l.mission || {};
  const pad = l.pad || {};
  const loc = pad.location || {};
  const prog = (l.program || [])[0];
  const aUrl = (a) => a?.wiki_url || a?.info_url || "";
  const provider = lsp.name || "";
  const embedded = (m.agencies || []).find((a) => a?.id === lsp.id);
  return {
    id: l.id,
    name: l.name || "Launch",
    net: l.net || null,
    status: (l.status?.abbrev || l.status?.name || "").toUpperCase(),
    statusName: l.status?.name || "",
    img: l.image?.image_url || (typeof l.image === "string" ? l.image : "") || "",
    provider,
    providerType: lsp.type?.name || "",
    providerUrl: embedded ? aUrl(embedded) : "",
    country: pad.country?.name || loc.country?.name || "",
    cc: pad.country?.alpha_3_code || loc.country?.alpha_3_code || "",
    site: pad.name || "",
    place: loc.name || "",
    siteUrl: pad.wiki_url || pad.info_url || loc.wiki_url || "",
    mapUrl: pad.map_url || (pad.latitude != null ? `https://www.google.com/maps?q=${pad.latitude},${pad.longitude}` : ""),
    orbit: m.orbit?.abbrev || "",
    missionType: m.type || "",
    purpose: (m.description || "").slice(0, 320),
    customers: (m.agencies || []).filter((a) => a?.name && a.name !== provider).map((a) => ({ name: a.name, url: aUrl(a) })),
    program: prog ? { name: prog.name, url: prog.info_url || prog.wiki_url || "" } : null,
    watch: (m.vid_urls || [])[0]?.url || "",
    press: (m.info_urls || [])[0]?.url || "",
  };
}

async function build(scope) {
  const path = scope === "recent" ? "previous" : "upcoming";
  const cutoff = Date.now() - WINDOW_DAYS * 86400000;
  const out = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const d = await fetchJson(`${LL2}/launches/${path}/?limit=${PAGE}&offset=${page * PAGE}&mode=normal`);
    const rows = d.results || [];
    let stop = false;
    for (const l of rows) {
      // "previous" comes newest-first, so the first launch past the window ends it.
      if (scope === "recent" && l.net && new Date(l.net).getTime() < cutoff) { stop = true; break; }
      out.push(slim(l));
    }
    process.stdout.write(`  ${scope}: ${out.length} launches\r`);
    if (stop || !d.next || !rows.length) break;
  }
  process.stdout.write("\n");
  return out;
}

(async () => {
  if (!DRY) {
    console.log("checking token first, so a rejected POST doesn't waste LL2 quota");
    if (!await checkToken()) process.exit(1);
    if (CHECK_TOKEN) return;
  }

  for (const scope of ["upcoming", "recent"]) {
    const results = await build(scope);
    if (!results.length) { console.error(`  ${scope}: nothing returned — refusing to overwrite a good snapshot with an empty one`); continue; }

    const soonest = results.map((r) => r.net).filter(Boolean).sort()[0];
    console.log(`  ${scope}: ${results.length} launches, earliest ${soonest || "n/a"}`);

    if (DRY) { console.log(`  ${scope}: dry run, not posted`); continue; }

    await postResults(scope, results);
  }
})().catch((e) => { console.error(describe(e)); process.exit(1); });

/* Run 35562807975 built 369 upcoming launches fine, then the POST to our own
   site died with ECONNRESET — a network blip, not a bad token or bad data.
   That was uncaught, so it aborted the script before "recent" ever got a
   turn. Retry a couple of times; a real HTTP failure (4xx/5xx) still just
   flags process.exitCode and moves on, same as before. */
async function postResults(scope, results) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(`${SITE}/api/launches-seed?scope=${scope}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-seed-token": TOKEN },
        body: JSON.stringify({ builtAt: Date.now(), results }),
      });
      const text = await r.text();
      console.log(`  ${scope}: POST ${r.status} ${text.slice(0, 120)}`);
      if (!r.ok) process.exitCode = 1;
      return;
    } catch (e) {
      if (attempt === 3) { console.error(`  ${scope}: POST failed — ${describe(e)}`); process.exitCode = 1; return; }
      console.log(`  ${scope}: POST failed (${describe(e)}) — retrying`);
      await sleep(5000);
    }
  }
}
