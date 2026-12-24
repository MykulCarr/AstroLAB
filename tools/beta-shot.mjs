#!/usr/bin/env node
/* Screenshot a beta page at phone, tablet (sideways) and desktop size, and report script errors.
   ---------------------------------------------------------------------------
   beta.astrolaboratory.net sits behind Cloudflare Access. A service token (Zero Trust →
   Access → Service Auth) gets a machine past it; its id/secret live in
   ~/.secrets/astrolab/beta-access.json ({"id": "...", "secret": "..."}), never in the repo.

   Headless Chrome can't add headers from the command line, so this drives it over the
   DevTools protocol (Node's built-in WebSocket — no packages). The token is attached
   ONLY to requests for the beta host (Fetch domain, URL pattern): setting it as a global
   extra header would also send the secret to every third party the page calls.

     node tools/beta-shot.mjs /comets              → shots in <temp>/astrolab-beta-shots/
     (Git Bash on Windows rewrites "/comets" into a file path: run with MSYS_NO_PATHCONV=1)
     node tools/beta-shot.mjs /comets --out <dir>  → somewhere else
     node tools/beta-shot.mjs /comets --local      → http://127.0.0.1:8788 (wrangler pages dev), no token
     node tools/beta-shot.mjs /comets --live       → the public site (after a deploy), no token
     node tools/beta-shot.mjs --widths / /sky …    → just each page's content width (fast; --at 1920 for another screen)
     node tools/beta-shot.mjs /comets --click "#cmEnlarge" [--click …]  → press things first, in order
     node tools/beta-shot.mjs / --owner            → as the owner sees it (Observatory/Telescope in the menu)
   Prints each PNG path, and every console error / uncaught exception on the page.
   Shots go to the temp folder, NOT the repo: `wrangler pages deploy .` uploads the
   working directory whatever .gitignore says, so a shot saved here would go public. */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const paths = args.filter((a) => a.startsWith("/"));
const path = paths[0] || "/";
const widthsOnly = args.includes("--widths");   // no shots: each page's content width at 1440 px
const local = args.includes("--local");
const live = args.includes("--live");   // the public site: no token needed, none sent
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : join(tmpdir(), "astrolab-beta-shots");
const BASE = local ? "http://127.0.0.1:8788" : live ? "https://astrolaboratory.net" : "https://beta.astrolaboratory.net";
// The tablet is an iPad held sideways, minus the browser bar: short and wide, with no mouse.
const SIZES = [["phone", 390, 844, true], ["tablet", 1180, 750, true], ["desktop", 1440, 900, false]];

const CHROMES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const chrome = CHROMES.find((p) => existsSync(p));
if (!chrome) { console.error("No Chrome or Edge found."); process.exit(1); }

let token = null;
if (!local && !live) {
  const f = join(homedir(), ".secrets", "astrolab", "beta-access.json");
  if (!existsSync(f)) { console.error(`Missing ${f} — see the header of this file.`); process.exit(1); }
  token = JSON.parse(readFileSync(f, "utf8"));
  if (!token.id || !token.secret) { console.error(`${f} needs "id" and "secret".`); process.exit(1); }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = 9333 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), "beta-shot-"));
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });

