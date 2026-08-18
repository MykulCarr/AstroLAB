/* Check the CSP in _headers against every external resource the site actually
   loads. Anchor hrefs are ignored on purpose — CSP does not govern navigation,
   only resource loads (script/style/img/media/font/fetch). */
import { readFileSync, readdirSync } from "node:fs";

const root = process.cwd();
const headers = readFileSync(`${root}/_headers`, "utf8");
const csp = headers.match(/Content-Security-Policy:\s*(.+)/)[1];

const directives = Object.fromEntries(
  csp.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const [name, ...vals] = d.split(/\s+/);
    return [name, vals];
  }),
);

const files = [
  ...readdirSync(root).filter((f) => f.endsWith(".html")).map((f) => [`${root}/${f}`, f]),
  ...readdirSync(`${root}/assets`).filter((f) => f.endsWith(".js")).map((f) => [`${root}/assets/${f}`, `assets/${f}`]),
];

// [directive, regex capturing a URL] — each pattern targets a real resource load.
const PATTERNS = [
  ["script-src", /<script[^>]+src=["']([^"']+)["']/gi],
  ["style-src", /<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi],
  ["style-src", /<link[^>]+href=["']([^"']+\.css[^"']*)["']/gi],
  ["img-src", /<img[^>]+src=["']([^"']+)["']/gi],
  ["img-src", /src=["'](https:\/\/[^"'${]+\.(?:jpg|jpeg|png|gif|webp|svg)[^"']*)["']/gi],
  ["media-src", /<source[^>]+src=["']([^"']+)["']/gi],
  ["media-src", /<video[^>]+src=["']([^"']+)["']/gi],
  ["media-src", /<audio[^>]+src=["']([^"']+)["']/gi],
  ["img-src", /poster=["']([^"']+)["']/gi],
  ["connect-src", /fetch\(\s*[`"']([^`"']+)/gi],
  ["connect-src", /(?:const|let|var)\s+[A-Z_]+\s*=\s*["'](https:\/\/[^"']+)["']/g],
  ["connect-src", /datapath:\s*["']([^"']+)["']/gi],
];

function allowed(directive, host) {
  const list = directives[directive] || directives["default-src"] || [];
  if (list.includes("https:") || list.includes("*")) return true;
  return list.some((v) => {
    if (!v.startsWith("http")) return false;
    try { return new URL(v).host === host; } catch { return false; }
  });
}

const problems = [];
const seen = new Set();

for (const [abs, rel] of files) {
  const text = readFileSync(abs, "utf8");
  for (const [directive, re] of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const raw = m[1];
      if (!raw.startsWith("https://")) continue;      // relative = 'self'
      if (raw.includes("${")) continue;               // template, host is still literal below
      let host;
      try { host = new URL(raw).host; } catch { continue; }
      const key = `${directive}|${host}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!allowed(directive, host)) problems.push({ directive, host, rel, raw: raw.slice(0, 90) });
    }
  }
}

console.log("CSP directives parsed:");
for (const [k, v] of Object.entries(directives)) console.log(`  ${k}: ${v.join(" ") || "(none)"}`);

console.log(`\nexternal resource loads checked: ${seen.size}`);
for (const k of [...seen].sort()) console.log(`  ok   ${k.replace("|", "  ")}`);

if (problems.length) {
  console.log(`\n${problems.length} WOULD BE BLOCKED:`);
  for (const p of problems) console.log(`  ${p.directive}  ${p.host}\n      ${p.rel}: ${p.raw}`);
} else {
  console.log("\nnothing the site loads would be blocked");
}
process.exit(problems.length ? 1 : 0);
