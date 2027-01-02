/* Owner alerts and the weekly digest — sent as email, or as GitHub issues until
   email is configured.
   ------------------------------------------------------------------------
   EMAIL (preferred): set SMTP_USER (the sending Gmail address), SMTP_PASS (a
   Google *app password*, not the account password) and ALERT_TO (where to
   deliver; any address, e.g. Proton). The message goes out through
   smtp.gmail.com using `curl`, so there is no dependency to install. Override
   the server with SMTP_URL (default smtps://smtp.gmail.com:465).
   FALLBACK: with no SMTP_USER set, each alert is opened as a GitHub issue
   assigned to the owner, which GitHub emails. Nothing goes silent while email
   is being set up.

   Repeats are prevented by remembering what was already sent: email keeps its
   list in R2 via /api/alert-log (needs SEED_TOKEN); issue mode uses the
   existing issue titles.

   Usage:
     node tools/alerts.mjs instant [--dry-run] [--min-kt 1] [--lookback-days 7]
     node tools/alerts.mjs weekly  [--dry-run]
     node tools/alerts.mjs test                  # sends one test email, nothing else

   Thresholds and keywords are the "Email alert rules" setting on /admin
   (defaults in functions/lib/settings.js, read through tools/settings-client.mjs). */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { EMAIL, ALERT_TO, sendMail } from "./mail.mjs";
import { newsHits } from "./news-vs-pages.mjs";
import { eventMedia } from "./event-media.mjs";
import { upcoming, passed } from "./milestones.mjs";
import { setting } from "./settings-client.mjs";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const PUBLIC = "https://astrolaboratory.net";
const mode = process.argv[2];
const DRY = process.argv.includes("--dry-run");
const arg = (f) => { const i = process.argv.indexOf(f); return i > -1 ? parseFloat(process.argv[i + 1]) : null; };
const CFG = { owner: "MykulCarr", ...await setting("alerts") };   // owner: who GitHub-issue fallbacks are assigned to
const minKt = arg("--min-kt") ?? CFG.fireballMinKt;
const lookback = arg("--lookback-days") ?? CFG.fireballLookbackDays;

const { SEED_TOKEN } = process.env;

const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" });
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const getJson = async (path) => {
  const r = await fetch(SITE + path, { headers: { "User-Agent": "AstroLAB-alerts/1.0" } });
  if (!r.ok) throw new Error(`${path} -> ${r.status}`);
  return r.json();
};
const day = (t) => new Date(t).toISOString().slice(0, 10);

// The memory that stops a repeat run re-sending an alert.
let seen = new Set();
const logHeaders = { "x-seed-token": SEED_TOKEN || "", "content-type": "application/json", "User-Agent": "AstroLAB-alerts/1.0" };
if (!DRY && mode !== "test") {
  if (EMAIL) {
    const r = await fetch(`${SITE}/api/alert-log`, { headers: logHeaders });
    if (!r.ok) throw new Error(`alert-log read failed (${r.status}) — is SEED_TOKEN set?`);
    seen = new Set((await r.json()).sent);
  } else {
    gh("label", "create", "alert", "--color", "f59e0b", "--description", "AstroLAB alert or digest", "--force");
    seen = new Set(JSON.parse(gh("issue", "list", "--label", "alert", "--state", "all", "--limit", "500", "--json", "title")).map((i) => i.title));
  }
}

