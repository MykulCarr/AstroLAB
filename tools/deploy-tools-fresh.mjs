// Exit 0 if the wrangler that `npm run deploy` actually runs is the newest
// release, else 1. Used by MAINTENANCE.md's "Deploy tools are current" check.
// `npm outdated wrangler` can't do this job: wrangler isn't a dependency (no
// node_modules, deploys go through npx), so it prints nothing and exits 0.
// And npx's cache can lag — a bare `npx wrangler` was found running 4.169.0
// while 4.169.1 was out — which is why the deploy scripts say `wrangler@latest`.
//   node tools/deploy-tools-fresh.mjs
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const run = (cmd) => execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

// The exact wrangler spec the deploy script uses, e.g. "wrangler@latest".
const deployScript = JSON.parse(readFileSync("package.json", "utf8")).scripts.deploy;
const spec = deployScript.match(/npx --yes (wrangler\S*)/)?.[1];
if (!spec) {
  console.error("deploy script no longer runs wrangler through npx — update this check");
  process.exit(2);
}

const latest = run("npm view wrangler version");
const used = run(`npx --yes ${spec} --version`).match(/\d+\.\d+\.\d+/)?.[0];
console.log(`wrangler: deploy runs ${used} (${spec}), latest is ${latest}`);
process.exit(used === latest ? 0 : 1);
