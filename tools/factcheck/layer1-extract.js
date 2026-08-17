/* Fact-check Layer 1 — local claim extraction via Ollama.
   -------------------------------------------------------
   Turns each mission's prose into a list of atomic, independently checkable
   claims. This is a *transformation* task, which local models do reliably —
   unlike verification, which they do not. (Measured: qwen2.5:14b rejected the
   true claim "Neil Armstrong commanded Gemini 8" with high confidence. Nothing
   in this pipeline asks a local model whether something is true.)

   Runs entirely on localhost. No API tokens, no network beyond Ollama.

   Usage:
     node tools/factcheck/layer1-extract.js [--group nasa] [--model qwen2.5:7b] [--limit N]

   Resumable: appends to out/claims.jsonl and skips missions already present,
   so it can be stopped and restarted freely. */

const fs = require("fs");
const path = require("path");

const arg = (flag, dflt) => {
  const i = process.argv.indexOf(flag);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};

const MODEL = arg("--model", "qwen2.5:7b");
const GROUP = arg("--group", null);
const LIMIT = Number(arg("--limit", 0)) || 0;
const OLLAMA = "http://127.0.0.1:11434/api/generate";

const OUT_DIR = path.join(process.cwd(), "tools", "factcheck", "out");
const OUT = path.join(OUT_DIR, "claims.jsonl");
fs.mkdirSync(OUT_DIR, { recursive: true });

const missions = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "missions.json"), "utf8"));

// Resume: which missions already have claims on disk?
const done = new Set();
if (fs.existsSync(OUT)) {
  for (const line of fs.readFileSync(OUT, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try { done.add(JSON.parse(line).missionId); } catch { /* skip malformed */ }
  }
}

/* The first version of this prompt produced mostly unusable output: bare
   values ("9 days, 1 hour and 32 minutes"), fragments ("high-Earth-orbit
   checkout"), and subject-less assertions ("First American to fly in space")
   that can't be verified because they never say which mission they describe.
   Few-shot examples fixed it where instructions alone did not. */
const PROMPT = (m, strict) => `Rewrite this space mission record as a list of standalone factual claims that a
researcher could look up and mark true or false.

THE ONE RULE THAT MATTERS
Every claim must be a COMPLETE SENTENCE that NAMES "${m.name}" explicitly and
asserts something about it. A reader seeing only that one sentence, with no
other context, must be able to check it.

GOOD (copy this form)
  "${m.name} launched from Cape Canaveral on 31 January 1958."
  "${m.name} carried a crew of three astronauts."
  "${m.name} was the first spacecraft to land on the far side of the Moon."

BAD (never produce these)
  "31 January 1958."                      <- a value, asserts nothing
  "First to land on the far side."        <- doesn't say which mission
  "crew of three"                         <- a fragment
  "Cape Canaveral"                        <- a place, not a claim
  "It was an important milestone."        <- interpretation, not checkable

ALSO
- Exclude anything evaluative: why it mattered, what it symbolised, its legacy.
- Copy dates and figures EXACTLY as written. Never convert, round, or correct them.
- Never add facts that are not in the record below.
- Prefer fewer, well-formed claims over many fragments.
${strict ? "\nYour previous attempt returned fragments instead of sentences. Every single\nentry must be a full sentence beginning with \"" + m.name + "\".\n" : ""}
OUTPUT
Only a JSON array, no prose, no code fences:
[{"claim":"<full sentence naming ${m.name}>","type":"date|number|name|place|record","field":"significance|story|stats|crew|firsts"}]

MISSION RECORD
${JSON.stringify({
  id: m.id, name: m.name, operator: m.operator, when: m.when, vehicle: m.vehicle,
  significance: m.significance, story: m.story, stats: m.stats, crew: m.crew, firsts: m.firsts,
}, null, 1)}`;

/* A claim is usable only if it stands alone: enough words to be a sentence,
   and it must name the mission — otherwise there's nothing to look up. */
function isWellFormed(text, m) {
  const t = String(text || "").trim();
  if (t.split(/\s+/).length < 6) return false;
  const name = String(m.name || "").toLowerCase();
  const head = name.split(/[\s(]/)[0];                 // "Apollo" from "Apollo 13"
  const lc = t.toLowerCase();
  return lc.includes(name) || (head.length > 2 && lc.includes(head));
}

async function askOllama(m, strict) {
  const res = await fetch(OLLAMA, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: PROMPT(m, strict), stream: false, options: { temperature: 0 } }),
  });
  if (!res.ok) throw new Error(`ollama HTTP ${res.status}`);
  const raw = (await res.json()).response || "";
  const text = raw.replace(/```json|```/g, "");
  const start = text.indexOf("["), end = text.lastIndexOf("]");
  if (start === -1 || end === -1) throw new Error("no JSON array in response");
  const arr = JSON.parse(text.slice(start, end + 1));
  if (!Array.isArray(arr)) throw new Error("not an array");
  return arr.filter((c) => c && typeof c.claim === "string" && c.claim.trim());
}

async function extract(m) {
  let list = await askOllama(m, false);
  let good = list.filter((c) => isWellFormed(c.claim, m));

  // One corrective retry when the model returned mostly fragments. Cheap
  // locally, and it's the difference between verifiable claims and noise.
  if (list.length && good.length / list.length < 0.6) {
    try {
      const retry = await askOllama(m, true);
      const retryGood = retry.filter((c) => isWellFormed(c.claim, m));
      if (retryGood.length > good.length) { list = retry; good = retryGood; }
    } catch { /* keep the first attempt */ }
  }

  if (!good.length) throw new Error(`no well-formed claims (got ${list.length} fragments)`);
  return { claims: good, dropped: list.length - good.length };
}

(async () => {
  let queue = missions.filter((m) => !done.has(m.id));
  if (GROUP) queue = queue.filter((m) => m.group === GROUP);
  if (LIMIT) queue = queue.slice(0, LIMIT);

  console.log(`Layer 1 — extraction via ${MODEL}`);
  console.log(`  ${done.size} already done · ${queue.length} to process${GROUP ? ` (group: ${GROUP})` : ""}\n`);

  let ok = 0, failed = 0, claims = 0, dropped = 0;
  const t0 = Date.now();

  for (const [i, m] of queue.entries()) {
    const started = Date.now();
    try {
      const { claims: list, dropped: drop } = await extract(m);
      const rec = { missionId: m.id, name: m.name, group: m.group, model: MODEL, claims: list };
      fs.appendFileSync(OUT, JSON.stringify(rec) + "\n");
      ok++; claims += list.length; dropped += drop;
      console.log(`  [${i + 1}/${queue.length}] ${m.id.padEnd(20)} ${String(list.length).padStart(2)} claims${drop ? `  (${drop} fragments dropped)` : ""}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
    } catch (err) {
      failed++;
      fs.appendFileSync(OUT, JSON.stringify({ missionId: m.id, name: m.name, group: m.group, model: MODEL, error: String(err.message), claims: [] }) + "\n");
      console.log(`  [${i + 1}/${queue.length}] ${m.id.padEnd(20)} FAILED: ${err.message}`);
    }
  }

  const mins = ((Date.now() - t0) / 60000).toFixed(1);
  console.log(`\nDone in ${mins} min — ${ok} ok, ${failed} failed, ${claims} claims kept, ${dropped} fragments rejected`);
  console.log(`  -> ${path.relative(process.cwd(), OUT)}`);
})();
