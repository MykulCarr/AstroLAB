/* Space Weather refresh-timer test.
   ---------------------------------
   Guards the visibility gating in assets/spaceweather.js. That code exists to
   stop a background tab pulling 16 Helioviewer frames every 5 minutes, and it
   is easy to regress by accident — adding a loader back into `refreshAll`, or
   dropping the `lastLive`/`lastNeo` staleness check, breaks it silently and the
   page still looks fine. This asserts the behaviour instead.

   Playwright's virtual clock does the 5- and 30-minute waits instantly, and
   every upstream call is stubbed, so nothing here touches a real API.

   Run from a scratch dir, so nothing is installed into the project (that would
   put node_modules into `wrangler pages deploy .` — see eslint.config.mjs):
     mkdir /tmp/swtest && cd /tmp/swtest && npm i playwright-core
     python -m http.server 8899 --bind 127.0.0.1 --directory <repo> &
     node <repo>/docs/sw-refresh-test.mjs        # cwd must be the scratch dir
   Set CHROME to override the browser path. Exits non-zero if any check fails. */
import { createRequire } from "node:module";

/* Resolve playwright-core from the *working* directory, not from this file.
   Node looks for bare imports next to the importing module and walks up, which
   would mean a node_modules inside the repo — the one thing the deploy can't
   have. Requiring from cwd lets the dependency live in the scratch dir. */
const { chromium } = createRequire(process.cwd() + "/")("playwright-core");

const BASE = process.env.BASE || "http://127.0.0.1:8899";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const counts = { neo: 0, swpc: 0 };
const failures = [];
const check = (label, ok, detail) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`);
  if (!ok) failures.push(label);
};

/* Both the page under test and the second (starts-hidden) page need the same
   stubs and the same handle on visibilityState, which is not otherwise
   settable from a test. */
const drive = async (page) => {
  await page.addInitScript(() => {
    window.__vis = window.__startHidden ? "hidden" : "visible";
    Object.defineProperty(document, "visibilityState", { get: () => window.__vis, configurable: true });
    Object.defineProperty(document, "hidden", { get: () => window.__vis === "hidden", configurable: true });
  });
  await page.route("**/*", async (route) => {
    const u = route.request().url();
    if (u.includes("/api/neo")) {
      counts.neo++;
      return route.fulfill({ contentType: "application/json", body: JSON.stringify({ fields: ["des", "cd", "dist", "v_rel", "h"], data: [] }) });
    }
    if (u.includes("services.swpc.noaa.gov")) { counts.swpc++; return route.fulfill({ contentType: "application/json", body: "[]" }); }
    if (u.startsWith(BASE)) return route.continue();
    return route.fulfill({ status: 200, body: "" });   // any other third party
  });
};

const setVis = (page, v) => page.evaluate((val) => {
  window.__vis = val;
  document.dispatchEvent(new Event("visibilitychange"));
}, v);

const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext();
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));

await drive(page);
await page.clock.install();
await page.goto(`${BASE}/spaceweather.html`, { waitUntil: "load" });
await page.waitForTimeout(600);

let m = { ...counts };
const since = () => { const d = { neo: counts.neo - m.neo, swpc: counts.swpc - m.swpc }; m = { ...counts }; return d; };
check("initial load fetches both", counts.neo > 0 && counts.swpc > 0, `neo=${counts.neo} swpc=${counts.swpc}`);
since();

await page.clock.fastForward("05:00"); await page.waitForTimeout(400);
let d = since();
check("+5 min refreshes live panels only", d.swpc > 0 && d.neo === 0, `neo=+${d.neo} swpc=+${d.swpc}`);

await page.clock.fastForward("25:00"); await page.waitForTimeout(400);
d = since();
check("+30 min refreshes NEO", d.neo > 0, `neo=+${d.neo}`);

await setVis(page, "hidden");
await page.clock.fastForward("01:00:00"); await page.waitForTimeout(400);
d = since();
check("hidden for 60 min fetches nothing", d.neo === 0 && d.swpc === 0, `neo=+${d.neo} swpc=+${d.swpc}`);

await setVis(page, "visible"); await page.waitForTimeout(400);
d = since();
check("reveal refills both (stale)", d.neo > 0 && d.swpc > 0, `neo=+${d.neo} swpc=+${d.swpc}`);

for (let i = 0; i < 5; i++) { await setVis(page, "hidden"); await setVis(page, "visible"); }
await page.waitForTimeout(400);
d = since();
check("rapid alt-tab refetches nothing", d.neo === 0 && d.swpc === 0, `neo=+${d.neo} swpc=+${d.swpc}`);

/* The case a bare visibility check gets wrong: opened in a background tab, the
   initial refresh no-ops, so nothing must load until the tab is first shown —
   and then everything must. */
const p2 = await ctx.newPage();
await p2.addInitScript(() => { window.__startHidden = true; });
await drive(p2);
await p2.goto(`${BASE}/spaceweather.html`, { waitUntil: "load" });
await p2.waitForTimeout(600);
d = since();
check("page opened hidden fetches nothing", d.neo === 0 && d.swpc === 0, `neo=+${d.neo} swpc=+${d.swpc}`);

await setVis(p2, "visible"); await p2.waitForTimeout(600);
d = since();
check("...and fills on first reveal", d.neo > 0 && d.swpc > 0, `neo=+${d.neo} swpc=+${d.swpc}`);

check("no page errors", errs.length === 0, errs.join("; "));
await browser.close();

console.log(failures.length ? `\n${failures.length} FAILED` : "\nall checks passed");
process.exit(failures.length ? 1 : 0);
