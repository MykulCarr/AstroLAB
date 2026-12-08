#!/usr/bin/env node
/**
 * beta-copy-data — copy live's seeded data into beta's own R2 bucket, by hand.
 *
 *   npm run beta:data        (= node tools/beta-copy-data.mjs)
 *
 * WHY: beta binds its own bucket (`astrolab-beta`, see wrangler.toml) and, by
 * design, no cron or seeder ever writes to it. So everything the "Seed caches"
 * workflow keeps fresh on live — the launch snapshot, fireball/eyewitness/meteor
 * archives, What's New, the sky calendar, tonight's digest — sits frozen or
 * empty on beta, and beta's front page can't be compared with live's. Run this
 * right before a comparison and beta shows the same data as live.
 *
 * Safe by construction: it reads `astrolab` and writes only `astrolab-beta`,
 * calls no outside API, and sends nothing. The list below is an allowlist of
 * public, derived data only — never Observatory media, captures, visitor
 * feedback (`feedback/`) or the alert log, which stay where they are.
 *
 * Auth: wrangler's own sign-in (`npx wrangler login` if it has expired).
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FROM = "astrolab";
const TO = "astrolab-beta";
const year = new Date().getUTCFullYear();
const KEYS = [
  "cache/launches-upcoming.json",
  "cache/launches-recent.json",
  "cache/launch-agencies.json",
  `cache/ical-${year}.ics`,
  `cache/ical-${year + 1}.ics`,
  "cache/digest.json",
  "history/feed.json",
  "history/fireballs.json",
  "history/skyfalls.json",
  "history/skyfalls-latest.json",
  "history/meteors.json",
];

// shell:true only so Windows finds npx.cmd; every argument is a fixed string from above.
const wrangler = (args) =>
  spawnSync(`npx --yes wrangler@latest r2 object ${args}`, { shell: true, encoding: "utf8" });

const dir = mkdtempSync(join(tmpdir(), "astrolab-beta-data-"));
let copied = 0, missing = 0, failed = 0;
try {
  for (const [i, key] of KEYS.entries()) {
    const file = join(dir, key.replace(/\//g, "_"));
    const step = `[${i + 1}/${KEYS.length}] ${key}`;
    const got = wrangler(`get "${FROM}/${key}" --remote --file "${file}"`);
    if (got.status !== 0) {
      // Next year's calendar, say, may not be seeded on live yet — not an error.
      const absent = /not found|does not exist|404/i.test(got.stderr + got.stdout);
      console.log(`${step}  ${absent ? "not on live, skipped" : "READ FAILED"}`);
      if (absent) missing++; else { failed++; console.error(got.stderr.trim().split("\n").slice(-3).join("\n")); }
      continue;
    }
    const type = key.endsWith(".ics") ? "text/calendar" : "application/json";
    const put = wrangler(`put "${TO}/${key}" --remote --file "${file}" --content-type "${type}"`);
    if (put.status !== 0) {
      failed++;
      console.log(`${step}  WRITE FAILED`);
      console.error(put.stderr.trim().split("\n").slice(-3).join("\n"));
      continue;
    }
    copied++;
    console.log(`${step}  copied`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`\n${copied} copied, ${missing} not on live, ${failed} failed → ${TO}`);
process.exit(failed ? 1 : 0);
