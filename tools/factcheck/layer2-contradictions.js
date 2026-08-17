/* Fact-check Layer 2 — contradiction detection via local embeddings.
   -----------------------------------------------------------------
   Finds pairs of claims that say nearly the same thing but with different
   figures. Two kinds matter, and they are not equally interesting:

     within a mission  — a record disagreeing with itself. Strong signal.
     across missions   — two entries describing the same event or record with
                         different numbers (e.g. Apollo 13's distance record,
                         which Artemis II's entry also cites).

   Runs on localhost via nomic-embed-text. No tokens, no external network.
   Embeddings are cached to disk so re-runs are near-instant.

   Usage:
     node tools/factcheck/layer2-contradictions.js [--min 0.88] [--top 40] [--json]

   Nothing here decides truth — it only surfaces pairs that cannot both be
   right, for a human or a web-grounded check to settle. */

const fs = require("fs");
const path = require("path");

const arg = (f, d) => { const i = process.argv.indexOf(f); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const MIN_SIM = Number(arg("--min", 0.88));
const TOP = Number(arg("--top", 40));
const MODEL = arg("--model", "nomic-embed-text");
const OLLAMA = "http://127.0.0.1:11434";

const OUT_DIR = path.join(process.cwd(), "tools", "factcheck", "out");
const CLAIMS = path.join(OUT_DIR, "claims.jsonl");
const CACHE = path.join(OUT_DIR, "embeddings.json");

// ---- load + normalise -------------------------------------------------------
const CANON = ["date", "number", "name", "place", "record"];
function canonType(t) {
  const s = String(t || "").toLowerCase();
  for (const c of CANON) if (s.includes(c)) return c;
  if (/year|time|duration|when/.test(s)) return "date";
  if (/mass|weight|cost|size|temperature|altitude|orbit/.test(s)) return "number";
  if (/first|milestone|achievement/.test(s)) return "record";
  if (/country|operator|agency|vehicle|crew/.test(s)) return "name";
  return "other";
}

const rows = fs.readFileSync(CLAIMS, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse);
const claims = [];
for (const r of rows) {
  if (r.error) continue;
  for (const c of r.claims || []) {
    const text = String(c.claim || "").trim();
    if (text.length < 12) continue;
    claims.push({ missionId: r.missionId, name: r.name, group: r.group, type: canonType(c.type), field: c.field, text });
  }
}

// ---- figure extraction ------------------------------------------------------
// Only compare *significant* figures. Ordinals and small counts ("the 3rd
// flight", "2 astronauts") produce noise; years and measurements are the ones
// where a disagreement actually means something.
function figures(s) {
  const out = new Set();
  for (const m of s.matchAll(/\b(1[5-9]\d{2}|20\d{2})\b/g)) out.add("y" + m[1]);          // years
  for (const m of s.matchAll(/\b(\d[\d,]*\.?\d*)\s*(km|mi|miles|kg|lb|m|ft|days?|hours?|minutes?|seconds?|orbits?)\b/gi)) {
    out.add(m[2].toLowerCase().replace(/s$/, "") + ":" + m[1].replace(/,/g, ""));
  }
  for (const m of s.matchAll(/\b(\d[\d,]{3,})\b/g)) out.add("n" + m[1].replace(/,/g, ""));  // big bare numbers
  return out;
}

/* Two claims about *different* missions are only in conflict if they describe the
   same fact. Embedding similarity alone can't tell that apart from a shared
   sentence template: "Apollo 16 spent 71 hours on the lunar surface" and "Apollo
   17 spent 75 hours on the lunar surface" score 0.93 and are both correct. The
   first version of this check reported four such pairs, every one a false
   positive. Same fact means one of two things, and nothing else: */
const RECORD = /\b(first|only|farthest|furthest|longest|largest|fastest|highest|deepest|heaviest|record|youngest|oldest)\b/i;

function sameFact(a, b) {
  // 1. One entry cites the other by name — the case this check exists for
  //    (Artemis II's record quoting Apollo 13's distance, say).
  const names = (c) => String(c.name || "").toLowerCase();
  if (a.text.toLowerCase().includes(names(b)) || b.text.toLowerCase().includes(names(a))) return true;
  // 2. Both are superlative claims, so they may be competing for one record.
  return RECORD.test(a.text) && RECORD.test(b.text);
}

// ---- embeddings (cached) ----------------------------------------------------
async function embed(text) {
  // Newer Ollama exposes /api/embed; older exposes /api/embeddings. Try both.
  let res = await fetch(`${OLLAMA}/api/embed`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, input: text }),
  }).catch(() => null);
  if (res && res.ok) {
    const j = await res.json();
    if (j.embeddings && j.embeddings[0]) return j.embeddings[0];
    if (j.embedding) return j.embedding;
  }
  res = await fetch(`${OLLAMA}/api/embeddings`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: text }),
  });
  if (!res.ok) throw new Error(`ollama HTTP ${res.status}`);
  const j = await res.json();
  if (!j.embedding) throw new Error("no embedding in response");
  return j.embedding;
}

