/* Which hand-curated content has gone quiet or gone stale?
   --------------------------------------------------------
   Live feeds are checked by check-currency.js. This covers what no feed can: the
   lists a person writes (Currents, Missions, Impacts). Two checks, both cheap:

     1. AGE   — a curated file with no commit for 30 days is due a look.
     2. DRIFT — a sentence that talks about the future ("scheduled to launch in
                late August 2026") whose date has already passed. That is exactly
                how Roman sat on Currents as "awaiting launch" a month after it flew.

   Exit code is non-zero if anything is flagged, so the weekly workflow emails.
   Needs full git history (actions/checkout with fetch-depth: 0).

   Usage:  node tools/check-curated.js [--days 30] */

const fs = require("fs");
const { execSync } = require("child_process");

const di = process.argv.indexOf("--days");
const MAX_DAYS = di > -1 ? parseInt(process.argv[di + 1], 10) || 30 : 30;
const FILES = process.env.CURATED_FILES ? process.env.CURATED_FILES.split(",") : ["assets/currents.js", "assets/impacts.js", "data/missions.json", "data/uap.json", "data/supernovae.json", "data/blackholes.json", "data/frbs.json", "data/grbs.json", "data/magnetars.json", "data/currents-detail.json", "data/deepsky.json", "data/sources.json"];   // env override is for control-testing
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const FUTURE = /(awaiting launch|scheduled (to|for)|set to launch|expected (to|in|by)|will (launch|fly|begin|start|arrive)|planned (for|to)|targeting|slated)/i;
const DATE = new RegExp(String.raw`(?:(early|mid|late)[ -])?(${MONTHS.join("|")})(?: \d{1,2})?,? (20\d\d)`, "i");

const now = Date.now();
const problems = [];

for (const f of FILES) {
  let last;
  try { last = parseInt(execSync(`git log -1 --format=%ct -- ${f}`, { encoding: "utf8" }).trim(), 10) * 1000; } catch { last = NaN; }
  const age = Number.isFinite(last) ? Math.floor((now - last) / 864e5) : null;
  console.log(`  ${age != null && age > MAX_DAYS ? "DUE  " : "ok   "} ${f.padEnd(24)} last edited ${age == null ? "unknown" : age + " d ago"}`);
  if (age != null && age > MAX_DAYS) problems.push(`${f} has not been edited in ${age} days (limit ${MAX_DAYS})`);

  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    // Split into sentences so a past date in one sentence can't condemn another.
    for (const s of line.split(/(?<=[.!?])\s+/)) {
      if (!FUTURE.test(s)) continue;
      // Judge the sentence by its latest date: "arrived in June, launching in August" is only stale after August.
      const ds = [...s.matchAll(new RegExp(DATE.source, "gi"))].map((m) => ({ txt: m[0], end: new Date(Date.UTC(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, 0)).getTime() }));
      if (!ds.length) continue;
      // A bare year can clear a sentence but never flag one ("set to launch in 2022" is
      // history): "launched in August 2026 … expected in early 2027" still looks ahead.
      for (const m of s.matchAll(/\b(20\d\d)\b/g)) ds.push({ txt: m[1], end: Date.UTC(+m[1], 11, 31) });
      const last = ds.reduce((a, b) => (b.end > a.end ? b : a));
      if (last.end < now) problems.push(`${f}:${i + 1} still looks ahead to ${last.txt} — "${s.trim().slice(0, 110)}…"`);
    }
  });
}

/* Open questions: things we searched for and could not confirm. Each "open" one is
   listed every run (and in the weekly digest email) until it is resolved or set
   to "paused", but it does NOT fail the run — red should mean "a file went
   stale". The exception is an item open for STALE_Q days: that fails once, to
   force a decision between resolving it and pausing it. See data/open-questions.json. */
const STALE_Q = 60;
const QFILE = process.env.OPEN_QUESTIONS || "data/open-questions.json";
if (fs.existsSync(QFILE)) {
  const qs = JSON.parse(fs.readFileSync(QFILE, "utf8")).questions || [];
  const days = (d) => Math.floor((now - Date.parse(d)) / 864e5);
  const paused = qs.filter((q) => q.status === "paused");
  console.log(`\n  open questions: ${qs.filter((q) => q.status !== "paused").length} open, ${paused.length} paused`);
  for (const q of qs) {
    if (q.status === "paused") { console.log(`    (paused) ${q.about} — ${q.note || ""}`); continue; }
    const age = days(q.since);
    console.log(`    (open ${age} d) ${q.about} — ${q.question}`);
    if (age >= STALE_Q) problems.push(`"${q.about}" has been unconfirmed for ${age} days — resolve it, or set it to "paused" if no official word is coming`);
  }
}

if (problems.length) {
  console.log(`\n${problems.length} thing(s) need a human:`);
  problems.forEach((p) => console.log(`  - ${p}`));
  process.exit(1);
}
console.log("\nNothing stale.");
