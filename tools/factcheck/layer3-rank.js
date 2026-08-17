/* Fact-check Layer 3 (prep) — rank claims by how much it would cost to be wrong.
   ----------------------------------------------------------------------------
   Layer 3 is the only layer that spends tokens, so it should never see claims in
   file order. 594 NASA claims is more than a session can verify; the ones worth
   verifying first are those most likely to be wrong AND most embarrassing if
   they are.

   Two things drive the score, and they are different:

     likelihood  — how prone this *kind* of statement is to being invented. A
                   precise figure ("121.6 g") is far riskier than a general one
                   ("about four years"), because a model that doesn't know will
                   still produce a confident decimal.
     exposure    — how visible the error is. A superlative is a claim about the
                   whole of spaceflight history, so an astronomy audience spots
                   it instantly. A launch site rarely gets a second look.

   No model, no network. Pure scoring over the claim text.

   Usage:  node tools/factcheck/layer3-rank.js [--group nasa] [--top 25] [--json] */

const fs = require("fs");
const path = require("path");

const arg = (f, d) => { const i = process.argv.indexOf(f); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const GROUP = arg("--group", null);
const TOP = Number(arg("--top", 25));

const CLAIMS = path.join(process.cwd(), "tools", "factcheck", "out", "claims.jsonl");
const rows = fs.readFileSync(CLAIMS, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse);

const SUPERLATIVE = /\b(first|only|farthest|furthest|longest|largest|fastest|highest|deepest|heaviest|record|youngest|oldest|last)\b/i;
const HEDGE = /\b(approximately|about|around|nearly|roughly|some|over|more than)\b/i;

/* A decimal or a figure carried to 4+ significant digits is a specific
   assertion someone chose; a round number is usually a safe approximation. */
const PRECISE_NUM = /\b\d+\.\d+\b|\b\d{1,3}(,\d{3})+\b|\b\d{4,}\b/;
const UNIT_NUM = /\b\d[\d,.]*\s*(km|mi|miles|kg|kilograms?|lb|pounds?|tons?|m|metres?|meters?|ft|feet|au|light-years?|days?|hours?|minutes?|seconds?|orbits?|g)\b/i;
const FULL_DATE = /\b(\d{1,2}\s+)?(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}?,?\s*\d{4}\b/i;

/* Two capitalised words in a row that aren't the mission's own name — a person,
   a place, or an instrument. All three are checkable and all three get invented. */
function properNouns(text, missionName) {
  const skip = new Set(String(missionName || "").split(/\s+/));
  const out = [];
  for (const m of text.matchAll(/\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/g)) {
    if (skip.has(m[1]) || skip.has(m[2])) continue;
    out.push(m[0]);
  }
  return out;
}

function score(text, missionName) {
  const why = [];
  let s = 0;

  if (SUPERLATIVE.test(text)) { s += 4; why.push("superlative"); }
  if (PRECISE_NUM.test(text)) { s += 3; why.push("precise figure"); }
  if (UNIT_NUM.test(text)) { s += 2; why.push("measurement"); }
  if (FULL_DATE.test(text)) { s += 2; why.push("full date"); }

  const nouns = properNouns(text, missionName);
  if (nouns.length) { s += Math.min(2, nouns.length); why.push(`names: ${nouns.slice(0, 3).join(", ")}`); }

  // A hedged figure is the author signalling they didn't have an exact one —
  // less likely to be a fabricated precision, and less damaging when loose.
  if (HEDGE.test(text) && !PRECISE_NUM.test(text)) { s -= 1; why.push("hedged"); }

  return { score: s, why };
}

const ranked = [];
for (const r of rows) {
  if (r.error) continue;
  if (GROUP && r.group !== GROUP) continue;
  for (const c of r.claims || []) {
    const { score: s, why } = score(c.claim, r.name);
    ranked.push({ missionId: r.missionId, name: r.name, group: r.group, claim: c.claim, score: s, why });
  }
}
ranked.sort((a, b) => b.score - a.score || a.missionId.localeCompare(b.missionId));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(ranked.slice(0, TOP), null, 2));
} else {
  const buckets = ranked.reduce((a, r) => ((a[r.score] = (a[r.score] || 0) + 1), a), {});
  console.log(`Layer 3 prep — ${ranked.length} claims${GROUP ? ` in group "${GROUP}"` : ""} ranked by risk\n`);
  const keys = Object.keys(buckets).map(Number).sort((a, b) => b - a);
  console.log(`  score distribution: ${keys.map((k) => `${k}:${buckets[k]}`).join("  ")}\n`);
  for (const r of ranked.slice(0, TOP)) {
    console.log(`  [${String(r.score).padStart(2)}] ${r.missionId}`);
    console.log(`       ${r.claim}`);
    console.log(`       ${r.why.join(" · ")}`);
  }
}
