// GET /api/admin/health -> everything /admin shows about how the site is doing:
//   snapshots  when each stored data copy was last written, against how old it may get
//   problems   what the Site health job currently has open (from the alert log)
//   jobs       each GitHub Actions job's latest run (needs GH_TOKEN; see lib/workflows.js)
//   questions  open curation questions and how long each has waited
import { DIGEST_KEY } from "../../lib/digest.js";
import { FLOWS, github } from "../../lib/workflows.js";

const H = 3600e3;
// Written by "Seed caches" every 6 hours, so two missed runs and a bit = stale.
const SNAPSHOTS = [
  ["Launches", "cache/launches-upcoming.json", 13],
  ["Sensor fireballs (JPL)", "history/fireballs.json", 13],
  ["Fireballs people saw (NASA)", "history/skyfalls.json", 13],
  ["Everyday meteors (GMN)", "history/meteors.json", 13],
  ["What's New feed", "history/feed.json", 13],
  ["Sky calendar", `cache/ical-${new Date().getUTCFullYear()}.ics`, 13],
  ["Sky-tonight digest", DIGEST_KEY, 30],
  ["Probe positions", "cache/probes.json", null],   // refreshed when someone opens Missions; no schedule to miss
];

async function snapshots(env) {
  return Promise.all(SNAPSHOTS.map(async ([label, key, maxH]) => {
    const h = await env.MEDIA.head(key).catch(() => null);
    const at = h ? h.uploaded.getTime() : null;
    return { label, updated: at && new Date(at).toISOString(), maxH, ok: at != null && (maxH == null || Date.now() - at < maxH * H) };
  }));
}

// The health job keeps "health:open:<id>:<n>" / "health:clear:<id>:<n>" keys; an id is open when its last episode has no clear.
async function problems(env) {
  const o = await env.MEDIA.get("history/alerts-sent.json").catch(() => null);
  const log = new Set(o ? (await o.json()).sent || [] : []);
  const ids = [...new Set([...log].filter((k) => k.startsWith("health:open:")).map((k) => k.slice(12).replace(/:\d+$/, "")))];
  return ids.filter((id) => {
    let n = 0;
    while (log.has(`health:open:${id}:${n + 1}`)) n++;
    return !log.has(`health:clear:${id}:${n}`);
  });
}

async function jobs(env) {
  if (!env.GH_TOKEN) return { error: "No GH_TOKEN on this site, so job runs can't be shown or started here (by design on beta)." };
  return Promise.all(FLOWS.map(async (f) => {
    const r = await github(env, `/actions/workflows/${f.file}/runs?per_page=1`).catch(() => null);
    const run = r && r.ok ? (await r.json()).workflow_runs?.[0] : null;
    return { ...f, last: run && { status: run.status, conclusion: run.conclusion, at: run.run_started_at || run.created_at, url: run.html_url, event: run.event } };
  }));
}

async function questions(env, origin) {
  const j = await env.ASSETS.fetch(new URL("/data/open-questions.json", origin)).then((r) => r.json()).catch(() => null);
  return (j?.questions || []).filter((q) => q.status === "open")
    .map((q) => ({ about: q.about, question: q.question, days: Math.floor((Date.now() - Date.parse(q.since)) / 864e5) }));
}

export async function onRequestGet({ request, env }) {
  if (!env.MEDIA) return Response.json({ error: "no R2 binding" }, { status: 500 });
  const [s, p, j, q] = await Promise.all([snapshots(env), problems(env), jobs(env), questions(env, new URL(request.url).origin)]);
  return Response.json({ checkedAt: new Date().toISOString(), snapshots: s, problems: p, jobs: j, questions: q });
}
