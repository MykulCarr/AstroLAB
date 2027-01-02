#!/usr/bin/env node
/* Full check-up of every page on beta, as a phone sees it: speed, weight, script errors, missing files,
   things cut off at the side, and the basics for screen readers. Every tab on a page is opened too.
   ---------------------------------------------------------------------------
   One page at a time in one hidden Chrome, with a short rest after each. Two at once is the most this PC should run
   (it has overheated): start --part 1/2 and --part 2/2, each with its own --out. Results are saved page by page, so a
   second run picks up where the first stopped. Take speed figures from a run on its own; two at once slow each other.

     node tools/site-check.mjs --out <file.jsonl>                 → every page in sitemap.xml, the new pages, every card
     node tools/site-check.mjs --out <file> --slow /sky /launches → just these, on an imitated slow phone (4G, processor 4x slower)
     --desktop  1440 px wide instead of a phone      --again  measure pages already in the file again
     --part 1/2  only the first of every two pages
     --root <folder>  where the page lists are read (the beta workspace, for the cards)
     --report <file.jsonl> [more files]               → sums up a finished file, visits nothing
   Keep the output out of the repo: a deploy uploads the whole folder.
   Beta's sign-in works as in beta-shot.mjs: the token goes only to the beta host and is never printed. */
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2), has = (f) => args.includes(f), val = (f) => (has(f) ? args[args.indexOf(f) + 1] : null);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lines = (f) => (existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);

if (has("--report")) { report(args.filter((a) => a.endsWith(".jsonl")).flatMap(lines)); process.exit(0); }

const out = val("--out"), slow = has("--slow"), desktop = has("--desktop"), root = val("--root") || ".";
if (!out) { console.error("Say where to save: --out <file.jsonl>"); process.exit(1); }
const BASE = "https://beta.astrolaboratory.net";
const named = args.filter((a) => a.startsWith("/") && a !== root && a !== out);
const done = new Set(has("--again") ? [] : lines(out).map((r) => r.path));
const [part, of] = (val("--part") || "1/1").split("/").map(Number);
const pages = (named.length ? named : everyPage()).filter((p, i) => i % of === part - 1 && !done.has(p));

