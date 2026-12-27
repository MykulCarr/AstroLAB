/* Site health — tells the owner when something threatens the site, once.
   ---------------------------------------------------------------------
   Runs every 6 hours (.github/workflows/health.yml). It also forwards any new
   visitor feedback (tools/feedback-mail.mjs) — it already runs often and has
   the mail secrets, so a second schedule would be one more thing to break.
   Each check either passes
   or names a problem. A new problem sends one email; it is not repeated while
   it lasts; when it clears, one "all clear" follows.

   That memory lives in the same append-only list as the sky alerts
   (/api/alert-log), as episode keys: "health:open:<id>:<n>" when problem <id>
   starts for the n-th time, "health:clear:<id>:<n>" when it ends. Open = the
   latest episode has an open key and no clear key. If the site is down, that
   list is unreachable too — then problems are emailed anyway (repeats are
   better than silence) and the email says so.

   Usage:  node tools/health.mjs [--dry-run]       (dry run prints, sends nothing)
           HEALTH_SIMULATE=test node tools/health.mjs   (control test, see below)
   Needs:  SMTP_USER/SMTP_PASS/ALERT_TO + SEED_TOKEN to send; GH_TOKEN for the
           workflow check; CF_API_TOKEN (read-only) for the deploy-copy and
           free-tier checks in health-cloudflare.mjs — skipped without it. */
import { connect } from "node:tls";
import { execFileSync } from "node:child_process";
import { EMAIL, sendMail } from "./mail.mjs";
import { deployCopiesGated, freeTierUsage } from "./health-cloudflare.mjs";
import { forwardFeedback } from "./feedback-mail.mjs";
import { passed } from "./milestones.mjs";

const SITE = "https://astrolaboratory.net";
const DRY = process.argv.includes("--dry-run");
const UA = { "User-Agent": "AstroLAB-health/1.0" };
const DAY = 864e5;

const head = (url) => fetch(url, { redirect: "manual", headers: UA, signal: AbortSignal.timeout(20000) });

/* ---- the checks: each returns [] (fine) or [{ id, msg }] ---- */

