/* Is anything the site presents as "current" actually out of date?
   ---------------------------------------------------------------
   A dashboard fails quietly. Nothing errors, nothing looks broken — the page
   simply shows old numbers with a confident timestamp. That is worse than an
   outage, because a visitor has no way to tell.

   Found on the first run: the launch cache was 73 days old and still listing
   June launches as upcoming, and both fixed-date entries in the events dataset
   had already happened.

   Checks live feeds for the age of their newest record, and static datasets for
   entries that have simply expired. Exit code is non-zero if anything is over
   its threshold, so this can gate a deploy.

   Usage:  node tools/check-currency.js [--site https://astrolaboratory.net] */

const fs = require("fs");

const arg = (f, d) => { const i = process.argv.indexOf(f); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const SITE = arg("--site", "https://astrolaboratory.net").replace(/\/+$/, "");
const UA = { "User-Agent": "AstroLAB-currency-check/1.0" };

const HOUR = 3600e3, DAY = 24 * HOUR;
const fmtAge = (ms) => (ms < 2 * DAY ? `${(ms / HOUR).toFixed(1)} h` : `${(ms / DAY).toFixed(1)} d`);

const findings = [];
const check = (name, ok, detail) => {
  findings.push({ name, ok, detail });
  console.log(`  ${ok ? "ok  " : "STALE"}  ${name.padEnd(26)} ${detail}`);
};

/* 429 means we asked too often, not that the data is old. Reporting our own
   rate-limiting as staleness would be the check crying wolf — the same trap as
   the link sweep treating bot walls as dead links. */
class Throttled extends Error {}

/* A gateway timing out is not a staleness signal either, but unlike a 429 it
   might be the front edge of a real outage — so retry rather than forgive. A
   blip passes quietly; a source still down after three tries fails the run,
   which is the email this check exists to send. Found the hard way: one 504
   from the news API failed a run whose data was entirely current, and the API
   was answering again minutes later.

   The timeout matters as much as the retries. That same 504 took 50 s to
   arrive, and an unread body holds its socket open, so the run idled for four
   minutes after printing its last line — within sight of the workflow's
   10-minute cap. Bound every attempt, and drain every body we don't read. */
const ATTEMPTS = 3, BACKOFF = 3000, TIMEOUT = 15000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const fetchRetry = async (name, url) => {
  for (let attempt = 1; ; attempt++) {
    let fail;
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(TIMEOUT) });
      if (r.status === 429) throw new Throttled("rate-limited by the provider — not a staleness signal");
      if (r.status < 500) return r;            // 2xx/3xx/4xx are answers, not outages
      await r.body?.cancel();                  // nothing here reads an error body
      fail = new Error(`HTTP ${r.status}`);
    } catch (e) {
      if (e instanceof Throttled) throw e;
      fail = e.name === "TimeoutError" ? new Error(`no response in ${TIMEOUT / 1000}s`) : e;
    }
    if (attempt === ATTEMPTS) throw new Error(`${fail.message} after ${ATTEMPTS} attempts`);
    console.log(`  ...   ${name.padEnd(26)} ${fail.message} — retrying in ${BACKOFF / 1000}s`);
    await sleep(BACKOFF);
  }
};

