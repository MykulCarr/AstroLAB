// Cloudflare Pages Function — launch schedule cache (The Space Devs / Launch Library 2).
//
// Why this exists: LL2's free tier rate-limits hard (~15 req/hr per IP). This Function
// fetches LL2 *server-side* and keeps trimmed snapshots in R2, so the browser only ever
// calls /api/launches and never touches the provider. Snapshots refresh only when LL2's
// data actually changed (detected with a cheap `last_updated` probe), at most once per
// CHECK_INTERVAL. Provider homepage/Wikipedia links are resolved here too, so the client
// makes zero upstream calls.
//
// GET /api/launches?scope=upcoming   → full upcoming list
// GET /api/launches?scope=recent     → rolling window of recent past launches
import { corsHeaders } from "../lib/cors.js";

const LL2 = "https://ll.thespacedevs.com/2.3.0";
const WINDOW_DAYS = 365;                 // how far back "recent" reaches
const CHECK_INTERVAL = 15 * 60 * 1000;   // don't probe LL2 more than ~4×/hr per scope
/* When the data itself becomes questionable — a different thing entirely from
   when we next look for updates. `stale` used to be set from CHECK_INTERVAL, so
   the page said "cached" from sixteen minutes after every rebuild onward. A
   warning that is always on is not a warning: it read identically when the
   snapshot was fresh and when it was 73 days old and listing June launches as
   upcoming. Two missed six-hourly reseeds is a real signal. */
const STALE_AFTER = 12 * 60 * 60 * 1000;
const PAGE = 100;                        // LL2 max page size
const MAX_PAGES = 8;                     // hard cap on pages per rebuild (safety)
const MAX_AGENCY_FETCH = 5;              // provider links to resolve per build (rest fill in later)

const KEY = { upcoming: "cache/launches-upcoming.json", recent: "cache/launches-recent.json", agencies: "cache/launch-agencies.json" };

