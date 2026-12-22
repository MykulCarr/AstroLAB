/* Link-liveness sweep across every dataset that ships an outbound URL.
   ------------------------------------------------------------------
   Broken links are the failure a visitor actually hits, and the one kind of
   error that appears on its own after publication. This is free, mechanical,
   and needs no model — so it can run again before every deploy.

   Checks: dead links (4xx/DNS; 5xx and timeouts are only inconclusive) and permanent redirects (a 301 to a
   new canonical URL is worth adopting before the old one stops resolving).

   Usage:
     node tools/check-links.js [--json] [--only missions] [--slow 12000]

   Exit code is 0 unless something is dead, so CI could gate on it later. */

const fs = require("fs");
const path = require("path");

const arg = (f, d) => { const i = process.argv.indexOf(f); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const ONLY = arg("--only", null);
const TIMEOUT = Number(arg("--slow", 12000));
const CONCURRENCY = 8;

const root = process.cwd();

/* Where links live. JSON files are walked structurally so each URL carries a
   useful label; JS/HTML are scanned by regex, which is enough to locate them.
   A first version listed only the four datasets and sources.html, and missed
   every link written inline in page JS — including a NOAA deep link in
   spaceweather.js. "Global sweep" has to mean global, so every data file, page
   script, and page is scanned.

   Keys are full paths, not basenames: `assets/spaceweather.js` and
   `spaceweather.html` both hold links, and a bare "spaceweather" label sent me
   looking in the wrong file. */
const SOURCES = [
  ...fs.readdirSync(path.join(root, "data")).filter((f) => f.endsWith(".json"))
    .map((f) => ({ key: `data/${f}`, file: `data/${f}`, kind: "json" })),
  ...fs.readdirSync(path.join(root, "assets")).filter((f) => f.endsWith(".js"))
    .map((f) => ({ key: `assets/${f}`, file: `assets/${f}`, kind: "text" })),
  ...fs.readdirSync(root).filter((f) => f.endsWith(".html"))
    .map((f) => ({ key: f, file: f, kind: "text" })),
];

/** Walk a parsed JSON tree, yielding {url, label} for every https string. */
function fromJson(node, trail, out) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => fromJson(v, trail, out));
    return;
  }
  if (node && typeof node === "object") {
    // Prefer a human-meaningful name for the trail when the object has one.
    const name = node.id || node.name || node.title || null;
    const next = name ? [...trail, String(name)] : trail;
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === "string" && /^https:\/\//i.test(v)) {
        out.push({ url: v, label: [...next, node.label || k].filter(Boolean).join(" › ") });
      } else fromJson(v, next, out);
    }
  }
}

/* Parentheses have to be allowed through: Wikipedia titles like
   `Ensisheim_(meteorite)` are extremely common in this data. An earlier version
   excluded ')' outright and reported five perfectly good links as 404s — the
   checker was broken, not the site. So capture parens, then drop only the
   trailing ones that close surrounding markup rather than the URL itself. */
function trimUrl(raw) {
  let url = raw.replace(/[.,;:]+$/, "");
  const count = (s, c) => (s.match(c) || []).length;
  while (url.endsWith(")") && count(url, /\(/g) < count(url, /\)/g)) url = url.slice(0, -1);
  return url;
}

function fromText(text) {
  const out = [];
  text.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(/https:\/\/[^\s"'`<>\]]+/g)) {
      const url = trimUrl(m[0]);
      // A template literal isn't a URL until it's interpolated at runtime —
      // `.../Messier_${o.n}` will always 404 as written and means nothing.
      if (url.includes("${")) continue;
      out.push({ url, label: `line ${i + 1}` });
    }
  });
  return out;
}

