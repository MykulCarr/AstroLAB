/* Build and publish "tonight's sky" — a short plain-language observing blurb
   for the top of /thismonth.
   ------------------------------------------------------------------------
   Runs once a day from GitHub Actions. The interesting part is not this
   script's own logic, which is a page's worth of code; it's what it depends
   on and what it does when that dependency isn't there.

   The engine on the NUC is only reachable over Tailscale, not from
   Cloudflare's egress or a bare GitHub runner — that's why the workflow joins
   the tailnet before this runs. And the NUC itself sleeps, so even a
   successful Tailscale connection can meet an engine that's off. Both are
   treated as ordinary, expected outcomes, not failures: the AI paragraph is a
   nice-to-have layered on top of data AstroLAB already has, never a load-
   bearing part of the page. Anything that goes wrong reaching it — DNS,
   connection refused, a timeout, a malformed reply — falls back to a
   template built from the same iCal + moon data the site's own pages already
   compute client-side, and that fallback is what gets published if the
   engine call fails in any way. The digest never fails the job; it only ever
   picks which of the two texts to publish.

   Usage (token never goes in the repo):
     SEED_TOKEN=<seed or admin token> node tools/build-digest.js
     SEED_TOKEN=<...> node tools/build-digest.js --dry-run

   PowerShell:
     $env:SEED_TOKEN = "..."; node tools/build-digest.js */

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const TOKEN = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN || "";
// No default: the engine sits on a private tailnet, so its address comes from
// the environment (a GitHub secret in CI) and stays out of this public repo.
const ENGINE = (process.env.AI_ENGINE_URL || "").replace(/\/+$/, "");
const DRY = process.argv.includes("--dry-run");

if (!TOKEN && !DRY) {
  console.error("Set SEED_TOKEN (or ADMIN_TOKEN) in the environment. Use --dry-run to build without posting.");
  process.exit(1);
}

// Same unwrap as tools/seed-ical.js: Node's fetch collapses every network
// failure to the bare string "fetch failed" and hides the real reason
// (ECONNREFUSED, a timeout, DNS) in e.cause.
const describe = (e) => (e.cause ? `${e.message} (${e.cause.message || e.cause.code || e.cause})` : e.message);

/* ---------- moon phase ----------
   Duplicated from assets/thismonth.js (and, in a slightly older form,
   index.html) rather than shared through a module: both of those already
   carry their own copy, a Function-side tool importing functions/lib/*.js
   prints a Node warning for no benefit (see docs/NOTES.md, 2026-09-04), and
   this is ten lines of pure arithmetic with nothing left to disagree about. */
function moonFrac(date) {
  const known = new Date(2000, 0, 6), month = 29.530588861;
  const days = (date - known) / 86400000;
  const p = (days % month) / month;
  return p < 0 ? p + 1 : p;
}
function moonDetails(f) {
  const illum = 0.5 * (1 - Math.cos(2 * Math.PI * f)), waxing = f < 0.5, trend = waxing ? "Waxing" : "Waning";
  let name = "Crescent";
  if (f < 0.03 || f > 0.97) name = "New";
  else if (f >= 0.22 && f <= 0.28) name = "Quarter";
  else if (f >= 0.47 && f <= 0.53) name = "Full";
  else if (f >= 0.72 && f <= 0.78) name = "Quarter";
  else if (f > 0.28 && f < 0.47) name = "Gibbous";
  else if (f > 0.53 && f < 0.72) name = "Gibbous";
  const label = (name === "New" || name === "Full") ? name + " Moon" : `${trend} ${name}`;
  return { illum, label };
}

/* ---------- iCal feed (read only) ----------
   Same parse as assets/thismonth.js's parseIcal, trimmed to just what the
   digest needs (title + date). Reads through the deployed site's own
   /api/ical rather than in-the-sky.org directly, so this script never has to
   care whether that upstream is up — /api/ical already resolved that. */