async function send(title, body) {
  if (seen.has(title)) { console.log(`skip (already sent): ${title}`); return 0; }
  console.log(`${DRY ? "would send" : "sending"} (${EMAIL ? "email" : "issue"}): ${title}`);
  if (DRY) { console.log(body.replace(/^/gm, "    ")); seen.add(title); return 1; }
  if (EMAIL) {
    sendMail(title, body);
    // Only remember it once it has really gone: a failed send is retried next run.
    const r = await fetch(`${SITE}/api/alert-log`, { method: "POST", headers: logHeaders, body: JSON.stringify({ keys: [title] }) });
    if (!r.ok) console.error(`warning: sent, but could not record it (${r.status}) — it may repeat next run`);
  } else {
    const url = gh("issue", "create", "--title", title, "--body", `@${CFG.owner}\n\n${body}`, "--label", "alert", "--assignee", CFG.owner).trim();
    // The creation email is the delivery; closing keeps the Issues tab at zero. Dedup reads --state all, so closed is fine.
    gh("issue", "close", url);
  }
  seen.add(title);
  return 1;
}

/* ---- archive readers ---- */
async function fireballs() {
  const a = await getJson("/api/fireball-archive");
  const F = Object.fromEntries(a.fields.map((f, i) => [f, i]));
  const n = (v) => (v == null ? null : parseFloat(v));
  return a.data.map((r) => {
    const lat = n(r[F.lat]), lon = n(r[F.lon]);
    return {
      date: r[F.date], t: Date.parse(r[F.date].replace(" ", "T") + "Z"), kt: n(r[F["impact-e"]]),
      lat: lat == null ? null : lat * (r[F["lat-dir"]] === "S" ? -1 : 1),
      lon: lon == null ? null : lon * (r[F["lon-dir"]] === "W" ? -1 : 1),
      alt: n(r[F.alt]), vel: n(r[F.vel]),
      near: r[F["near-place"]] ? `${Math.round(r[F["near-dist-km"]] * 0.621371).toLocaleString()} mi ${r[F["near-bearing"]]} of ${r[F["near-place"]]}, ${r[F["near-country"]]}` : null,
    };
  });
}
// NASA Meteoroid Environment Office write-ups of eyewitness fireballs (tools/seed-skyfalls.mjs).
const skyfalls = async () => (await getJson("/api/skyfall-archive")).events.map((e) => ({ ...e, ms: Date.parse(e.t) }));
const sfTitle = (e) => `🌠 Fireball seen over ${e.place || "North America"} — ${e.t.slice(0, 10)}`;
const kt = (v) => (v == null ? "unknown energy" : `${v >= 1 ? v.toFixed(v < 10 ? 1 : 0) : v.toFixed(2)} kt`);
const where = (e) => (e.lat == null ? "location not reported" : `${e.lat.toFixed(1)}, ${e.lon.toFixed(1)}${e.near ? ` — ${e.near}` : ""}`);
const wanted = (name) => CFG.launchKeywords.some((k) => name.toLowerCase().includes(k.toLowerCase()));