async function cdpTarget() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error("Chrome's debugging port never came up");
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const waiting = new Map(), handlers = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
    else if (msg.method) (handlers.get(msg.method) || []).forEach((f) => f(msg.params));
  };
  const send = (method, params = {}) => new Promise((res) => { const n = ++id; waiting.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  const on = (method, f) => handlers.set(method, [...(handlers.get(method) || []), f]);
  return new Promise((res, rej) => { ws.onopen = () => res({ send, on, ws }); ws.onerror = rej; });
}

try {
  const { send, on, ws } = await connect(await cdpTarget());
  const problems = [];
  on("Runtime.exceptionThrown", (p) => problems.push(`exception: ${p.exceptionDetails?.exception?.description || p.exceptionDetails?.text}`));
  on("Runtime.consoleAPICalled", (p) => { if (p.type === "error") problems.push(`console.error: ${p.args.map((a) => a.value ?? a.description).join(" ")}`); });
  on("Log.entryAdded", (p) => { if (p.entry.level === "error") problems.push(`${p.entry.source}: ${p.entry.text} ${p.entry.url || ""}`); });
  await send("Runtime.enable"); await send("Log.enable"); await send("Page.enable");
  // --owner: the cookie the Observatory unlock sets, so the menu shows the owner pages.
  // It only changes the menu; the pages themselves still need the real key.
  if (args.includes("--owner")) await send("Network.setCookie", { name: "astrolab_private", value: "1", url: BASE });
  if (token) {
    on("Fetch.requestPaused", (p) => send("Fetch.continueRequest", {
      requestId: p.requestId,
      headers: [...Object.entries(p.request.headers).map(([name, value]) => ({ name, value })),
        { name: "CF-Access-Client-Id", value: token.id }, { name: "CF-Access-Client-Secret", value: token.secret }],
    }));
    await send("Fetch.enable", { patterns: [{ urlPattern: "https://beta.astrolaboratory.net/*" }] });
  }
  if (widthsOnly) {
    const at = args.includes("--at") ? Number(args[args.indexOf("--at") + 1]) : 1440;
    await send("Emulation.setDeviceMetricsOverride", { width: at, height: 1000, deviceScaleFactor: 1, mobile: false });
    for (const p of paths) {
      const loaded = new Promise((r) => on("Page.loadEventFired", r));
      await send("Page.navigate", { url: BASE + p });
      await Promise.race([loaded, sleep(15000)]);
      await sleep(1200);
      const { result } = await send("Runtime.evaluate", { returnByValue: true, expression:
        "(() => { const m = document.querySelector('main'); if (!m) return 'no <main>'; const r = m.getBoundingClientRect(); const kids = [...m.children].filter((k) => k.offsetHeight > 40).map((k) => Math.round(k.getBoundingClientRect().width)); return Math.round(r.width) + 'px · ' + m.className + ' · sections ' + [...new Set(kids)].join('/'); })()" });
      console.log(`${p.padEnd(16)} ${result.result?.value ?? result.value}`);
    }
  } else {
  mkdirSync(out, { recursive: true });
  const name = (path.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "home");
  for (const [label, w, h, mobile] of SIZES) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    const loaded = new Promise((r) => on("Page.loadEventFired", r));
    await send("Page.navigate", { url: BASE + path });
    await Promise.race([loaded, sleep(20000)]);
    await sleep(3500);   // live data, fonts, the sky chart
    // --click "<css selector>": press something first (a pop-up, a tab) and shoot the result.
    // Several --click flags run in order (open a pop-up, then press something inside it).
    for (let i = 0; i < args.length; i++) {
      if (args[i] !== "--click") continue;
      await send("Runtime.evaluate", { expression: `document.querySelector(${JSON.stringify(args[i + 1])})?.click()` });
      await sleep(2000);
    }
    // --eval "<js expression>": print what it returns (after any clicks) — for checks a picture can't show.
    if (args.includes("--eval")) {
      const { result: ev } = await send("Runtime.evaluate", { expression: args[args.indexOf("--eval") + 1], returnByValue: true, awaitPromise: true });
      console.log(`${label} eval → ${JSON.stringify(ev.result?.value ?? ev.result?.description ?? ev)}`);
    }
    // Chrome's own measure of the whole page (scrollHeight misses pages whose body scrolls).
    const { result: lm } = await send("Page.getLayoutMetrics");
    const full = Math.min(8000, Math.max(h, Math.ceil(lm.cssContentSize?.height || lm.contentSize?.height || h)));
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: full, deviceScaleFactor: 1, mobile });
    await sleep(500);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const file = join(out, `${name}-${label}.png`);
    writeFileSync(file, Buffer.from(shot.result.data, "base64"));
    // How wide the page's content column is — pages should agree (see the width check).
    const { result: mw } = await send("Runtime.evaluate", { expression: "Math.round(document.querySelector('main')?.getBoundingClientRect().width || 0)", returnByValue: true });
    console.log(`${label} ${w}×${full}: ${file} · main ${mw.result?.value ?? mw.value}px wide`);
  }
  }
  console.log(problems.length ? `\n${problems.length} problem(s) on the page:\n  ${[...new Set(problems)].join("\n  ")}` : "\nNo script errors.");
  ws.close();
} catch (e) {
  console.error("beta-shot failed:", e.message);
  process.exitCode = 1;
} finally {
  proc.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold a file */ }
}