function parseIcalTitles(text) {
  const out = [];
  if (typeof text !== "string") return out;
  text.replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1).forEach((block) => {
    const body = block.split("END:VEVENT")[0] || "";
    let summary = "", dt = "";
    body.split(/\r?\n/).forEach((line) => {
      const i = line.indexOf(":"); if (i <= 0) return;
      const key = line.slice(0, i).toUpperCase().split(";")[0], val = line.slice(i + 1).trim();
      if (key === "SUMMARY") summary = val; else if (key === "DTSTART") dt = val;
    });
    const m = String(dt).match(/(\d{4})(\d{2})(\d{2})/);
    if (!summary || !m) return;
    out.push({ title: summary.replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").trim(), date: new Date(+m[1], +m[2] - 1, +m[3]) });
  });
  return out;
}

async function getUpcomingEvents(today) {
  const horizon = new Date(today); horizon.setDate(horizon.getDate() + 5);
  const years = [...new Set([today.getFullYear(), horizon.getFullYear()])];
  const all = [];
  for (const y of years) {
    try {
      const r = await fetch(`${SITE}/api/ical?year=${y}`, { signal: AbortSignal.timeout(20_000) });
      if (r.ok) all.push(...parseIcalTitles(await r.text()));
    } catch (e) {
      console.error(`  /api/ical?year=${y}: ${describe(e)} — continuing without it`);
    }
  }
  const noteworthy = /meteor shower|eclipse|equinox|solstice|supermoon|conjunction|occultation|at opposition|greatest elongation|is well placed/i;
  return all
    .filter((e) => noteworthy.test(e.title) && e.date >= today && e.date <= horizon)
    .sort((a, b) => a.date - b.date)
    .slice(0, 6);
}

/* ---------- fallback text (no AI involved) ----------
   Published whenever the engine call above didn't produce something usable.
   Built purely from data the site already has and already trusts — nothing
   here can be "down" in a way that needs a fallback of its own. */
function fallbackText(moon, events) {
  const parts = [`Tonight: ${moon.label}, ${Math.round(moon.illum * 100)}% illuminated.`];
  if (events.length) {
    parts.push(`Coming up: ${events.map((e) => e.title).slice(0, 2).join("; ")}.`);
  }
  return parts.join(" ");
}

/* ---------- the AI engine call ----------
   Best-effort by design (see file header). wait_s blocks for the answer
   rather than polling — simpler for a once-a-day job with no other work to
   do while it waits. The outer AbortSignal.timeout is the real backstop: if
   the engine hangs past it, this is a normal "unreachable" outcome, not an
   error to raise. */
async function askEngine(moon, events) {
  const context = [
    `Moon tonight: ${moon.label}, ${Math.round(moon.illum * 100)}% illuminated.`,
    events.length
      ? `Upcoming sky events from AstroLAB's own calendar: ${events.map((e) => `${e.title} (${e.date.toDateString()})`).join("; ")}.`
      : "No notable calendar events in the next few days.",
  ].join("\n");

  const r = await fetch(`${ENGINE}/api/jobs`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      app: "astrolab",   // required — omitting it is a 400, not a job that fails
      task: "research",
      wait_s: 90,
      input: {
        question: "Write a friendly, two-sentence 'tonight's sky' blurb for a general-audience astronomy dashboard. Mention anything genuinely time-sensitive from the wider web only if it's real and relevant; otherwise just describe tonight from the data given. Plain prose, no markdown, no more than 60 words.",
        context,
      },
    }),
    signal: AbortSignal.timeout(100_000),
  });
  if (!r.ok) throw new Error(`engine HTTP ${r.status}`);
  const data = await r.json();

  // Confirmed live 2026-09-20: { status, result: { answer, ... }, error }.
  // Still checked defensively rather than assumed, since a shape change on
  // the engine side should fall back here, not crash this job.
  if (data?.status !== "done" || data?.error) throw new Error(`engine job did not finish cleanly (status: ${data?.status}, error: ${data?.error})`);
  const text = data?.result?.answer;
  if (typeof text !== "string" || !text.trim()) throw new Error("engine replied but result.answer was missing or empty");
  return text.trim().slice(0, 800);
}

(async () => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const moon = moonDetails(moonFrac(today));
  const events = await getUpcomingEvents(today);

  // One retry: the engine's own web search sometimes comes back empty
  // ("web search failed: No results found", 2026-12-22) and succeeds on the
  // next try. Two attempts still fit well inside the workflow's 10 minutes.
  const askWithRetry = async () => {
    if (!ENGINE) throw new Error("AI_ENGINE_URL is not set");
    try { return await askEngine(moon, events); } catch (e) {
      console.error(`first engine attempt failed — ${describe(e)}; retrying in 20s`);
      await new Promise((ok) => setTimeout(ok, 20_000));
      return askEngine(moon, events);
    }
  };

  let text, source;
  try {
    text = await askWithRetry();
    source = "ai";
    console.log(`engine answered: ${text}`);
  } catch (e) {
    console.error(`ai-engine unreachable or unusable — ${describe(e)}`);
    text = fallbackText(moon, events);
    source = "fallback";
    console.log(`using fallback: ${text}`);
  }

  if (DRY) { console.log(`dry run, not posted (source: ${source})`); return; }

  const r = await fetch(`${SITE}/api/digest-seed`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-seed-token": TOKEN },
    body: JSON.stringify({ text, source }),
  });
  console.log(`POST ${r.status} ${(await r.text()).slice(0, 200)}`);
  if (!r.ok) process.exitCode = 1;
})().catch((e) => { console.error(describe(e)); process.exit(1); });
