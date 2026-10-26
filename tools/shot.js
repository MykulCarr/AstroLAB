/* Screenshot a URL at a real device viewport.
   ------------------------------------------
   `chrome --headless --window-size=390,844 --screenshot` does NOT give a 390px
   layout viewport — it crops a desktop-width render, which looks exactly like
   broken mobile CSS and sent me chasing an overflow bug that did not exist.
   Emulation.setDeviceMetricsOverride via the DevTools Protocol is the only way
   to get a truthful mobile render.

   Node 22+ has a built-in WebSocket, so this needs no dependency.

   Usage:
     node tools/shot.js <url> [out.png] [width] [height]
     node tools/shot.js https://example.com shot.png 390 844
   Add --full for the whole scrollable page instead of just the viewport. */

const { spawn } = require("child_process");
const fs = require("fs");

const FULL = process.argv.includes("--full");
// --eval "<js>" runs in the page just before the shot — e.g. to focus a control
// whose :focus state is the thing being checked.
const evalIdx = process.argv.indexOf("--eval");
const EVAL = evalIdx > -1 ? process.argv[evalIdx + 1] : null;
// Guard on evalIdx > -1: without it, evalIdx + 1 === 0 strips argv[0] and
// shifts every positional argument by one.
// --wait <ms> holds the shot after --eval, for animations that take a while to finish.
const waitIdx = process.argv.indexOf("--wait");
const WAIT = waitIdx > -1 ? Number(process.argv[waitIdx + 1]) : 300;
const drop = [...(evalIdx > -1 ? [evalIdx, evalIdx + 1] : []), ...(waitIdx > -1 ? [waitIdx, waitIdx + 1] : [])];
const args = process.argv.filter((a, i) => a !== "--full" && !drop.includes(i));
const [, , URL_ARG, OUT = "shot.png", W = "390", H = "844"] = args;
if (!URL_ARG) { console.error("usage: node tools/shot.js <url> [out.png] [width] [height]"); process.exit(1); }

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find((p) => fs.existsSync(p));
if (!CHROME) { console.error("No Chrome found."); process.exit(1); }

const PORT = 9333 + (process.pid % 400);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const chrome = spawn(CHROME, [
    "--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${require("os").tmpdir()}/astrolab-shot-${process.pid}`,
    "about:blank",
  ], { stdio: "ignore" });

  let page;
  for (let i = 0; i < 40 && !page; i++) {
    await wait(250);
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" });
      if (r.ok) page = await r.json();
    } catch { /* not up yet */ }
  }
  if (!page) { chrome.kill(); throw new Error("Chrome did not expose a debugging endpoint"); }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  const loaded = new Promise((resolve) => {
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) {
        const { resolve: res, reject } = pending.get(m.id);
        pending.delete(m.id);
        m.error ? reject(new Error(m.error.message)) : res(m.result);
      }
      if (m.method === "Page.loadEventFired") resolve();
    });
  });
  await new Promise((r) => ws.addEventListener("open", r));

  await send("Page.enable");
  // Without this, headless never treats the page as focused, so :focus rules
  // never apply and a working skip link looks broken.
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => {});
  await send("Emulation.setDeviceMetricsOverride", {
    width: Number(W), height: Number(H),
    deviceScaleFactor: 2, mobile: true,
  });
  await send("Page.navigate", { url: URL_ARG });
  await Promise.race([loaded, wait(15000)]);
  await wait(3500);   // let client-rendered panels settle

  // Report the layout the page actually got, so a wrong viewport is obvious.
  const { result } = await send("Runtime.evaluate", {
    expression: "JSON.stringify({vw:innerWidth, sw:document.documentElement.scrollWidth, burger:!!document.querySelector('.astro-burger') && getComputedStyle(document.querySelector('.astro-burger')).display})",
    returnByValue: true,
  });
  const info = JSON.parse(result.value);
  console.log(`viewport ${info.vw}px · document width ${info.sw}px · burger display: ${info.burger}`);
  if (info.sw > info.vw + 1) console.log(`  ⚠ horizontal overflow: ${info.sw - info.vw}px wider than the viewport`);

  // Viewport-only by default: --full on a long page produces a 57,000px image
  // that is useless to look at.
  if (EVAL) { await send("Runtime.evaluate", { expression: EVAL }); await wait(WAIT); }

  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: FULL });
  fs.writeFileSync(OUT, Buffer.from(shot.data, "base64"));
  console.log(`wrote ${OUT}`);

  ws.close(); chrome.kill();
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
