// Exit 0 if the live Sky-tonight digest was written by the ai-engine within N
// days, else 1. Used by MAINTENANCE.md's `run:` check.
//   node tools/digest-fresh.mjs 2
// Why not just check the workflow: sky-digest.yml succeeds by design even when
// the engine is unreachable (it publishes the template fallback), so a green
// run proves nothing about the engine. The published `source` field does.
// Reads the pages.dev host because it skips the custom domain's bot challenge.
const maxDays = Number(process.argv[2] || 2);
const url = "https://astrolab-bud.pages.dev/api/digest";

const r = await fetch(url);
if (!r.ok) { console.log(`${url}: HTTP ${r.status}`); process.exit(1); }
const { source, generatedAt } = await r.json();
const ageDays = (Date.now() - Date.parse(generatedAt)) / 864e5;
console.log(`digest source: ${source}, generated ${generatedAt} (${ageDays.toFixed(1)} days ago)`);
process.exit(source === "ai" && ageDays <= maxDays ? 0 : 1);
