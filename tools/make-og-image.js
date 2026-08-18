/* Render tools/og-card.html to brand/astrolab-og.png at 1200x630.
   Uses headless Chrome, which is already on this machine — no image library,
   no new dependency. Run from the project root:  node tools/make-og-image.js */
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const CANDIDATES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const chrome = CANDIDATES.find((p) => fs.existsSync(p));
if (!chrome) { console.error("No Chrome found. Edit CANDIDATES in this file."); process.exit(1); }

const src = path.resolve("tools/og-card.html");
const out = path.resolve("brand/astrolab-og.png");

execFileSync(chrome, [
  "--headless", "--disable-gpu", "--hide-scrollbars",
  "--window-size=1200,630",
  `--screenshot=${out}`,
  `file:///${src.split(path.sep).join("/")}`,
], { stdio: "inherit" });

const b = fs.readFileSync(out);
console.log(`brand/astrolab-og.png  ${b.readUInt32BE(16)}x${b.readUInt32BE(20)}  ${(b.length / 1024).toFixed(0)} KB`);
