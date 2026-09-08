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
   would not change the outcome.

   The waits are minutes, not seconds. The site is a single box in the UK with no
   CDN in front of it, and what we actually see when it fails is a connect
   timeout — nothing answering at all — which is a reboot or a network hiccup on
   their end, not a slow reply. Three and a half minutes of patience rides that
   out; the original thirty seconds did not, and four requests is still polite
   for a machine that is not even answering them. */
const BACKOFF = [30, 60, 120];         // seconds between tries; its length sets the count

async function fetchYear(year) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetchYearOnce(year);
    } catch (e) {
      const wait = BACKOFF[attempt];
      if (!wait || !e.transient) throw e;
      console.error(`  ${year}: ${describe(e)} — retrying in ${wait}s (${attempt + 1}/${BACKOFF.length})`);
      await sleep(wait * 1000);
    }
  }
}

async function fetchYearOnce(year) {
  let r;
  try {
    /* No timeout before this, so a hung connection sat until the job's own
       limit and reported nothing useful. Note this bounds the whole request and
       not the connect: undici gives up on an unanswered SYN after its own 10 s,
       which is where "Connect Timeout Error … timeout: 10000ms" in the log comes
       from, not from here. Ten seconds to open a socket is already generous — a
       box that has not answered by then is down, not slow — so there is nothing
       to raise. */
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

  /* Once the site has stopped answering, it has stopped answering for both
     years — so don't spend another three minutes proving it, and don't knock on
     a door nobody is behind. */
  let unreachable = null;

  for (const year of years) {
    if (unreachable) { console.error(`  ${year}: skipped — upstream still unreachable`); continue; }

    // Posted raw; /api/ical-seed trims it with the same module the reader uses.
    let body;
    try {
      body = await fetchYear(year);
    } catch (e) {
      /* A refresh we could not make is not a calendar gone wrong. The snapshot
         in R2 covers this whole year and the next, so missing one run changes
         nothing a visitor can see — failing here would email about someone
         else's server being briefly unreachable, and would skip the currency
         check that is the actual watchdog. So an unreachable upstream is a skip,
         and check-currency.js decides whether the calendar has really gone
         stale: it fails once the served snapshot stops being refreshed, which is
         the difference between a blip and the runner route being closed. A
         challenge page or a 4xx still fails here, because that means the
         workaround this script exists to be has stopped working. */
      if (!e.transient) throw e;
      unreachable = e;
      console.error(`  ${year}: upstream unreachable — ${describe(e)}`);
      console.error("  keeping the snapshot already in R2; the currency check below is what fails if it has gone stale");
      continue;
    }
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
