/* Rebuild the sky-events calendar from a machine in-the-sky.org will talk to.
   ------------------------------------------------------------------------
   Why this exists: in-the-sky.org deployed Anubis, an anti-scraper proof-of-work
   interstitial, in early September 2026. It answers a challenge with HTTP 200
   and an HTML body, so the old proxy relabelled the challenge page
   `text/calendar`, both consumers parsed zero events from it, and Cloudflare
   cached that for six hours. This Month showed three empty sections for two
   days before the currency check's failure email surfaced it.

   Anubis challenges browser-like User-Agents. A GitHub runner using a plain or
   descriptive one is waved straight through; Cloudflare's egress is challenged
   whatever it sends (verified by deploying a polite UA and still being blocked).
   So the runner fetches, trims, and POSTs to /api/ical-seed, and the Function
   serves from R2 without leaving Cloudflare.

   Seeds the current year and the next. Both consumers read exactly those two:
   index.html reaches into next year when this one can no longer supply six
   upcoming events, and thismonth.js always asks for both.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/seed-ical.js
     SEED_TOKEN=<...> node tools/seed-ical.js --dry-run

   PowerShell:
     $env:SEED_TOKEN = "..."; node tools/seed-ical.js */

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
const DRY = process.argv.includes("--dry-run");

/* Deliberately not a browser string: that is the one thing Anubis challenges,
   and naming the project gives the site owner someone to contact if this ever
   becomes a nuisance. */
const UA = "AstroLAB/1.0 (+https://astrolaboratory.net; astronomy calendar proxy)";

if (!TOKEN && !DRY) {
  console.error("Set SEED_TOKEN (or ADMIN_TOKEN) in the environment. Use --dry-run to build without posting.");
  process.exit(1);
}

/* Probe the token before fetching anything. in-the-sky.org is a small volunteer
   site, so pulling 360 KB from it only to fail on a bad token would be rude.
   The endpoint checks the token before the body, so the two failures separate
   cleanly: 403 is a bad token, 400 means it was accepted and only the
   (deliberately empty) payload was refused. */
async function checkToken(year) {
  const r = await fetch(`${SITE}/api/ical-seed?year=${year}`, {
    method: "POST",
    headers: { "content-type": "text/calendar", "x-seed-token": TOKEN },
    body: "",
  });
  if (r.status === 403) {
    console.error("token rejected (403) — SEED_TOKEN does not match the Pages secret");
    return false;
  }
  if (r.status === 400) return true;
  console.error(`unexpected ${r.status} from /api/ical-seed: ${(await r.text()).slice(0, 120)}`);
  return false;
}

/* Node's fetch reports every network-layer failure as the bare string "fetch
   failed" and hides the real reason (ECONNRESET, ENOTFOUND, a TLS error) in
   e.cause. Run 34163482164 died that way and logged two words you could do
   nothing with, so unwrap the cause everywhere an error is printed. */
const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* One blip should not lose the run and send a failure email — but in-the-sky.org
   is a small volunteer site, so retry sparingly and only for a network error or
   a 5xx. A bot challenge or a 4xx is a real answer: retrying it is rude and
   would not change the outcome. */
async function fetchYear(year) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchYearOnce(year);
    } catch (e) {
      if (attempt === 3 || !e.transient) throw e;
      console.error(`  ${year}: ${describe(e)} — retrying in ${attempt * 10}s (${attempt}/2)`);
      await sleep(attempt * 10_000);
    }
  }
}

async function fetchYearOnce(year) {
  let r;
  try {
    /* No timeout before this, so a hung connection sat until the job's own
       10-minute limit and reported nothing useful. */
    r = await fetch(`https://in-the-sky.org/newscalyear_ical.php?year=${year}&maxdiff=7`, {
      headers: { "Accept": "text/calendar, text/plain, */*", "User-Agent": UA },
      signal: AbortSignal.timeout(30_000),
    });
  } catch (e) {
    e.transient = true;   // DNS, reset, TLS, timeout — all worth another go
    throw e;
  }
  if (!r.ok) throw Object.assign(new Error(`upstream HTTP ${r.status}`), { transient: r.status >= 500 });
  const text = await r.text();
  /* The challenge page is a 200, so this is the check that matters. Failing
     here is correct: it stops a challenge page being posted over a good
     snapshot, and the non-zero exit turns into the notification email. */
  if (!/^\s*BEGIN:VCALENDAR/i.test(text)) {
    throw new Error("upstream returned a bot challenge, not a calendar");
  }
  return text;
}

(async () => {
  const thisYear = new Date().getUTCFullYear();
  const years = [thisYear, thisYear + 1];

  if (!DRY && !await checkToken(thisYear)) process.exit(1);

  for (const year of years) {
    // Posted raw; /api/ical-seed trims it with the same module the reader uses.
    const body = await fetchYear(year);
    const events = (body.match(/^BEGIN:VEVENT/gmi) || []).length;
    if (!events) { console.error(`  ${year}: no events — refusing to overwrite a good snapshot`); process.exitCode = 1; continue; }

    console.log(`  ${year}: ${events} events, ${(body.length / 1024).toFixed(0)} KB from upstream`);
    if (DRY) { console.log(`  ${year}: dry run, not posted`); continue; }

    const r = await fetch(`${SITE}/api/ical-seed?year=${year}`, {
      method: "POST",
      headers: { "content-type": "text/calendar", "x-seed-token": TOKEN },
      body,
    });
    console.log(`  ${year}: POST ${r.status} ${(await r.text()).slice(0, 160)}`);
    if (!r.ok) process.exitCode = 1;
  }
})().catch((e) => { console.error(describe(e)); process.exit(1); });
