/* Refresh the comet list that /api/comets serves, from Mike's PC.
   ----------------------------------------------------------------
   The Minor Planet Center stopped answering data-center traffic in Dec 2026:
   fetches from Cloudflare (our zone) and from GitHub runners both time out,
   while a home connection gets the file in under a second. So this runs where
   the projects live: it fetches CometEls.txt, parses it with the site's own
   parser, and writes the result straight into R2 with wrangler (already signed
   in for deploys). The Projects Dashboard runs it daily through MAINTENANCE.md;
   tools/health.mjs emails if the served copy gets over 7 days old.

     node tools/refresh-comets.mjs           → live bucket (astrolab)
     node tools/refresh-comets.mjs --beta    → beta bucket (astrolab-beta) */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseCometEls, COMETS_KEY } from "../functions/lib/mpc-comets.js";

const bucket = process.argv.includes("--beta") ? "astrolab-beta" : "astrolab";

const r = await fetch("https://www.minorplanetcenter.net/iau/MPCORB/CometEls.txt", { signal: AbortSignal.timeout(60_000) });
if (!r.ok) throw new Error(`MPC answered ${r.status}`);
const comets = parseCometEls(await r.text(), Date.now(), Infinity);
// ~1,000 is normal; far fewer means an error page or a cut-off download — keep the old copy.
if (comets.length < 500) throw new Error(`only ${comets.length} comets parsed; not uploading`);

const dir = mkdtempSync(join(tmpdir(), "astrolab-comets-"));
const file = join(dir, "comets.json");
writeFileSync(file, JSON.stringify({ fetched: new Date().toISOString(), count: comets.length, comets }));
try {
  execFileSync("npx", ["--yes", "wrangler@latest", "r2", "object", "put", `${bucket}/${COMETS_KEY}`,
    "--file", file, "--content-type", "application/json", "--remote"], { stdio: "inherit", shell: process.platform === "win32" });
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${comets.length} comets → ${bucket}/${COMETS_KEY}`);
