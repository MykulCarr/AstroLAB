/* Email alerts and the weekly digest, delivered as GitHub issues.
   --------------------------------------------------------------
   An issue assigned to the owner is emailed by GitHub — no SMTP password, no
   third-party mail service, no dependency. The cost is that the mail looks like
   an issue notification, and "immediate" means "within one 6-hour seeder run".

   Usage (needs the `gh` CLI and GH_TOKEN with issues:write — both present on a
   GitHub runner; locally `gh auth login` is enough):
     node tools/alerts.mjs instant [--dry-run] [--min-kt 1] [--lookback-days 7]
     node tools/alerts.mjs weekly  [--dry-run]

   Thresholds and keywords live in tools/alerts.config.json.
   Repeat runs are safe: an alert whose title already exists as an issue is skipped. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");
const PUBLIC = "https://astrolaboratory.net";
const mode = process.argv[2];
const DRY = process.argv.includes("--dry-run");
const arg = (f) => { const i = process.argv.indexOf(f); return i > -1 ? parseFloat(process.argv[i + 1]) : null; };
const CFG = JSON.parse(readFileSync(new URL("./alerts.config.json", import.meta.url), "utf8"));
const minKt = arg("--min-kt") ?? CFG.fireballMinKt;
const lookback = arg("--lookback-days") ?? CFG.fireballLookbackDays;

const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" });
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const getJson = async (path) => {
  const r = await fetch(SITE + path, { headers: { "User-Agent": "AstroLAB-alerts/1.0" } });
  if (!r.ok) throw new Error(`${path} -> ${r.status}`);
  return r.json();
};
const day = (t) => new Date(t).toISOString().slice(0, 10);

// Existing issue titles are the memory that stops a repeat run re-sending an alert.
let seen = new Set();
if (!DRY) {
  gh("label", "create", "alert", "--color", "f59e0b", "--description", "AstroLAB alert or digest", "--force");
  seen = new Set(JSON.parse(gh("issue", "list", "--label", "alert", "--state", "all", "--limit", "500", "--json", "title")).map((i) => i.title));
}
function send(title, body) {
  if (seen.has(title)) { console.log(`skip (already sent): ${title}`); return 0; }
  console.log(`${DRY ? "would send" : "sending"}: ${title}`);
  if (DRY) console.log(body.replace(/^/gm, "    "));
  if (!DRY) gh("issue", "create", "--title", title, "--body", `@${CFG.owner}\n\n${body}`, "--label", "alert", "--assignee", CFG.owner);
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
const kt = (v) => (v == null ? "unknown energy" : `${v >= 1 ? v.toFixed(v < 10 ? 1 : 0) : v.toFixed(2)} kt`);
const where = (e) => (e.lat == null ? "location not reported" : `${e.lat.toFixed(1)}, ${e.lon.toFixed(1)}${e.near ? ` — ${e.near}` : ""}`);
const wanted = (name) => CFG.launchKeywords.some((k) => name.toLowerCase().includes(k.toLowerCase()));

/* ---- instant ---- */
async function instant() {
  let sent = 0;
  const cutoff = Date.now() - lookback * 864e5;
  for (const e of await fireballs()) {
    if (e.t < cutoff || (e.kt ?? 0) < minKt) continue;
    sent += send(`☄️ Fireball ${kt(e.kt)} — ${e.date} UTC`,
      `A fireball of **${kt(e.kt)}** was logged by NASA/JPL CNEOS.\n\n- When: ${e.date} UTC\n- Where: ${where(e)}\n` +
      `- Altitude: ${e.alt != null ? e.alt + " km" : "—"}, speed: ${e.vel != null ? e.vel + " km/s" : "—"}\n` +
      (e.lat != null ? `- Map: https://www.google.com/maps?q=${e.lat},${e.lon}\n` : "") +
      `\nSee it on the archive map: ${PUBLIC}/fireballs\n\n_JPL publishes with a delay of hours to days, so this is not live._`);
  }
  const soon = Date.now() + CFG.launchHoursAhead * 36e5;
  const up = (await getJson("/api/launches?scope=upcoming")).results || [];
  for (const l of up) {
    const t = Date.parse(l.net);
    if (!(t > Date.now() && t <= soon) || !wanted(l.name)) continue;
    sent += send(`🚀 Launch within ${CFG.launchHoursAhead}h: ${l.name} — ${l.net.slice(0, 16).replace("T", " ")} UTC`,
      `**${l.name}** is scheduled within ${CFG.launchHoursAhead} hours.\n\n- Status: ${l.statusName}\n- When: ${l.net}\n- Provider: ${l.provider || "—"}\n- Pad: ${l.place || l.site || "—"}\n` +
      `\nAll launches: ${PUBLIC}/launches\n\n_Launch times slip; this alert is re-sent if the time changes._`);
  }
  console.log(`${sent} alert(s) ${DRY ? "would be " : ""}sent`);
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

async function weekly() {
  const now = Date.now(), wk = now - 7 * 864e5;
  const fb = (await fireballs()).filter((e) => e.t >= wk);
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
    `\n## 🌠 Meteor nights (last 7 complete nights)`,
    `${total.toLocaleString()} meteors triangulated — ${avgNow.toLocaleString()}/night${avgPrior ? `, against ${avgPrior.toLocaleString()}/night over the 30 nights before` : ""}. Best night: ${best.date} with ${best.count.toLocaleString()}. Busiest named showers: ${topSh || "none stood out"}.`,
    `\n## 🚀 Launches`,
    `**Flew this week: ${recent.length}**${recent.length ? "\n" + recent.slice(0, 10).map(line).join("\n") + (recent.length > 10 ? `\n- …and ${recent.length - 10} more` : "") : ""}`,
    `\n**Coming in the next 7 days: ${up.length}**${watched.length ? "\n" + watched.map(line).join("\n") : "\n- (none match your watch list; see the full schedule)"}`,
    `\n## 🛰️ Missions we updated`,
    missions.length ? missions.map((m) => `- ${m}`).join("\n") : "No changes this week.",
    `\n---\nFull pages: ${PUBLIC}/fireballs · ${PUBLIC}/launches · ${PUBLIC}/missions\nChange what gets alerted in \`tools/alerts.config.json\`.`,
  ].join("\n");
  send(`📬 AstroLAB weekly — week ending ${day(now)}`, body);
}

if (mode === "instant") await instant();
else if (mode === "weekly") await weekly();
else { console.error("usage: node tools/alerts.mjs instant|weekly [--dry-run]"); process.exit(1); }