const J = (v) => JSON.stringify(v);
// Optional LL2 API key (Pages secret LL2_TOKEN). With a key the rate limit is per-key, not
// per-IP, which sidesteps the shared Cloudflare-egress throttling. Set per request below.
let LL2_AUTH = null;
const fetchJson = async (url) => {
  const headers = { Accept: "application/json" };
  if (LL2_AUTH) headers.Authorization = LL2_AUTH;
  const r = await fetch(url, { headers, cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
};
const readR2 = async (env, key) => {
  if (!env.MEDIA) return null;
  const o = await env.MEDIA.get(key);
  if (!o) return null;
  try { return JSON.parse(await o.text()); } catch { return null; }
};
const writeR2 = async (env, key, val) => { if (env.MEDIA) try { await env.MEDIA.put(key, J(val)); } catch {} };

// Strip each launch to just what the cards + filters need — keeps snapshots tiny.
function slim(l) {
  const lsp = l.launch_service_provider || {};
  const m = l.mission || {};
  const pad = l.pad || {};
  const loc = pad.location || {};
  const prog = (l.program || [])[0];
  const aUrl = (a) => a?.wiki_url || a?.info_url || "";
  const provider = lsp.name || "";
  return {
    id: l.id,
    name: l.name || "Launch",
    net: l.net || null,
    status: (l.status?.abbrev || l.status?.name || "").toUpperCase(),
    statusName: l.status?.name || "",
    img: l.image?.image_url || (typeof l.image === "string" ? l.image : "") || "",
    provider,
    providerType: lsp.type?.name || "",
    providerUrl: "",   // filled by enrichProviders
    country: pad.country?.name || loc.country?.name || "",
    cc: pad.country?.alpha_3_code || loc.country?.alpha_3_code || "",
    site: pad.name || "",
    place: loc.name || "",
    siteUrl: pad.wiki_url || pad.info_url || loc.wiki_url || "",
    mapUrl: pad.map_url || (pad.latitude != null ? `https://www.google.com/maps?q=${pad.latitude},${pad.longitude}` : ""),
    orbit: m.orbit?.abbrev || "",
    missionType: m.type || "",
    purpose: (m.description || "").slice(0, 320),
    customers: (m.agencies || []).filter(a => a?.name && a.name !== provider).map(a => ({ name: a.name, url: aUrl(a) })),
    program: prog ? { name: prog.name, url: prog.info_url || prog.wiki_url || "" } : null,
    watch: (m.vid_urls || [])[0]?.url || "",
    press: (m.info_urls || [])[0]?.url || "",
    // kept transient for enrichment, removed before returning
    _provId: lsp.id || null,
    _provEmbedUrl: (m.agencies || []).find(a => a?.id === lsp.id) ? aUrl((m.agencies || []).find(a => a?.id === lsp.id)) : ""
  };
}

async function probeSignature(scope) {
  if (scope === "recent") {
    const d = await fetchJson(`${LL2}/launches/previous/?limit=1&mode=list`);
    const t = (d.results || [])[0];
    return `${d.count}:${t?.id || ""}:${t?.last_updated || ""}`;
  }
  const d = await fetchJson(`${LL2}/launches/upcoming/?limit=1&ordering=-last_updated&mode=list`);
  const t = (d.results || [])[0];
  return `${d.count}:${t?.last_updated || ""}`;
}

async function build(scope) {
  const path = scope === "recent" ? "previous" : "upcoming";
  const cutoff = Date.now() - WINDOW_DAYS * 86400000;
  const out = [];
  let count = 0, top = null, maxLU = "";
  for (let page = 0; page < MAX_PAGES; page++) {
    const d = await fetchJson(`${LL2}/launches/${path}/?limit=${PAGE}&offset=${page * PAGE}&mode=normal`);
    const rows = d.results || [];
    if (page === 0) { count = d.count; top = rows[0] || null; }
    let stop = false;
    for (const l of rows) {
      if (scope === "recent" && l.net && new Date(l.net).getTime() < cutoff) { stop = true; break; } // ordered newest→oldest
      if (l.last_updated && l.last_updated > maxLU) maxLU = l.last_updated;
      out.push(slim(l));
    }
    if (stop || !d.next || !rows.length) break;
  }
  // Signature derived from the data we already fetched — identical to probeSignature(), so the
  // cold seed needs no separate probe call (one fewer upstream request, one fewer failure point).
  const signature = scope === "recent"
    ? `${count}:${top?.id || ""}:${top?.last_updated || ""}`
    : `${count}:${maxLU}`;
  return { results: out, signature };
}

// Resolve provider homepage/Wikipedia links (LL2 serialises providers without URLs).
// Uses links already embedded in the payload, then a persistent R2 agency map, then
// fetches the few still missing — so steady-state rebuilds add ~0 extra calls.
async function enrichProviders(rows, env) {
  let map = (await readR2(env, KEY.agencies)) || {};
  const missing = new Set();
  for (const r of rows) {
    if (r._provEmbedUrl) { r.providerUrl = r._provEmbedUrl; }
    else if (r._provId != null && r._provId in map) { r.providerUrl = map[r._provId] || ""; }
    else if (r._provId != null) missing.add(r._provId);
  }
  let changed = false, budget = MAX_AGENCY_FETCH;
  for (const id of missing) {
    if (budget-- <= 0) break;   // stay inside the request budget; the rest resolve on later rebuilds
    try {
      const a = await fetchJson(`${LL2}/agencies/${id}/?mode=normal`);
      const u = a.wiki_url || a.info_url || "";
      map[id] = u; changed = true;
      for (const r of rows) if (r._provId === id) r.providerUrl = u;
    } catch { /* try again on a future rebuild */ }
  }
  if (changed) await writeR2(env, KEY.agencies, map);
  for (const r of rows) { delete r._provId; delete r._provEmbedUrl; }
}

function respond(snap, stale = false, cors = {}) {
  return new Response(J({ scope: snap.scope, count: snap.results.length, builtAt: snap.builtAt, stale, results: snap.results }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300",
      ...cors
    }
  });
}

const RETRY_SOON = 2 * 60 * 1000; // after a throttled refresh, re-check in ~2 min

// Probe for changes and update the snapshot in R2. Runs in the background (waitUntil) once
// a snapshot already exists, so the user is never blocked and never sees an upstream error.
async function refresh(env, scope, key, snap) {
  const now = Date.now();
  const backoff = async () => { snap.checkedAt = now - CHECK_INTERVAL + RETRY_SOON; await writeR2(env, key, snap); };
  let sig;
  try { sig = await probeSignature(scope); } catch { return backoff(); }   // throttled — try again soon
  if (snap.signature === sig) { snap.checkedAt = now; return writeR2(env, key, snap); }  // unchanged
  try {
    const { results, signature } = await build(scope);
    await enrichProviders(results, env);
    await writeR2(env, key, { scope, signature, builtAt: now, checkedAt: now, results });
  } catch { return backoff(); }
}

async function seed(env, scope, key) {
  const { results, signature } = await build(scope);   // single pass; no separate probe call
  await enrichProviders(results, env);
  const snap = { scope, signature, builtAt: Date.now(), checkedAt: Date.now(), results };
  await writeR2(env, key, snap);
  return snap;
}

export async function onRequestGet({ request, env, waitUntil }) {
  LL2_AUTH = env.LL2_TOKEN ? `Token ${env.LL2_TOKEN}` : null;
  const cors = corsHeaders(request, env);
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") === "recent" ? "recent" : "upcoming";
  const key = KEY[scope];
  const now = Date.now();

  const snap = await readR2(env, key);
  if (snap) {
    // Stale? Refresh in the background but serve the cached copy immediately.
    if (now - (snap.checkedAt || 0) >= CHECK_INTERVAL && typeof waitUntil === "function") {
      waitUntil(refresh(env, scope, key, snap).catch(() => {}));
    }
    return respond(snap, now - (snap.builtAt || 0) >= STALE_AFTER, cors);
  }

  // No snapshot yet — must build synchronously this once (the only call that can fail).
  try {
    return respond(await seed(env, scope, key), false, cors);
  } catch (e) {
    return new Response(J({ error: String(e.message || e), results: [] }), {
      status: 502, headers: { "content-type": "application/json; charset=utf-8", ...cors }
    });
  }
}