// ---- collect ----------------------------------------------------------------
const OWN = /^https:\/\/(www\.)?astrolaboratory\.net(\/|$)/;
// Hosts that answer datacenter IPs (GitHub's runners) with a 404 while the page
// loads fine in a browser. EurekAlert did this to a live release in Dec 2026.
const FAKE_404 = new Set(["www.eurekalert.org"]);
const found = [];
for (const src of SOURCES) {
  if (ONLY && src.key !== ONLY) continue;
  const abs = path.join(root, src.file);
  if (!fs.existsSync(abs)) { console.error(`  (skipped, not found: ${src.file})`); continue; }
  const raw = fs.readFileSync(abs, "utf8");
  const hits = src.kind === "json" ? (() => { const o = []; fromJson(JSON.parse(raw), [], o); return o; })() : fromText(raw);
  // Our own address is not an outbound link: a page committed but not yet
  // deployed (its canonical URL) would fail the sweep for a reason that isn't
  // a broken link.
  for (const h of hits) if (!OWN.test(h.url)) found.push({ ...h, source: src.key, file: src.file });
}

// One request per distinct URL, but remember everywhere it appears.
const byUrl = new Map();
for (const f of found) {
  if (!byUrl.has(f.url)) byUrl.set(f.url, []);
  byUrl.get(f.url).push(f);
}
const urls = [...byUrl.keys()];

// ---- check ------------------------------------------------------------------
async function head(url, method) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: ctrl.signal,
      // Some hosts reject requests with no UA, or serve a bot wall to unknowns.
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AstroLAB-linkcheck/1.0)" },
    });
    return { status: res.status, finalUrl: res.url };
  } finally {
    clearTimeout(timer);
  }
}

/* A redirect that lands on a generic index is worse than a 404: it returns 200,
   so every link checker calls it healthy, while the visitor who clicked
   "NSSDCA — Luna 3" arrives at a directory of all NASA missions and has no idea
   what they were meant to see. Detect it by asking whether anything distinctive
   about the original URL survives into the target. */
const BORING = new Set(["www", "http", "https", "html", "index", "overview", "mission", "missions", "in-depth", "depth", "display", "action", "nasa", "gov", "org", "com", "edu", "int", "page", "about", "home", "public"]);

function distinctive(url) {
  // Split hyphens too: "chandra-x-ray-observatory" has to yield "chandra", or a
  // rename to /mission/chandra/ looks like content loss when nothing was lost.
  return String(url).toLowerCase().split(/[^a-z0-9]+/)
    .filter((t) => t.length > 3 && !BORING.has(t));
}

function isLossy(from, to) {
  // A query string IS the content selector: nssdc.../display.action?id=1959-008A
  // is a request for one specific spacecraft. Landing on the NSSDCA homepage
  // keeps the word "nssdc" and loses everything the visitor asked for, so token
  // overlap alone would wave it through.
  try {
    const q = new URL(from).search;
    if (q && !new URL(to).search) return true;
  } catch { /* fall through to token comparison */ }

  const a = distinctive(from);
  if (!a.length) return false;
  const b = distinctive(to);
  // Match either direction, so "hubblesite" and "hubble" recognise each other.
  return !a.some((x) => b.some((y) => x.includes(y) || y.includes(x)));
}

async function check(url) {
  try {
    let r = await head(url, "HEAD");
    // Plenty of sites don't implement HEAD properly; a GET settles it.
    if ([403, 405, 404, 501, 500].includes(r.status)) {
      try { r = await head(url, "GET"); } catch { /* keep the HEAD result */ }
    }
    const redirected = r.finalUrl && r.finalUrl.replace(/\/$/, "") !== url.replace(/\/$/, "");
    // A 403 after a GET is nearly always a bot wall, not a missing page — these
    // load fine in a browser. Reporting them as dead sends you chasing links
    // that were never broken, so they get their own bucket.
    // 400 on an API base is the endpoint saying "you called me without
    // parameters", not a broken link — these are fetched by code, never clicked.
    // A 5xx is the server having a bad moment, not the page being gone.
    const blocked = r.status === 403 || r.status === 429 || r.status === 400 || r.status >= 500
      || (r.status === 404 && FAKE_404.has(new URL(url).hostname));
    const lossy = Boolean(redirected) && isLossy(url, r.finalUrl);
    return { url, status: r.status, finalUrl: r.finalUrl, redirected, lossy, blocked, ok: r.status >= 200 && r.status < 400 };
  } catch (err) {
    const why = err.name === "AbortError" ? `timeout after ${TIMEOUT}ms` : String(err.cause?.code || err.message);
    // Timeouts and refused connections are usually the site turning away
    // datacenter IPs (GitHub's runners) — they load fine from home. Only a
    // name that no longer resolves is proof the site is gone.
    const gone = ["ENOTFOUND", "EAI_AGAIN"].includes(err.cause?.code);
    return { url, status: 0, error: why, ok: false, blocked: !gone };
  }
}