async function siteUp() {
  const out = [];
  for (const p of ["/", "/missions", "/skywatch"]) {
    try {
      const r = await fetch(SITE + p, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (!r.ok) out.push({ id: `down${p}`, msg: `${SITE}${p} answers ${r.status}` });
    } catch (e) { out.push({ id: `down${p}`, msg: `${SITE}${p} unreachable (${e.message})` }); }
  }
  try {
    const r = await fetch(`${SITE}/api/launches?scope=upcoming`, { headers: UA, signal: AbortSignal.timeout(30000) });
    const n = r.ok ? ((await r.json()).results || []).length : 0;
    if (!n) out.push({ id: "api-launches", msg: `/api/launches returned ${r.ok ? "no launches" : r.status}` });
  } catch (e) { out.push({ id: "api-launches", msg: `/api/launches failed (${e.message})` }); }
  // The home page's comet tile and /comets both live on this one feed (MPC via our Function).
  try {
    const r = await fetch(`${SITE}/api/comets`, { headers: UA, signal: AbortSignal.timeout(30000) });
    const d = r.ok ? await r.json() : {};
    // Served from the R2 copy tools/refresh-comets.mjs writes daily from Mike's PC (via the dashboard); a week old means it stopped.
    const age = (Date.now() - Date.parse(d.fetched)) / DAY;
    if (!d.count) out.push({ id: "api-comets", msg: `/api/comets returned ${r.ok ? "no comets" : r.status}` });
    else if (!(age < 7)) out.push({ id: "api-comets", msg: `/api/comets copy is ${age.toFixed(1)} days old: run node tools/refresh-comets.mjs on OEMMEO (the dashboard's daily check should have)` });
  } catch (e) { out.push({ id: "api-comets", msg: `/api/comets failed (${e.message})` }); }
  return out;
}

// The beta must stay behind Cloudflare Access, from every address it has.
async function betaGated() {
  const out = [];
  for (const u of ["https://beta.astrolaboratory.net/", "https://beta.astrolab-bud.pages.dev/", "https://beta.astrolaboratory.net/data/missions.json"]) {
    try {
      const r = await head(u);
      const to = r.headers.get("location") || "";
      if (!(r.status === 302 && /\.cloudflareaccess\.com\//.test(to))) out.push({ id: `ungated:${new URL(u).host}${new URL(u).pathname}`, msg: `${u} is NOT behind the login (answered ${r.status}${to ? ` → ${to.slice(0, 60)}` : ""})` });
    } catch (e) { out.push({ id: `beta-unreachable:${new URL(u).host}`, msg: `${u} unreachable (${e.message})` }); }
  }
  return out;
}

// Files that must never be served, and the telescope pages that moved off the site (December 27, 2026) and must stay gone.
async function privateHidden() {
  const out = [];
  for (const p of ["/observatory/", "/telescope/", "/api/captures", "/media/probe.jpg", "/YOUR-TURN.md", "/TODO.md", "/docs/NOTES.md", "/README.md", "/MAINTENANCE.md"]) {
    try {
      const r = await head(SITE + p);
      if (r.status !== 404) out.push({ id: `exposed${p}`, msg: `${SITE}${p} answers ${r.status} — it should be 404` });
    } catch { /* unreachable is covered by siteUp */ }
  }
  return out;
}

// A scheduled job that failed twice running is a real problem; once is usually a flaky upstream.
function workflowsFailing() {
  if (!process.env.GH_TOKEN) return [];
  const out = [];
  const flows = JSON.parse(execFileSync("gh", ["workflow", "list", "--json", "name,state"], { encoding: "utf8" })).filter((w) => w.state === "active");
  for (const w of flows) {
    const runs = JSON.parse(execFileSync("gh", ["run", "list", "--workflow", w.name, "--status", "completed", "--limit", "2", "--json", "conclusion"], { encoding: "utf8" }));
    if (runs.length === 2 && runs.every((r) => r.conclusion === "failure")) out.push({ id: `workflow:${w.name}`, msg: `"${w.name}" has failed its last two runs` });
  }
  return out;
}

function certDaysLeft(host) {
  return new Promise((resolve, reject) => {
    const s = connect({ host, port: 443, servername: host, timeout: 15000 }, () => {
      const end = Date.parse(s.getPeerCertificate().valid_to);
      s.end();
      resolve((end - Date.now()) / DAY);
    });
    s.on("error", reject).on("timeout", () => { s.destroy(); reject(new Error("timeout")); });
  });
}

// Cloudflare renews the certificate itself about a month ahead; under 14 days means renewal is stuck.
// The domain does not renew itself unless auto-renew is on at the registrar.
async function expiry() {
  const out = [];
  try {
    const d = await certDaysLeft("astrolaboratory.net");
    if (d < 14) out.push({ id: "cert", msg: `HTTPS certificate expires in ${Math.floor(d)} days` });
  } catch (e) { out.push({ id: "cert-check", msg: `could not read the certificate (${e.message})` }); }
  try {
    const r = await fetch("https://rdap.org/domain/astrolaboratory.net", { headers: UA, signal: AbortSignal.timeout(20000) });
    const exp = (await r.json()).events?.find((e) => e.eventAction === "expiration")?.eventDate;
    const d = exp ? (Date.parse(exp) - Date.now()) / DAY : null;
    if (d != null && d < 45) out.push({ id: "domain", msg: `astrolaboratory.net registration expires ${exp.slice(0, 10)} (${Math.floor(d)} days) — renew it, or check auto-renew` });
  } catch { /* RDAP is a convenience; its outage is not a site problem */ }
  return out;
}

// A scheduled milestone whose date has gone by while the page still calls it ahead
// (tools/milestones.mjs). Clears by itself once the updated entry is pushed (this job reads the repo).
function milestonesPassed() {
  return passed().map((m) => ({ id: `milestone:${m.id}:${m.start / DAY}`,
    msg: `${m.name}: "${m.label}" was due ${m.when} — find out what happened (operator's site) and update data/missions.json` }));
}

/* ---- memory + delivery ---- */

const logHeaders = { "x-seed-token": process.env.SEED_TOKEN || "", "content-type": "application/json", ...UA };
async function readLog() {
  try {
    const r = await fetch(`${SITE}/api/alert-log`, { headers: logHeaders, signal: AbortSignal.timeout(20000) });
    return r.ok ? new Set((await r.json()).sent) : null;
  } catch { return null; }
}
const episode = (log, id) => { let n = 0; while (log.has(`health:open:${id}:${n + 1}`)) n++; return n; };
const isOpen = (log, id) => { const n = episode(log, id); return n > 0 && !log.has(`health:clear:${id}:${n}`); };
const openIds = (log) => [...new Set([...log].filter((k) => k.startsWith("health:open:")).map((k) => k.slice(12).replace(/:\d+$/, "")))].filter((id) => isOpen(log, id));

async function remember(keys) {
  if (DRY || !keys.length) return;
  const r = await fetch(`${SITE}/api/alert-log`, { method: "POST", headers: logHeaders, body: JSON.stringify({ keys }) }).catch(() => null);
  if (!r?.ok) console.error("warning: could not record health state — the next run may repeat this email");
}

function deliver(subject, body) {
  console.log(`${DRY ? "would send" : "sending"}: ${subject}\n${body.replace(/^/gm, "    ")}`);
  if (DRY) return;
  if (!EMAIL) throw new Error("email not configured (SMTP_USER/SMTP_PASS/ALERT_TO) — failing so GitHub's failure email goes out instead");
  sendMail(subject, body);
}

const problems = (await Promise.all([siteUp(), betaGated(), privateHidden(), Promise.resolve().then(workflowsFailing), expiry(), deployCopiesGated(), freeTierUsage(), Promise.resolve().then(milestonesPassed)])).flat();
// Control test: HEALTH_SIMULATE=<id> invents one problem, so the email path can be proven end to end
// (one alert now, one all-clear on the next normal run).
if (process.env.HEALTH_SIMULATE) problems.push({ id: `simulated:${process.env.HEALTH_SIMULATE}`, msg: `simulated problem "${process.env.HEALTH_SIMULATE}" (control test — not real)` });
for (const p of problems) console.log(`  PROBLEM  ${p.msg}`);
if (!problems.length) console.log("  all checks pass");

const log = await readLog();
if (!log) {
  // No memory reachable (often because the site itself is down): say everything, every run.
  if (problems.length) deliver(`⚠️ AstroLAB health: ${problems.length} problem${problems.length > 1 ? "s" : ""}`,
    problems.map((p) => `- ${p.msg}`).join("\n") + "\n\n(The alert log could not be read, so this may repeat every 6 hours until it clears.)");
} else {
  const now = new Set(problems.map((p) => p.id));
  const fresh = problems.filter((p) => !isOpen(log, p.id));
  const cleared = openIds(log).filter((id) => !now.has(id));
  if (fresh.length) {
    deliver(`⚠️ AstroLAB health: ${fresh.map((p) => p.msg).join("; ").slice(0, 110)}`,
      fresh.map((p) => `- ${p.msg}`).join("\n") + `\n\nYou will hear once more when ${fresh.length > 1 ? "each clears" : "it clears"}. Checks: tools/health.mjs (every 6 hours).`);
    await remember(fresh.map((p) => `health:open:${p.id}:${episode(log, p.id) + 1}`));
  }
  if (cleared.length) {
    deliver(`✅ AstroLAB health: all clear (${cleared.length} resolved)`, cleared.map((id) => `- resolved: ${id}`).join("\n"));
    await remember(cleared.map((id) => `health:clear:${id}:${episode(log, id)}`));
  }
}

await forwardFeedback(SITE, logHeaders, DRY);