function everyPage() {
  const old = [...readFileSync(join(root, "sitemap.xml"), "utf8").matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  const menu = join(root, "concepts", "menu-cards.json");
  if (!existsSync(menu)) return old;
  const cards = JSON.parse(readFileSync(menu, "utf8"));
  const sections = ["record", "sun-cards", "impact-cards", "planet-cards", "mission-cards"];
  return [...sections.map((s) => `/concepts/${s}`), ...old, ...cards.map((c) => `/concepts/card?id=${c.id}`)];
}

/* ---- runs inside the page ---- */
const WATCH = `(() => { const s = window.__check = { lcp: 0, cls: 0, busy: 0, longest: 0, what: "" };
  const on = (type, f) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true });
  on("largest-contentful-paint", (e) => { s.lcp = e.startTime; s.what = (e.url || e.element?.tagName || "").slice(0, 120); });
  on("layout-shift", (e) => { if (!e.hadRecentInput) s.cls += e.value; });
  on("longtask", (e) => { s.busy += Math.max(0, e.duration - 50); s.longest = Math.max(s.longest, e.duration); }); })()`;
const LOOK = `(() => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const tag = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\\s+/)[0] : "");
  const scrolls = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true; return false; };
  const all = [...document.body.querySelectorAll("*")].filter(seen), uniq = (l) => [...new Set(l)].slice(0, 6);
  const name = (e) => (e.innerText || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.title || e.querySelector("img[alt]:not([alt=''])")?.alt || e.querySelector("svg title")?.textContent || e.textContent || "").trim();
  const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
  const lum = (c) => c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const rgb = (s) => { const m = /^rgba?\\(([^)]+)\\)$/.exec(s); return m ? m[1].split(/[, /]+/).map(Number) : null; };
  // Only text on a plain solid color: over a picture or gradient there is no single answer.
  const faint = (e) => { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.closest("svg,[disabled]")) return false;
    const s = getComputedStyle(e), f = rgb(s.color); if (!f || (f[3] ?? 1) < 1) return false;
    for (let p = e; p; p = p.parentElement) { const q = getComputedStyle(p); if (q.backgroundImage !== "none" || q.opacity < 1) return false;
      const b = rgb(q.backgroundColor); if (!b || (b[3] ?? 1) === 0) continue; if ((b[3] ?? 1) < 1) return false;
      const [x, y] = [lum(f.slice(0, 3)), lum(b.slice(0, 3))].sort((m, n) => n - m), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && s.fontWeight >= 700);
      return (x + 0.05) / (y + 0.05) < (big ? 3 : 4.5); } return false; };
  return {
    sideways: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    cut: uniq(all.filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 2 && r.left < innerWidth && !e.closest("svg") && !scrolls(e); }).map(tag)),
    noName: uniq(all.filter((e) => e.matches("a[href],button") && !e.closest("[aria-hidden=true]") && !name(e)).map(tag)),
    noLabel: uniq(all.filter((e) => e.matches("input:not([type=hidden]),select,textarea") && !e.labels?.length && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && !e.title).map(tag)),
    noAlt: uniq(all.filter((e) => e.matches("img:not([alt])")).map((e) => e.src.slice(-70))),
    broken: uniq(all.filter((e) => e.matches("img") && e.complete && !e.naturalWidth && e.currentSrc).map((e) => e.currentSrc)),
    small: uniq(all.filter((e) => { if (!e.matches("button,select,input,summary,[role=tab]") || getComputedStyle(e).display === "inline") return false; return [e, ...(e.labels || [])].every((x) => { const r = x.getBoundingClientRect(); return r.height < 24 || r.width < 24; }); }).map(tag)),
    faint: uniq(all.filter(faint).map((e) => tag(e) + " " + getComputedStyle(e).color)),
    sameId: uniq(ids.filter((x, i) => x && ids.indexOf(x) !== i)),
    h1: document.querySelectorAll("h1").length, title: document.title, about: !!document.querySelector("meta[name=description]")?.content,
    nodes: document.querySelectorAll("*").length, tabs: [...document.querySelectorAll("[role=tab]")].filter(seen).length,
  }; })()`;

/* ---- the hidden Chrome ---- */
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => existsSync(p));
const token = JSON.parse(readFileSync(join(homedir(), ".secrets", "astrolab", "beta-access.json"), "utf8"));
const profile = mkdtempSync(join(tmpdir(), "site-check-"));
// Chrome picks a free port itself and writes it here. With a random one, two runs side by side once shared a browser.
const port = () => readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=0`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--mute-audio", "about:blank"], { stdio: "ignore" });

async function connect() {
  let url;
  for (let i = 0; i < 50 && !url; i++) {
    try { url = (await (await fetch(`http://127.0.0.1:${port()}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* not up yet */ }
    if (!url) await sleep(200);
  }
  const ws = new WebSocket(url), waiting = new Map(), handlers = {};
  let id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d.result || {}); waiting.delete(d.id); } else handlers[d.method]?.(d.params); };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  // A page stuck in a loop never answers: give up on it after 30 seconds instead of running hot.
  const send = (method, params = {}) => new Promise((res) => { const n = ++id, t = setTimeout(() => { waiting.delete(n); res({ stuck: true }); }, 30000); waiting.set(n, (r) => { clearTimeout(t); res(r); }); ws.send(JSON.stringify({ id: n, method, params })); });
  return { send, handlers };
}

