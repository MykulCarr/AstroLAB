/* Unit tests for the two security helpers in functions/lib/.
   Run from the project root:  node tools/test-security.mjs

   Kept rather than discarded after the change that prompted them, because both
   caught real bugs when first written: the CORS check compared URL.host, which
   omits the scheme, so an http:// version of the site's own origin was handed
   an allowance — a protocol downgrade. */

import { corsHeaders, allowOrigin } from "../functions/lib/cors.js";
import { requireAdmin, secretEquals, bearer } from "../functions/lib/admin-auth.js";

let fail = 0;
const check = (desc, got, want) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${desc}${ok ? "" : `  (got ${JSON.stringify(got)}, want ${JSON.stringify(want)})`}`);
};

// ---------------------------------------------------------------- CORS ----
console.log("CORS policy — functions/lib/cors.js");

const withOrigin = (url, origin) => new Request(url, origin ? { headers: { Origin: origin } } : {});
const SITE = "https://astrolaboratory.net/api/fireball";

const corsCases = [
  ["same-origin page fetch (no Origin header)", withOrigin(SITE), {}, null],
  ["the site calling itself", withOrigin(SITE, "https://astrolaboratory.net"), {}, "https://astrolaboratory.net"],
  // Previews stay on *.pages.dev even after the custom domain is attached.
  ["a preview deployment calling itself", withOrigin("https://abc.astrolab-bud.pages.dev/api/neo", "https://abc.astrolab-bud.pages.dev"), {}, "https://abc.astrolab-bud.pages.dev"],
  ["a future custom domain calling itself", withOrigin("https://astrolab.example/api/neo", "https://astrolab.example"), {}, "https://astrolab.example"],
  ["someone else's site hotlinking the API", withOrigin(SITE, "https://evil.example"), {}, null],
  ["a lookalike domain", withOrigin(SITE, "https://astrolaboratory.net.evil.example"), {}, null],
  ["http downgrade of our own host", withOrigin(SITE, "http://astrolaboratory.net"), {}, null],
  ["local development", withOrigin(SITE, "http://localhost:8788"), {}, "http://localhost:8788"],
  ["127.0.0.1 development", withOrigin(SITE, "http://127.0.0.1:3000"), {}, "http://127.0.0.1:3000"],
  ["configured SITE_ORIGIN, API on another host", withOrigin("https://api.astrolab.example/api/neo", "https://astrolab.example"), { SITE_ORIGIN: "https://astrolab.example" }, "https://astrolab.example"],
  ["SITE_ORIGIN set but another origin asks", withOrigin(SITE, "https://evil.example"), { SITE_ORIGIN: "https://astrolab.example" }, null],
  ["garbage Origin header", withOrigin(SITE, "not-a-url"), {}, null],
  ["null Origin (sandboxed iframe)", withOrigin(SITE, "null"), {}, null],
];
for (const [desc, request, env, want] of corsCases) check(desc, allowOrigin(request, env), want);

const missingVary = corsCases.filter(([, r, e]) => corsHeaders(r, e).vary !== "Origin");
check("every response carries vary: Origin", missingVary.length, 0);

// --------------------------------------------------------- admin token ----
console.log("\nAdmin token — functions/lib/admin-auth.js");

const auth = (value) => new Request("https://x.test/api/storage", value ? { headers: { Authorization: value } } : {});

check("identical secrets match", await secretEquals("s3cret", "s3cret"), true);
check("different secrets reject", await secretEquals("s3cret", "s3crev"), false);
check("prefix of the real token rejects", await secretEquals("s3cre", "s3cret"), false);
check("longer guess rejects", await secretEquals("s3cretX", "s3cret"), false);
check("empty guess rejects", await secretEquals("", "s3cret"), false);
check("unicode handled", await secretEquals("pä§§", "pä§§"), true);

check("bearer strips prefix", bearer(auth("Bearer abc")), "abc");
check("bearer is case-insensitive", bearer(auth("bearer abc")), "abc");
check("bearer tolerates a raw token", bearer(auth("abc")), "abc");
check("bearer with no header", bearer(auth(null)), "");

const env = { ADMIN_TOKEN: "token-for-tests" };
check("correct token allowed", await requireAdmin(auth("Bearer token-for-tests"), env), null);
check("wrong token denied", (await requireAdmin(auth("Bearer nope"), env))?.status, 401);
check("no header denied", (await requireAdmin(auth(null), env))?.status, 401);
check("unset ADMIN_TOKEN denies everyone", (await requireAdmin(auth("Bearer anything"), {}))?.status, 401);

// The whole point: a near-miss must not be cheaper to reject than a far-miss.
const target = "A".repeat(64);
const timeIt = async (guess) => {
  const runs = 400;
  const started = performance.now();
  for (let i = 0; i < runs; i++) await secretEquals(guess, target);
  return (performance.now() - started) / runs;
};
// Warm up first: whichever guess ran first used to look slower, and the check failed now and then.
for (let i = 0; i < 5; i++) await timeIt("warm-up");
const near = await timeIt("A".repeat(63) + "B");
const far = await timeIt("B".repeat(64));
const skew = Math.abs(near - far) / Math.max(near, far);
console.log(`\ntiming  near-miss ${near.toFixed(4)}ms  far-miss ${far.toFixed(4)}ms  skew ${(skew * 100).toFixed(1)}%`);
// Generous threshold: at ~0.02ms per call the noise floor is GC and JIT, not
// the algorithm — which has no data-dependent branch at all.
check("no usable timing signal between near and far misses", skew < 0.35, true);

console.log(fail ? `\n${fail} FAILURES` : "\nall passed");
process.exit(fail ? 1 : 0);