function unit(v) {
  let n = 0;
  for (const x of v) n += x * x;
  n = Math.sqrt(n) || 1;
  return Float32Array.from(v, (x) => x / n);
}

(async () => {
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};
  let fresh = 0;

  process.stdout.write(`Layer 2 — embedding ${claims.length} claims via ${MODEL}\n`);
  for (const [i, c] of claims.entries()) {
    if (!cache[c.text]) {
      cache[c.text] = await embed(c.text);
      fresh++;
      if (fresh % 100 === 0) {
        fs.writeFileSync(CACHE, JSON.stringify(cache));
        process.stdout.write(`  embedded ${i + 1}/${claims.length}\n`);
      }
    }
  }
  fs.writeFileSync(CACHE, JSON.stringify(cache));
  console.log(`  ${fresh} new, ${claims.length - fresh} cached\n`);

  const vecs = claims.map((c) => unit(cache[c.text]));
  for (const c of claims) c.figs = figures(c.text);

  // ---- pairwise scan --------------------------------------------------------
  const hits = [];
  for (let i = 0; i < claims.length; i++) {
    const a = claims[i], va = vecs[i];
    if (!a.figs.size) continue;
    for (let j = i + 1; j < claims.length; j++) {
      const b = claims[j];
      if (!b.figs.size) continue;

      let sim = 0;
      for (let k = 0; k < va.length; k++) sim += va[k] * vecs[j][k];
      if (sim < MIN_SIM) continue;

      // Disagreement only counts when the two sets are actually disjoint —
      // overlapping figures mean they agree on something and differ in detail.
      const shared = [...a.figs].some((f) => b.figs.has(f));
      if (shared) continue;

      // Same kind of figure on both sides, or it isn't a comparable claim.
      const kinds = (s) => new Set([...s].map((f) => f.split(":")[0].replace(/^[yn]/, "")));
      const ka = kinds(a.figs), kb = kinds(b.figs);
      if (![...ka].some((k) => kb.has(k))) continue;

      if (a.missionId !== b.missionId && !sameFact(a, b)) continue;

      hits.push({
        sim: +sim.toFixed(4),
        scope: a.missionId === b.missionId ? "within-mission" : "cross-mission",
        a: { missionId: a.missionId, text: a.text, figs: [...a.figs] },
        b: { missionId: b.missionId, text: b.text, figs: [...b.figs] },
      });
    }
  }

  hits.sort((x, y) => (x.scope === y.scope ? y.sim - x.sim : x.scope === "within-mission" ? -1 : 1));

  const within = hits.filter((h) => h.scope === "within-mission");
  const cross = hits.filter((h) => h.scope === "cross-mission");

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ claims: claims.length, within, cross }, null, 2));
    return;
  }

  console.log(`Potential contradictions (similarity ≥ ${MIN_SIM}, disjoint figures)`);
  console.log(`  within-mission: ${within.length}   cross-mission: ${cross.length}\n`);

  const show = (list, title) => {
    if (!list.length) return;
    console.log(`── ${title} ${"─".repeat(Math.max(0, 50 - title.length))}`);
    for (const h of list.slice(0, TOP)) {
      console.log(`  sim ${h.sim}  ${h.a.missionId}${h.scope === "cross-mission" ? ` ↔ ${h.b.missionId}` : ""}`);
      console.log(`    A: ${h.a.text}`);
      console.log(`    B: ${h.b.text}`);
    }
    if (list.length > TOP) console.log(`  … ${list.length - TOP} more`);
    console.log();
  };
  show(within, "WITHIN MISSION (self-contradiction)");
  show(cross, "CROSS MISSION (same event, different figures)");

  if (!hits.length) console.log("  No figure disagreements found above threshold.");
})();