try {
  const { send, handlers } = await connect();
  const ask = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
  let now;   // what the page being measured has done so far
  const touch = () => { if (now) now.last = Date.now(); };
  const quiet = async (limit) => { const end = Date.now() + limit; do await sleep(150); while (Date.now() < end && (now.open.size || Date.now() - now.last < 400)); };   // nothing on its way, and nothing new for 0.4 s
  const wrong = (t) => { if (!/analytics\.thegnus|cloudflareinsights/.test(t)) now?.errors.add(t.slice(0, 300)); };
  handlers["Runtime.exceptionThrown"] = (p) => wrong(`script: ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
  handlers["Runtime.consoleAPICalled"] = (p) => { if (p.type === "error") wrong(`console: ${p.args.map((a) => a.value ?? a.description).join(" ")}`); };
  handlers["Log.entryAdded"] = ({ entry }) => { if (entry.level === "error" && entry.source !== "network") wrong(`${entry.source}: ${entry.text}`); };
  handlers["Network.requestWillBeSent"] = ({ requestId, request }) => { touch(); if (!request.url.startsWith("data:")) now?.open.add(requestId); now?.asked.set(requestId, request.url); };
  handlers["Network.responseReceived"] = ({ requestId, type, response }) => { touch(); if (!now || response.url.startsWith("data:")) return; now.files.set(requestId, { url: response.url, type, size: 0, cache: response.headers["cache-control"] || response.headers["Cache-Control"] || "" }); if (response.status >= 400) wrong(`${response.status}: ${response.url}`); };
  handlers["Network.loadingFinished"] = ({ requestId, encodedDataLength }) => { touch(); now?.open.delete(requestId); const f = now?.files.get(requestId); if (f) f.size = encodedDataLength; };
  handlers["Network.loadingFailed"] = ({ requestId, type, errorText, canceled }) => { touch(); now?.open.delete(requestId); if (!canceled && type !== "Ping") wrong(`didn't arrive (${errorText}): ${now?.asked.get(requestId)}`); };
  handlers["Page.loadEventFired"] = () => now?.loaded();
  handlers["Fetch.requestPaused"] = ({ requestId, request }) => send("Fetch.continueRequest", { requestId, headers: [...Object.entries(request.headers).map(([name, value]) => ({ name, value })), { name: "CF-Access-Client-Id", value: token.id }, { name: "CF-Access-Client-Secret", value: token.secret }] });
  for (const d of ["Runtime", "Log", "Page", "Network"]) await send(`${d}.enable`);
  await send("Fetch.enable", { patterns: [{ urlPattern: `${BASE}/*` }] });
  await send("Network.setBlockedURLs", { urls: ["*analytics.thegnus.net*", "*cloudflareinsights.com*"] });   // a check-up isn't a visitor
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: WATCH });
  await send("Emulation.setDeviceMetricsOverride", desktop ? { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false } : { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  if (!desktop) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  if (slow) await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 });
  if (slow) await send("Emulation.setCPUThrottlingRate", { rate: 4 });

  for (const [i, path] of pages.entries()) {
    await send("Network.clearBrowserCache");   // every page is measured as a first visit
    const load = new Promise((r) => { now = { errors: new Set(), files: new Map(), asked: new Map(), open: new Set(), loaded: r, last: Date.now() }; });
    await send("Page.navigate", { url: BASE + path });
    await Promise.race([load, sleep(slow ? 60000 : 20000)]);
    await quiet(slow ? 15000 : 4000);
    const time = await ask(`(() => { const n = performance.getEntriesByType("navigation")[0]; return { ...__check, first: n.responseStart, load: n.loadEventEnd, paint: performance.getEntriesByName("first-contentful-paint")[0]?.startTime }; })()`);
    const files = [...now.files.values()], look = await ask(LOOK), tabs = [];
    const sum = (t) => files.filter((f) => !t || f.type === t).reduce((a, f) => a + f.size, 0), count = (t) => files.filter((f) => f.type === t).length;
    const weight = { all: sum(), files: files.length, scripts: sum("Script"), scriptFiles: count("Script"), pictures: sum("Image"), pictureFiles: count("Image"), data: sum("Fetch") + sum("XHR"),
      heavy: files.sort((a, b) => b.size - a.size).slice(0, 4).map((f) => [f.url.replace(BASE, ""), f.size]), outside: [...new Set(files.map((f) => new URL(f.url).host))].filter((h) => h && !h.endsWith("astrolaboratory.net")) };
    for (let t = 0; t < (look?.tabs || 0) && t < 15; t++) {
      const before = now.errors.size;
      const name = await ask(`(() => { const t = [...document.querySelectorAll("[role=tab]")].filter((e) => e.offsetWidth)[${t}]; t?.click(); return t?.innerText.trim(); })()`);
      await quiet(1500);
      const l = await ask(LOOK);
      tabs.push({ name, errors: now.errors.size - before, ...(l ? Object.fromEntries(["sideways", "cut", "noName", "noLabel", "noAlt", "broken", "small", "faint"].map((k) => [k, l[k]])) : { stuck: true }) });
    }
    const row = { path, mode: `${desktop ? "desktop" : "phone"}${slow ? " slow" : ""}`, time, weight, look, tabs, errors: [...now.errors] };
    appendFileSync(out, JSON.stringify(row) + "\n");
    console.log(`${i + 1}/${pages.length} ${path}  main picture ${Math.round(time?.lcp || 0)} ms, ${(weight.all / 1e6).toFixed(2)} MB, ${weight.files} files, ${tabs.length} tabs, ${row.errors.length} errors`);
    now = null;
    await send("Page.navigate", { url: "about:blank" });
    await sleep(400);   // the rest
  }
} catch (e) {
  console.error("site-check failed:", e.message); process.exitCode = 1;
} finally {
  proc.kill(); await sleep(400);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold a file */ }
}