/* ---- instant ---- */
async function instant() {
  let sent = 0;
  const cutoff = Date.now() - lookback * 864e5;
  for (const e of await fireballs()) {
    if (e.t < cutoff || (e.kt ?? 0) < minKt) continue;
    sent += await send(`☄️ Fireball ${kt(e.kt)} — ${e.date} UTC`,
      `A fireball of **${kt(e.kt)}** was logged by NASA/JPL CNEOS.\n\n- When: ${e.date} UTC\n- Where: ${where(e)}\n` +
      `- Altitude: ${e.alt != null ? (e.alt * 0.621371).toFixed(1) + " miles" : "—"}, speed: ${e.vel != null ? Math.round(e.vel * 2236.936).toLocaleString("en-US") + " mph" : "—"}\n` +
      (e.lat != null ? `- Map: https://www.google.com/maps?q=${e.lat},${e.lon}\n` : "") +
      `\nSee it on the archive map: ${PUBLIC}/fireballs\n\n_JPL publishes with a delay of hours to days, so this is not live._`);
  }
  // NASA posts these days after the event, hence the longer look-back; the title dedupes.
  const sfCut = Date.now() - CFG.skyfallLookbackDays * 864e5;
  for (const e of (await skyfalls()).filter((e) => e.ms >= sfCut)) {
    sent += await send(sfTitle(e), `NASA's Meteoroid Environment Office has written up a fireball that people saw.\n\n` +
      `- When: ${e.t.slice(0, 16).replace("T", " ")} UTC\n- Where: ${e.place || "—"}${e.origin ? `\n- Origin: ${e.origin}` : ""}\n\n${e.summary}\n\n` +
      `NASA's report: ${e.url}\nOn our page: ${PUBLIC}/fireballs`);
  }
  const soon = Date.now() + CFG.launchHoursAhead * 36e5;
  const up = (await getJson("/api/launches?scope=upcoming")).results || [];
  for (const l of up) {
    const t = Date.parse(l.net);
    if (!(t > Date.now() && t <= soon) || !wanted(l.name)) continue;
    sent += await send(`🚀 Launch within ${CFG.launchHoursAhead}h: ${l.name} — ${l.net.slice(0, 16).replace("T", " ")} UTC`,
      `**${l.name}** is scheduled within ${CFG.launchHoursAhead} hours.\n\n- Status: ${l.statusName}\n- When: ${l.net}\n- Provider: ${l.provider || "—"}\n- Pad: ${l.place || l.site || "—"}\n` +
      `\nAll launches: ${PUBLIC}/launches\n\n_Launch times slip; this alert is re-sent if the time changes._`);
  }
  if (CFG.weeklyNews && new Date().getUTCDay() === 6) sent += await weeklyNews();   // Saturdays (UTC)
  console.log(`${sent} alert(s) ${DRY ? "would be " : ""}sent`);
}

/* The past seven days' headlines (Saturday to Friday, UTC) that touch a page, one
   email on Saturday. This job runs every 6 h; the dated title means only the first
   successful Saturday run sends it. A page whose `checked` date is older than its
   newest headline is marked, so the ones to update stand out. If the feeds fail,
   nothing is remembered and the next run retries. */
async function weeklyNews() {
  const to = day(Date.now() - 864e5), from = day(Date.now() - 7 * 864e5);
  let hits;
  try { hits = await newsHits(8); } catch (e) { console.log(`news feed unavailable: ${e.message}`); return 0; }
  const rows = hits.map((h) => ({ ...h, articles: h.articles.filter((a) => a.date >= from && a.date <= to) })).filter((h) => h.articles.length)
    .map((h) => ({ ...h, behind: !h.checked || h.checked < h.articles.map((a) => a.date).sort().at(-1) }))
    .sort((a, b) => b.behind - a.behind || b.articles.length - a.articles.length);
  if (!rows.length) return 0;
  const body = `Headlines from ${from} to ${to} that touch something on AstroLAB. ⚠ marks a page last checked before its news.\n\n` +
    rows.map((h) => `- ${h.behind ? "⚠ " : ""}**${h.label}** (${h.page}${h.checked ? `, checked ${h.checked}` : ""})\n` +
      h.articles.slice(0, 4).map((a) => `  - ${a.date} ${a.site}: ${a.title} — ${a.url}`).join("\n")).join("\n") +
    `\n\nTo update the ⚠ pages, start a Claude session in AstroLAB and say "do a curation pass on this week's news".\nTurn this email off on ${PUBLIC}/admin (Email alert rules).`;
  return send(`📰 AstroLAB news — week to ${to}`, body);
}

/* ---- weekly ---- */
function missionChanges() {
  try {
    const old = git("rev-list", "-1", "--before=7 days ago", "HEAD").trim();
    if (!old) return ["(no history from a week ago to compare)"];
    const before = JSON.parse(git("show", `${old}:data/missions.json`)), now = JSON.parse(readFileSync("data/missions.json", "utf8"));
    const was = new Map(before.map((m) => [m.id, m])), out = [];
    for (const m of now) {
      const o = was.get(m.id);
      if (!o) out.push(`**${m.name}** added (${m.status.label})`);
      else if (o.status.label !== m.status.label) out.push(`**${m.name}**: ${o.status.label} → ${m.status.label}`);
      else if (o.when !== m.when) out.push(`**${m.name}**: dates now ${m.when}`);
    }
    return out;
  } catch (e) { return [`(could not compare: ${e.message.split("\n")[0]})`]; }
}

