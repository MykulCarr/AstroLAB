/* Fact-check Layer 3 (prep) — pair each claim with the source text it came from.
   ---------------------------------------------------------------------------
   Verifying a claim in isolation is not the same as verifying the site. Layer 1
   paraphrases, and a paraphrase can lose the qualifier that made the original
   true:

     source: "Unity 22 carried six people at once, a record at the time for the
              most people aboard a single COMMERCIAL spacecraft."
     claim:  "VSS Unity was the FIRST SPACECRAFT to carry six people at once."

   The claim is false — Space Shuttle flew six from STS-9 in 1983 — while the
   sentence it came from is correct. Verify the claim alone and you "fix" prose
   that was never broken, which is worse than leaving it: it turns accurate
   content into inaccurate content.

   So every claim is shown beside its most likely source sentence, and any
   qualifier present in the source but missing from the claim is called out.

   No model, no network. Word-overlap matching over the mission's own text.

   Usage:  node tools/factcheck/layer3-provenance.js [--min-score 7] [--group nasa] */

const fs = require("fs");
const path = require("path");

const arg = (f, d) => { const i = process.argv.indexOf(f); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const MIN_SCORE = Number(arg("--min-score", 7));
const GROUP = arg("--group", null);

const root = process.cwd();
const missions = JSON.parse(fs.readFileSync(path.join(root, "data", "missions.json"), "utf8"));

/* Words that narrow a superlative's scope. Losing one of these is how a true
   sentence becomes a false claim, so they are the whole point of this check.
   Only scope-narrowing words belong here. An earlier version also matched bare
   connectives ("then", "since"), which flagged eleven claims that had lost
   nothing at all and buried the one that mattered. */
const QUALIFIERS = /\b(commercial|commercially|private|privately|American|U\.?S\.?|United States|Soviet|Russian|European|Chinese|Indian|Japanese|crewed|uncrewed|robotic|orbital|suborbital|successful|successfully|at the time|to date|liquid-fuel|reusable|domestic|civilian|military|from any nation|of its kind|of any)\b/gi;

const STOP = new Set("the a an of on in at to for and or was were is are its it by with from as that this been be had has have".split(" "));
const bag = (s) => new Set(String(s).toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)));

/** Every sentence in a mission record that could have produced a claim. */
function sentences(m) {
  const chunks = [
    ["significance", m.significance],
    ...(m.story || []).map((b, i) => [`story[${i}]`, b.body]),
    ...(((m.firsts || {}).items) || []).map((t, i) => [`firsts[${i}]`, t]),
    ...(((m.challenges || {}).items) || []).map((t, i) => [`challenges[${i}]`, t]),
    ...(((m.legacy || {}).items) || []).map((t, i) => [`legacy[${i}]`, t]),
    ...(m.stats || []).map((s, i) => [`stats[${i}]`, `${s.label}: ${s.value}${s.note ? ` (${s.note})` : ""}`]),
  ].filter(([, t]) => t);

  const out = [];
  for (const [where, text] of chunks) {
    // Split prose into sentences; keep short list items whole.
    const parts = String(text).split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
    for (const p of parts) if (p.trim().length > 15) out.push({ where, text: p.trim() });
  }
  return out;
}

function bestMatch(claim, pool) {
  const cb = bag(claim);
  let best = null, bestScore = 0;
  for (const s of pool) {
    const sb = bag(s.text);
    let hit = 0;
    for (const w of cb) if (sb.has(w)) hit++;
    const score = hit / Math.max(1, cb.size);
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return { best, overlap: bestScore };
}

const SUPERLATIVE = /\b(first|only|farthest|furthest|longest|largest|fastest|highest|deepest|heaviest|record|youngest|oldest|last)\b/i;

// Re-use the risk score so this pass looks at the same claims Layer 3 will.
const { execSync } = require("child_process");
const ranked = JSON.parse(execSync(
  `node ${JSON.stringify(path.join(root, "tools", "factcheck", "layer3-rank.js"))} --top 4000 --json${GROUP ? ` --group ${GROUP}` : ""}`,
  { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
));

const byId = Object.fromEntries(missions.map((m) => [m.id, m]));
const flagged = [];

for (const r of ranked) {
  if (r.score < MIN_SCORE) continue;
  if (!SUPERLATIVE.test(r.claim)) continue;
  const m = byId[r.missionId];
  if (!m) continue;

  const { best, overlap } = bestMatch(r.claim, sentences(m));
  if (!best) continue;

  const srcQuals = new Set((best.text.match(QUALIFIERS) || []).map((q) => q.toLowerCase()));
  const claimQuals = new Set((r.claim.match(QUALIFIERS) || []).map((q) => q.toLowerCase()));
  const dropped = [...srcQuals].filter((q) => !claimQuals.has(q));

  if (dropped.length) flagged.push({ ...r, source: best, overlap: +overlap.toFixed(2), dropped });
}

flagged.sort((a, b) => b.dropped.length - a.dropped.length || b.score - a.score);

console.log(`Layer 3 provenance — ${flagged.length} superlative claims dropped a qualifier present in the source\n`);
for (const f of flagged) {
  console.log(`  ${f.missionId}  (risk ${f.score}, overlap ${f.overlap})`);
  console.log(`    dropped: ${f.dropped.join(", ")}`);
  console.log(`    claim  : ${f.claim}`);
  console.log(`    source : ${f.source.where} — ${f.source.text}`);
  console.log("");
}
if (!flagged.length) console.log("  No qualifier loss detected in this band.");