function report(rows) {
  const mid = (l, q = 0.5) => l.sort((a, b) => a - b)[Math.floor((l.length - 1) * q)];
  const groups = { "New section pages": (p) => /^\/concepts\/(?!card\?)/.test(p), Cards: (p) => p.startsWith("/concepts/card?"), "Older pages": (p) => !p.startsWith("/concepts/") };
  for (const [name, test] of Object.entries(groups)) {
    const g = rows.filter((r) => test(r.path)); if (!g.length) continue;
    const line = (label, f, unit = "") => console.log(`  ${label.padEnd(26)} middle ${f === undefined ? "" : mid(g.map(f))}${unit}, slowest tenth ${mid(g.map(f), 0.9)}${unit}, worst ${mid(g.map(f), 1)}${unit}`);
    console.log(`\n${name}: ${g.length} pages (${g[0].mode})`);
    line("main content shows", (r) => Math.round(r.time?.lcp || 0), " ms"); line("finished loading", (r) => Math.round(r.time?.load || 0), " ms");
    line("blocked from taps", (r) => Math.round(r.time?.busy || 0), " ms"); line("jumping about (CLS)", (r) => +(r.time?.cls || 0).toFixed(3));
    line("size", (r) => +(r.weight.all / 1e6).toFixed(2), " MB"); line("files", (r) => r.weight.files); line("script files", (r) => r.weight.scriptFiles);
  }
  const say = (head, find) => { const hit = new Map(); for (const r of rows) for (const x of new Set(find(r))) hit.set(x, [...(hit.get(x) || []), r.path]); console.log(`\n${head}: ${hit.size || "none"}`); for (const [x, p] of [...hit].sort((a, b) => b[1].length - a[1].length).slice(0, 25)) console.log(`  ${x}  ← ${p.length} page(s): ${p.slice(0, 3).join(" ")}`); };
  const both = (k) => (r) => [r.look, ...r.tabs].flatMap((l) => l?.[k] || []);
  say("Errors and missing files", (r) => r.errors); say("Pictures that didn't load", both("broken"));
  say("Page scrolls sideways (pixels)", (r) => [r.look, ...r.tabs].map((l) => l?.sideways).filter(Boolean)); say("Cut off at the right edge", both("cut"));
  say("Buttons or links with no name", both("noName")); say("Boxes with no label", both("noLabel")); say("Pictures with no description", both("noAlt"));
  say("Buttons under 24 px", both("small")); say("Text too faint", both("faint")); say("Same id twice", (r) => r.look?.sameId || []);
  say("Headings: not exactly one main one", (r) => (r.look && r.look.h1 !== 1 ? [`${r.look.h1} h1`] : [])); say("No description for search engines", (r) => (r.look && !r.look.about ? ["missing"] : []));
  say("Stuck", (r) => (!r.look || !r.time || r.tabs.some((t) => t.stuck) ? ["didn't answer"] : []));
  say("Heaviest files (over 400 KB)", (r) => r.weight.heavy.filter((h) => h[1] > 4e5).map((h) => `${h[0]} ${(h[1] / 1e6).toFixed(2)} MB`));
  console.log("\nSlowest and heaviest:"); for (const r of [...rows].sort((a, b) => b.weight.all - a.weight.all).slice(0, 12)) console.log(`  ${r.path}  ${(r.weight.all / 1e6).toFixed(2)} MB, main content ${Math.round(r.time?.lcp || 0)} ms, blocked ${Math.round(r.time?.busy || 0)} ms`);
}