// Facts we searched for and could not confirm (data/open-questions.json); the digest repeats them weekly.
function openQuestions() {
  try { return JSON.parse(readFileSync(new URL("../data/open-questions.json", import.meta.url), "utf8")).questions.filter((q) => q.status !== "paused"); }
  catch { return []; }
}

// Headlines naming something on Missions/Currents (tools/news-vs-pages.mjs), so news that dates a page gets noticed.
async function newsSection() {
  try {
    const hits = await newsHits(7);
    if (!hits.length) return "No headlines this week named anything on our pages.";
    return hits.slice(0, 12).map((h) => `- **${h.label}** (${h.page}) — ${h.articles.length} headline${h.articles.length > 1 ? "s" : ""}\n` +
      h.articles.slice(0, 2).map((a) => `  - ${a.date} ${a.title} — ${a.url}`).join("\n")).join("\n");
  } catch (e) { return `(news feed unavailable: ${e.message})`; }
}

// Headlines that could add photos/video/news to an event card (tools/event-media.mjs). Nothing reaches the site until Mike OKs it.
async function mediaSection() {
  try {
    const all = await eventMedia(7);
    // Skywatch finds go to the /admin review queue rather than into the email.
    const sky = all.find((f) => f.key === "skywatch:public"), found = all.filter((f) => f !== sky);
    let skyLine = "";
    if (sky && !DRY) {
      const finds = sky.links.map(({ url, title, site, date }) => ({ url, title, site, date }));
      const r = await fetch(`${SITE}/api/skywatch-queue`, { method: "POST", headers: logHeaders, body: JSON.stringify({ finds }) });
      const q = r.ok ? await r.json() : null;
      skyLine = q ? `🛸 Skywatch: ${q.added} new sighting${q.added === 1 ? "" : "s"} found, ${q.waiting} waiting for you at ${SITE.replace("astrolab-bud.pages.dev", "astrolaboratory.net")}/admin\n\n`
        : `🛸 Skywatch: could not queue this week's finds (${r.status})\n\n`;
    }
    if (!found.length) return skyLine + "No headlines this week matched an event card.";
    return skyLine + found.slice(0, 12).map((f) => `- **${f.title}** (${f.page}${f.when ? `, ${f.when}` : ""}) — \`${f.key}\`\n` +
      f.links.slice(0, 3).map((l) => `  - ${l.media ? "🎥 " : ""}${l.date} ${l.site}: ${l.title} — ${l.url}`).join("\n")).join("\n") +
      `\n\nTo put any on the site, start a Claude session in AstroLAB and say which (e.g. "add the CHORUS link to its card").`;
  } catch (e) { return `(news feed unavailable: ${e.message})`; }
}

