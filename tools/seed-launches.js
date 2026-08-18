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
     SEED_TOKEN=<admin token> node tools/seed-launches.js --dry-run
     SITE=https://astrolaboratory.net SEED_TOKEN=... node tools/seed-launches.js */

const LL2 = "https://ll.thespacedevs.com/2.3.0";
const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");

const WINDOW_DAYS = 365;   // how far back "recent" reaches — matches the Function
const PAGE = 100;
const MAX_PAGES = 8;

if (!TOKEN && !DRY) {
  console.error("Set SEED_TOKEN (or ADMIN_TOKEN) in the environment. Use --dry-run to build without posting.");
  process.exit(1);
}

const fetchJson = async (url) => {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`LL2 ${r.status} on ${url.replace(LL2, "")}`);
  return r.json();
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
  for (const scope of ["upcoming", "recent"]) {
    const results = await build(scope);
    if (!results.length) { console.error(`  ${scope}: nothing returned — refusing to overwrite a good snapshot with an empty one`); continue; }

    const soonest = results.map((r) => r.net).filter(Boolean).sort()[0];
    console.log(`  ${scope}: ${results.length} launches, earliest ${soonest || "n/a"}`);

    if (DRY) { console.log(`  ${scope}: dry run, not posted`); continue; }

    const r = await fetch(`${SITE}/api/launches-seed?scope=${scope}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-seed-token": TOKEN },
      body: JSON.stringify({ builtAt: Date.now(), results }),
    });
    const text = await r.text();
    console.log(`  ${scope}: POST ${r.status} ${text.slice(0, 120)}`);
    if (!r.ok) process.exitCode = 1;
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