(async () => {
  console.log(`Link sweep — ${urls.length} distinct URLs across ${found.length} references\n`);

  const results = [];
  let done = 0;
  const queue = [...urls];
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) {
      const url = queue.shift();
      const r = await check(url);
      results.push(r);
      if (++done % 25 === 0) process.stdout.write(`  checked ${done}/${urls.length}\n`);
    }
  }));

  const dead = results.filter((r) => !r.ok && !r.blocked);
  const blocked = results.filter((r) => r.blocked);
  const lossy = results.filter((r) => r.ok && r.lossy);
  const moved = results.filter((r) => r.ok && r.redirected && !r.lossy);

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ total: urls.length, dead, blocked, lossy, moved, refs: Object.fromEntries(byUrl) }, null, 2));
    return;
  }

  const where = (url) => byUrl.get(url).map((f) => `${f.source}: ${f.label}`);

  console.log(`\n  ${results.filter((r) => r.ok).length} live · ${dead.length} dead · ${lossy.length} lossy · ${blocked.length} blocked · ${moved.length} redirected\n`);

  if (lossy.length) {
    console.log(`── LOSSY REDIRECT (200, but the content is gone) ${"─".repeat(15)}`);
    for (const r of lossy.sort((a, b) => a.url.localeCompare(b.url))) {
      console.log(`  ${r.status || "ERR"}  ${r.url}${r.error ? `  (${r.error})` : ""}`);
      console.log(`        -> ${r.finalUrl}   (nothing specific survives)`);
      for (const w of where(r.url)) console.log(`        ↳ ${w}`);
    }
    console.log("");
  }

  if (dead.length) {
    console.log(`── DEAD ${"─".repeat(56)}`);
    for (const r of dead.sort((a, b) => a.url.localeCompare(b.url))) {
      console.log(`  ${r.status || "ERR"}  ${r.url}`);
      console.log(`        ${r.error || "HTTP error"}`);
      for (const w of where(r.url)) console.log(`        ↳ ${w}`);
    }
    console.log("");
  }

  if (blocked.length) {
    console.log(`── INCONCLUSIVE (bot wall, timeout or 5xx — verify by hand) ${"─".repeat(5)}`);
    for (const r of blocked.sort((a, b) => a.url.localeCompare(b.url))) {
      console.log(`  ${r.status || "ERR"}  ${r.url}${r.error ? `  (${r.error})` : ""}`);
      for (const w of where(r.url)) console.log(`        ↳ ${w}`);
    }
    console.log("");
  }

  if (moved.length) {
    console.log(`── REDIRECTED (consider adopting the target) ${"─".repeat(19)}`);
    for (const r of moved.sort((a, b) => a.url.localeCompare(b.url))) {
      console.log(`  ${r.status || "ERR"}  ${r.url}${r.error ? `  (${r.error})` : ""}`);
      console.log(`        -> ${r.finalUrl}`);
      for (const w of where(r.url)) console.log(`        ↳ ${w}`);
    }
    console.log("");
  }

  if (!dead.length && !moved.length) console.log("  Every link resolves, and none redirect.");
  process.exitCode = dead.length ? 1 : 0;
})();