async function weekly() {
  const now = Date.now(), wk = now - 7 * 864e5;
  const fb = (await fireballs()).filter((e) => e.t >= wk);
  const sf = await skyfalls().then((a) => a.filter((e) => e.ms >= wk)).catch(() => []);
  const meteors = (await getJson("/api/meteor-archive")).days;
  const nights = meteors.slice(2, 9), prior = meteors.slice(9, 39);       // newest two days are still filling in
  const total = nights.reduce((a, d) => a + d.count, 0);
  const avgNow = Math.round(total / Math.max(1, nights.length));
  const avgPrior = prior.length ? Math.round(prior.reduce((a, d) => a + d.count, 0) / prior.length) : null;
  const best = nights.reduce((a, d) => (d.count > a.count ? d : a), nights[0]);
  const sh = {};
  for (const d of nights) for (const [c, n] of Object.entries(d.showers)) if (c !== "spo") sh[c] = (sh[c] || 0) + n;
  const topSh = Object.entries(sh).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => `${c} (${n.toLocaleString()})`).join(", ");

  const recent = ((await getJson("/api/launches?scope=recent")).results || []).filter((l) => Date.parse(l.net) >= wk && /success/i.test(l.statusName));
  const up = ((await getJson("/api/launches?scope=upcoming")).results || []).filter((l) => Date.parse(l.net) <= now + 7 * 864e5);
  const line = (l) => `- ${l.net.slice(0, 10)} — ${l.name}${l.statusName ? ` (${l.statusName})` : ""}`;
  const watched = up.filter((l) => wanted(l.name)).slice(0, 10);
  const missions = missionChanges();

  const body = [
    `## ☄️ Fireballs this week`,
    fb.length ? fb.sort((a, b) => b.t - a.t).map((e) => `- ${e.date} UTC — **${kt(e.kt)}** — ${where(e)}`).join("\n")
      : "None logged yet. JPL posts with a delay of days, so a quiet week can fill in later.",
    sf.length ? `\n**Seen by people (NASA reports):**\n` + sf.map((e) => `- ${e.t.slice(0, 10)} — ${e.place || "—"}${e.origin ? ` (${e.origin})` : ""} — ${e.url}`).join("\n") : "",
    `\n## 🌠 Meteor nights (last 7 complete nights)`,
    `${total.toLocaleString()} meteors triangulated — ${avgNow.toLocaleString()}/night${avgPrior ? `, against ${avgPrior.toLocaleString()}/night over the 30 nights before` : ""}. Best night: ${best.date} with ${best.count.toLocaleString()}. Busiest named showers: ${topSh || "none stood out"}.`,
    `\n## 🚀 Launches`,
    `**Flew this week: ${recent.length}**${recent.length ? "\n" + recent.slice(0, 10).map(line).join("\n") + (recent.length > 10 ? `\n- …and ${recent.length - 10} more` : "") : ""}`,
    `\n**Coming in the next 7 days: ${up.length}**${watched.length ? "\n" + watched.map(line).join("\n") : "\n- (none match your watch list; see the full schedule)"}`,
    `\n## 🛰️ Missions we updated`,
    missions.length ? missions.map((m) => `- ${m}`).join("\n") : "No changes this week.",
    `\n## ⏳ Milestones in the next 14 days — check the page after each`,
    [...passed().map((m) => `- ⚠️ **${m.name}** — ${m.label} was due ${m.when}; the page still says it is ahead`),
      ...upcoming(14).map((m) => `- **${m.name}** — ${m.label} (${m.when})`)].join("\n") || "Nothing scheduled.",
    `\n## 📰 In the news — do these pages need an edit?`,
    await newsSection(),
    `\n## 🎞 Media for event cards — OK any to add?`,
    await mediaSection(),
    `\n## ❓ Still unconfirmed`,
    openQuestions().map((q) => `- **${q.about}** — ${q.question} _(open ${Math.floor((now - Date.parse(q.since)) / 864e5)} days)_`).join("\n") || "Nothing outstanding.",
    `\n---\nFull pages: ${PUBLIC}/fireballs · ${PUBLIC}/launches · ${PUBLIC}/missions\nChange what gets alerted on ${PUBLIC}/admin (Email alert rules).`,
  ].join("\n");
  await send(`📬 AstroLAB weekly — week ending ${day(now)}`, body);
}

if (mode === "instant") await instant();
else if (mode === "weekly") await weekly();
else if (mode === "test") {
  if (!EMAIL) { console.error("Email is not configured: set SMTP_USER, SMTP_PASS and ALERT_TO."); process.exit(1); }
  sendMail("✅ AstroLAB test email", `If you can read this, alert email works.

Sent ${new Date().toISOString()} from the GitHub runner.`);
  console.log(`test email sent to ${ALERT_TO}`);
} else { console.error("usage: node tools/alerts.mjs instant|weekly|test [--dry-run]"); process.exit(1); }
