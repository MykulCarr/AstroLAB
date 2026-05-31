#!/usr/bin/env node
/* ============================================================
   AstroLAB — folder watcher
   Watches a folder (e.g. your iCap / AutoStakkert / RegiStax export
   folder) and auto-uploads new finished stills/clips to the
   Observatory. Zero dependencies.

   Usage:
     TOKEN=yourpassphrase node nexlab-watch.js "C:\path\to\exports"

   Config (env):
     WATCH_DIR    folder to watch (or pass as the first argument)
     TOKEN        your upload passphrase            (required)
     SITE         site base URL   (default https://astrolab-bud.pages.dev)
     TYPE         default object type planet|lunar|dso|solar  (default planet)
     CAMERA       default camera   (default "NexImage 20")
     TELESCOPE    default scope    (default "NexStar 8SE")
     PROCESSING   default note     (default "Stacked in AutoStakkert!3 + RegiStax 6")
     UPLOAD_EXISTING=1  also upload files already in the folder at start
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");

const CFG = {
  dir: process.env.WATCH_DIR || process.argv[2],
  site: (process.env.SITE || "https://astrolab-bud.pages.dev").replace(/\/+$/, ""),
  token: process.env.TOKEN || "",
  type: process.env.TYPE || "planet",
  camera: process.env.CAMERA || "NexImage 20",
  telescope: process.env.TELESCOPE || "NexStar 8SE",
  processing: process.env.PROCESSING || "Stacked in AutoStakkert!3 + RegiStax 6",
  uploadExisting: process.env.UPLOAD_EXISTING === "1"
};

const WEB = /\.(jpe?g|png|mp4|webm)$/i;
const SKIP = /\.(tiff?|ser|avi|fits?)$/i;

if (!CFG.dir || !CFG.token) {
  console.error('Usage: TOKEN=yourpassphrase node nexlab-watch.js "C:\\path\\to\\exports"');
  process.exit(1);
}
if (!fs.existsSync(CFG.dir)) { console.error("Folder not found:", CFG.dir); process.exit(1); }
if (typeof fetch !== "function") { console.error("Node 18+ required (needs built-in fetch)."); process.exit(1); }

const seen = new Set();
if (!CFG.uploadExisting) for (const f of fs.readdirSync(CFG.dir)) seen.add(f);

console.log(`\n👀 AstroLAB watcher`);
console.log(`   Folder:  ${CFG.dir}`);
console.log(`   Upload:  ${CFG.site}  (type: ${CFG.type}, camera: ${CFG.camera})`);
console.log(`   New .jpg/.png/.mp4/.webm files upload automatically. Ctrl+C to stop.\n`);

const pending = new Map();
function consider(name) {
  if (seen.has(name)) return;
  if (SKIP.test(name)) { seen.add(name); console.log(`⏭  ${name} — not web-friendly; export to PNG/JPG/MP4 to include it.`); return; }
  if (!WEB.test(name)) return;
  clearTimeout(pending.get(name));
  pending.set(name, setTimeout(() => waitStable(name), 1500));
}

function waitStable(name, last = -1) {
  const fp = path.join(CFG.dir, name);
  let size;
  try { size = fs.statSync(fp).size; } catch { return; }
  if (size === 0 || size !== last) return void setTimeout(() => waitStable(name, size), 800);
  seen.add(name);
  upload(name, fp);
}

async function upload(name, fp) {
  try {
    const buf = fs.readFileSync(fp);
    const ext = path.extname(name).slice(1).toLowerCase();
    const mime = ext === "png" ? "image/png" : ext === "mp4" ? "video/mp4" : ext === "webm" ? "video/webm" : "image/jpeg";
    const media = /mp4|webm/.test(ext) ? "video" : "image";
    const title = path.basename(name, path.extname(name)).replace(/[-_]+/g, " ").trim();
    const fd = new FormData();
    fd.append("file", new Blob([buf], { type: mime }), name);
    fd.append("meta", JSON.stringify({
      title, target: title, type: CFG.type, media,
      captureDate: new Date().toISOString().slice(0, 10),
      telescope: CFG.telescope, camera: CFG.camera, processing: CFG.processing,
      tags: ["auto-upload"]
    }));
    process.stdout.write(`⬆  ${name} (${(buf.length / 1048576).toFixed(1)} MB)… `);
    if (buf.length > 95 * 1024 * 1024) { console.log("✗ too large for auto-upload (>95 MB)"); return; }
    const r = await fetch(`${CFG.site}/api/upload`, { method: "POST", headers: { Authorization: `Bearer ${CFG.token}` }, body: fd });
    console.log(r.ok ? "✓ uploaded" : `✗ HTTP ${r.status}${r.status === 401 ? " (wrong passphrase — check TOKEN)" : ""}`);
  } catch (e) { console.log("✗", e.message); }
}

fs.watch(CFG.dir, (_evt, name) => { if (name) consider(name); });
// Poll as a backstop for filesystems where fs.watch misses events.
setInterval(() => { try { fs.readdirSync(CFG.dir).forEach(consider); } catch {} }, 5000);
