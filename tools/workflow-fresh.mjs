// Exit 0 if a GitHub Actions workflow last succeeded within N days, else 1.
// Used by MAINTENANCE.md `run:` checks, so the Projects Dashboard can prove a
// scheduled job is still working without anyone hand-editing a `last:` date.
//   node tools/workflow-fresh.mjs weekly-digest.yml 8
// Needs the `gh` CLI signed in (it is on OEMMEO, where the dashboard runs it).
import { execFileSync } from "node:child_process";

const [workflow, maxDays = "8"] = process.argv.slice(2);
if (!workflow) {
  console.error("usage: node tools/workflow-fresh.mjs <workflow.yml> [maxDays]");
  process.exit(2);
}

const out = execFileSync("gh", [
  "run", "list", "--workflow", workflow, "--status", "success",
  "--limit", "1", "--json", "createdAt",
], { encoding: "utf8" });

const [last] = JSON.parse(out);
const ageDays = last ? (Date.now() - Date.parse(last.createdAt)) / 864e5 : Infinity;
console.log(last
  ? `${workflow}: last success ${last.createdAt} (${ageDays.toFixed(1)} days ago)`
  : `${workflow}: no successful run found`);
process.exit(ageDays <= Number(maxDays) ? 0 : 1);
