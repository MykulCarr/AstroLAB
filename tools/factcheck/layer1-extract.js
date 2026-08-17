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

const PROMPT = (m) => `Extract every independently checkable factual claim from this space mission record.

RULES
- A claim is checkable only if it asserts a specific date, number, name, place, or first/record that could be proven wrong by consulting a source.
- EXCLUDE interpretive or evaluative statements — why it mattered, what it symbolised, its legacy, how it felt.
- Each claim must be a single self-contained sentence naming the mission, readable without the surrounding text.
- Copy figures exactly as written. Do not correct, convert, or improve anything.
- Do not add claims that are not present in the record.

OUTPUT
Only a JSON array, no prose, no code fences:
[{"claim":"<one sentence>","type":"date|number|name|place|record","field":"<significance|story|stats|crew|firsts>"}]

MISSION RECORD
${JSON.stringify({
  id: m.id, name: m.name, operator: m.operator, when: m.when, vehicle: m.vehicle,
  significance: m.significance, story: m.story, stats: m.stats, crew: m.crew, firsts: m.firsts,
}, null, 1)}`;

async function extract(m) {
  const res = await fetch(OLLAMA, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: PROMPT(m), stream: false, options: { temperature: 0 } }),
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

(async () => {
  let queue = missions.filter((m) => !done.has(m.id));
  if (GROUP) queue = queue.filter((m) => m.group === GROUP);
  if (LIMIT) queue = queue.slice(0, LIMIT);

  console.log(`Layer 1 — extraction via ${MODEL}`);
  console.log(`  ${done.size} already done · ${queue.length} to process${GROUP ? ` (group: ${GROUP})` : ""}\n`);

  let ok = 0, failed = 0, claims = 0;
  const t0 = Date.now();

  for (const [i, m] of queue.entries()) {
    const started = Date.now();
    try {
      const list = await extract(m);
      const rec = { missionId: m.id, name: m.name, group: m.group, model: MODEL, claims: list };
      fs.appendFileSync(OUT, JSON.stringify(rec) + "\n");
      ok++; claims += list.length;
      console.log(`  [${i + 1}/${queue.length}] ${m.id.padEnd(20)} ${String(list.length).padStart(2)} claims  ${((Date.now() - started) / 1000).toFixed(0)}s`);
    } catch (err) {
      failed++;
      fs.appendFileSync(OUT, JSON.stringify({ missionId: m.id, name: m.name, group: m.group, model: MODEL, error: String(err.message), claims: [] }) + "\n");
      console.log(`  [${i + 1}/${queue.length}] ${m.id.padEnd(20)} FAILED: ${err.message}`);
    }
  }

  const mins = ((Date.now() - t0) / 60000).toFixed(1);
  console.log(`\nDone in ${mins} min — ${ok} ok, ${failed} failed, ${claims} claims extracted`);
  console.log(`  -> ${path.relative(process.cwd(), OUT)}`);
})();