const getJSON = async (name, url) => {
  const r = await fetchRetry(name, url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};

(async () => {
  console.log(`Currency check — ${SITE}\n`);
  console.log("live feeds");

  // Launch cache: the snapshot's own age, and whether its "next" launch is past.
  try {
    const j = await getJSON("/api/launches", `${SITE}/api/launches?scope=upcoming`);
    const age = Date.now() - (j.builtAt || 0);
    const soonest = (j.results || []).map((r) => r.net).filter(Boolean).sort()[0];
    /* A launch that fired an hour ago legitimately stays in LL2's upcoming feed
       until the status is confirmed, so "next is in the past" only means a
       stale cache once it is well past — a day's grace, not zero. The first
       version had no tolerance and flagged a freshly seeded snapshot. */
    const behind = soonest ? Date.now() - new Date(soonest).getTime() : 0;
    const pastSoonest = behind > DAY;
    check("/api/launches", age < 2 * DAY && !pastSoonest,
      `built ${fmtAge(age)} ago · ${j.count} upcoming · next ${soonest || "n/a"}${pastSoonest ? `  <-- ${fmtAge(behind)} IN THE PAST` : ""}`);
  } catch (e) { check("/api/launches", false, `unreachable: ${e.message}`); }

  /* Fireballs are sporadic and CNEOS publishes in batches, so no age is "too
     old" on its own — a 30-day rule failed a run (2026-11-03) whose copy matched
     NASA's exactly; NASA simply had nothing newer than 4 Oct. The real question
     is whether we're behind the source, so ask the source. (Our copy is
     edge-cached 1 h, so an event NASA posted in the last hour can trip this
     once; the next run clears it.) */
  try {
    const newest = (j) => j.data?.[0]?.[(j.fields || []).indexOf("date")] || "";
    const ours = newest(await getJSON("/api/fireball", `${SITE}/api/fireball?limit=3`));
    const nasa = newest(await getJSON("/api/fireball", "https://ssd-api.jpl.nasa.gov/fireball.api?limit=1"));
    const age = Date.now() - new Date(ours).getTime();
    check("/api/fireball", ours >= nasa,
      `newest event ${fmtAge(age)} ago${ours < nasa ? `  <-- NASA has ${nasa}` : " · matches NASA"}`);
  } catch (e) { check("/api/fireball", false, `unreachable: ${e.message}`); }

  /* Two ways the sky calendar goes wrong, and the obvious one is the slower to
     show. Running out of events is months away; the runner quietly losing its
     route to in-the-sky.org is today — and tools/seed-ical.js now skips a run it
     cannot complete rather than emailing about every blip, which is only safe
     because this notices when the skips stop being blips. `last-modified` is the
     R2 seed time (functions/api/ical.js sets it from the object's upload); it is
     absent when the Function fell through to a live upstream fetch, which is by
     definition not a stale snapshot. */
  try {
    const r = await fetchRetry("/api/ical", `${SITE}/api/ical?year=${new Date().getUTCFullYear()}`);
    const t = await r.text();
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const future = [...t.matchAll(/DTSTART:(\d{8})/g)].map((m) => m[1]).filter((d) => d >= stamp);
    const lm = r.headers.get("last-modified");
    const seeded = lm ? Date.now() - new Date(lm).getTime() : null;
    // The seed runs every six hours, so three days is a dozen missed runs in a
    // row — comfortably past a bad afternoon, well short of the year running out.
    const fresh = seeded === null || seeded < 3 * DAY;
    check("/api/ical", future.length > 0 && fresh,
      `${future.length} events still upcoming this year · ${seeded === null ? "served live from upstream" : `seeded ${fmtAge(seeded)} ago`}`);
  } catch (e) { check("/api/ical", false, `unreachable: ${e.message}`); }

  try {
    const j = await getJSON("spaceflight news", "https://api.spaceflightnewsapi.net/v4/articles/?limit=1&ordering=-published_at");
    const age = Date.now() - new Date(j.results[0].published_at).getTime();
    check("spaceflight news", age < 3 * DAY, `newest headline ${fmtAge(age)} ago`);
  } catch (e) { check("spaceflight news", e instanceof Throttled, e.message); }

  /* Spacecraft distances only rebuild when someone asks for them, so this is also what keeps them
     moving: the first request starts the rebuild (6 h rule in functions/api/probes.js), which takes
     about half a minute, and the later ones see it land. */
  try {
    let age;
    for (let i = 0; i < 5; i++) {
      if (i) await new Promise((res) => setTimeout(res, 15000));
      age = Date.now() - (await getJSON("/api/probes", `${SITE}/api/probes?t=${Date.now()}`)).builtAt;
      if (age < 6 * HOUR) break;
    }
    check("/api/probes", age < DAY, `spacecraft distances ${fmtAge(age)} old`);
  } catch (e) { check("/api/probes", e instanceof Throttled, e.message); }

  /* Externally hosted images embedded in a page, checked by Last-Modified. The
     Sodankyla all-sky frame was four months old while the page called it "live"
     -- a whole class of staleness the feed checks above cannot see, because the
     browser loads those images directly and they never pass through this site. */
  const IMAGES = [
    ["NOAA aurora oval N", "https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg", 6 * HOUR],
    ["NOAA aurora oval S", "https://services.swpc.noaa.gov/images/aurora-forecast-southern-hemisphere.jpg", 6 * HOUR],
    // Arctic cameras stop for the midnight sun, so months of silence is normal
    // in summer. Flagged only past a year, which would mean genuinely gone.
    ["Sodankyla all-sky", "https://www.sgo.fi/Data/RealTime/Kuvat/skyi_SOD_latest.jpg", 365 * DAY],
  ];
  for (const [name, url, limit] of IMAGES) {
    try {
      const r = await fetchRetry(name, url);
      const lm = r.headers.get("last-modified");
      await r.body?.cancel();   // only the header is wanted; don't hold the socket for a JPEG
      const age = lm ? Date.now() - new Date(lm).getTime() : null;
      check(name, r.ok && (age === null || age < limit),
        `HTTP ${r.status}${age === null ? " - no Last-Modified" : ` - frame ${fmtAge(age)} old`}`);
    } catch (e) { check(name, false, `unreachable: ${e.message}`); }
  }

  console.log("\nstatic datasets");

  // Fixed-date events expire; recurring month/day ones roll over and never do.
  try {
    const d = JSON.parse(fs.readFileSync("data/astronomy-events.json", "utf8"));
    const today = new Date().toISOString().slice(0, 10);
    const future = (d.events || []).filter((e) => e.date >= today);
    check("astronomy-events.json", future.length > 0,
      `${future.length} of ${(d.events || []).length} fixed events still upcoming · lastUpdated ${d.lastUpdated || "?"}`);
  } catch (e) { check("astronomy-events.json", false, e.message); }

  // A mission flagged live should read as ongoing; Layer 0 enforces the inverse.
  try {
    const missions = JSON.parse(fs.readFileSync("data/missions.json", "utf8"));
    const active = missions.filter((m) => m.status?.cls === "active-mission");
    const odd = active.filter((m) => !/present|ongoing|en route/i.test(String(m.when)));
    check("missions.json", odd.length === 0,
      `${active.length} active${odd.length ? ` · not ongoing: ${odd.map((m) => m.id).join(", ")}` : ""}`);
  } catch (e) { check("missions.json", false, e.message); }

  /* Currents can only be checked by a human against the world — a telescope
     that started observing last month still says "commissioning" until someone
     looks. Report the counts so the claim is at least visible. */
  try {
    const src = fs.readFileSync("assets/currents.js", "utf8");
    const rows = [...src.matchAll(/name:\s*"([^"]+)"[^}]*?status:\s*"(\w+)"/g)];
    const pending = rows.filter(([, , st]) => st !== "active").map(([, n]) => n);
    check("currents.js", true, `${rows.length} programs · ${pending.length} not yet active — verify against reality periodically`);
  } catch (e) { check("currents.js", false, e.message); }

  const stale = findings.filter((f) => !f.ok);
  console.log(stale.length ? `\n${stale.length} stale:\n${stale.map((f) => `  - ${f.name}: ${f.detail}`).join("\n")}` : "\neverything current");
  process.exitCode = stale.length ? 1 : 0;
})();
