// Nightly private copy of the card work (the `sketches` branch, the beta-desk
// folder and the card-work folder) to MEOOEM over Tailscale. None of it is on
// GitHub: that repo is public and the cards aren't approved yet.
//   node tools/backup-cards.mjs               make tonight's copy
//   node tools/backup-cards.mjs --check 2     exit 1 if the newest copy is over 2 days old
//   node tools/backup-cards.mjs --shrunk-ok   copy even though half the files are gone
// Each copy is a full dated folder. Files that haven't changed are hard links
// (one file on disk, listed in several folders), so a night costs only what changed.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const HOST = "meooem";
const ROOT = "Backups/astrolab-card-work"; // in the home folder there
const KEEP = 14;
const FOLDERS = { "beta-desk": "C:/TEMP/AstroLAB-beta-desk", "card-work": "C:/TEMP/AstroLAB-card-work" };
const SKIP = new Set([".git", ".wrangler", "__pycache__"]); // rebuilt by their tools
const TAR = "C:/Program Files/Git/usr/bin/tar.exe"; // GNU tar: Windows' own garbles names like "Büntgen"
const LOG = join(homedir(), "astrolab-backup.log");
const BIG = 256 * 1024 * 1024;

// Run a bash script on MEOOEM and return what it prints.
const remote = (script, input = "") =>
  execFileSync("ssh", ["-o", "BatchMode=yes", "-o", "ConnectTimeout=20", HOST, `set -eo pipefail; umask 077; ${script}`],
    { input, maxBuffer: BIG, stdio: ["pipe", "pipe", "inherit"] }).toString();
const git = (...args) => execFileSync("git", ["-C", FOLDERS["beta-desk"], ...args], { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();

// Map of "folder/path" -> "size seconds" for every file here.
function listLocal() {
  const files = new Map();
  const walk = (dir, name) => {
    const entries = readdirSync(dir, { withFileTypes: true });
    if (entries.some((e) => e.name === "Local State")) return; // a throwaway Chrome profile (cookies, locked files)
    for (const e of entries) {
      if (SKIP.has(e.name)) continue;
      if (e.isDirectory()) walk(`${dir}/${e.name}`, `${name}/${e.name}`);
      else if (e.isFile()) {
        const s = statSync(`${dir}/${e.name}`, { throwIfNoEntry: false });
        if (s) files.set(`${name}/${e.name}`, `${s.size} ${Math.floor(s.mtimeMs / 1000)}`);
      }
    }
  };
  for (const [name, dir] of Object.entries(FOLDERS)) walk(dir, name);
  return files;
}

function listRemote() {
  const out = remote(`cd ${ROOT}/.partial; find ${Object.keys(FOLDERS).join(" ")} -type f -printf '%s %T@ %p\\0'`);
  return new Map(out.split("\0").filter(Boolean).map((line) => {
    const [, size, time, path] = line.match(/^(\d+) (-?\d+)\S* ([^]*)$/);
    return [path, `${size} ${time}`];
  }));
}

// Pack the named files and unpack them on MEOOEM in one stream.
function send(folder, paths) {
  return new Promise((resolve, reject) => {
    const tar = spawn(TAR, ["--null", "--verbatim-files-from", "--no-recursion", "-T", "-", "-cf", "-"],
      { cwd: FOLDERS[folder], env: { ...process.env, LC_ALL: "C.UTF-8" }, stdio: ["pipe", "pipe", "inherit"] });
    // --unlink-first: replace a changed file, never write through the link into an older copy.
    const ssh = spawn("ssh", ["-o", "BatchMode=yes", HOST, `umask 077; tar -xf - --unlink-first -C ${ROOT}/.partial/${folder}`],
      { stdio: ["pipe", "inherit", "inherit"] });
    tar.stdout.pipe(ssh.stdin);
    ssh.stdin.on("error", () => {}); // a dropped connection is reported by the exit code below
    tar.stdin.on("error", () => {});
    tar.on("error", reject);
    ssh.on("error", reject);
    // A file that vanished mid-copy makes tar complain; the next pass compares again and settles it.
    ssh.on("close", (code) => (code ? reject(new Error(`unpacking ${folder} on ${HOST} failed (${code})`)) : resolve()));
    tar.stdin.end(paths.join("\0") + "\0");
  });
}

async function copyFolders() {
  let sent = 0;
  for (let pass = 1; ; pass++) {
    const here = listLocal(), there = listRemote();
    if (pass === 1 && here.size < there.size / 2 && !process.argv.includes("--shrunk-ok"))
      throw new Error(`only ${here.size} files here, ${there.size} in the last copy; stopped. If that's right, run again with --shrunk-ok`);
    const gone = [...there.keys()].filter((p) => !here.has(p));
    const changed = [...here.keys()].filter((p) => here.get(p) !== there.get(p));
    if (!gone.length && !changed.length) return { files: here.size, sent }; // both lists match: proven complete
    if (pass === 4) throw new Error(`${changed.length + gone.length} files still differ after 3 tries, e.g. ${changed[0] ?? gone[0]}`);
    console.log(`pass ${pass}: ${changed.length} to send, ${gone.length} to drop`);
    if (gone.length) remote(`cd ${ROOT}/.partial; xargs -0 rm -f --; find . -mindepth 2 -type d -empty -delete`, gone.join("\0") + "\0");
    for (const folder of Object.keys(FOLDERS)) {
      const paths = changed.filter((p) => p.startsWith(`${folder}/`)).map((p) => p.slice(folder.length + 1));
      if (paths.length) await send(folder, paths);
    }
    sent += changed.length;
  }
}

// The branch with its whole history, as one file `git clone` can read.
function copyBranch() {
  const head = git("rev-parse", "sketches");
  if (remote(`cat ${ROOT}/.partial/sketches.head 2>/dev/null || true`).trim() === head) return;
  const file = join(tmpdir(), "astrolab-sketches.bundle");
  try {
    git("bundle", "create", file, "sketches");
    git("bundle", "verify", file);
    const data = readFileSync(file);
    const sum = remote(`cd ${ROOT}/.partial; rm -f sketches.*; cat > sketches.bundle; sha256sum < sketches.bundle`, data).split(" ")[0];
    if (sum !== createHash("sha256").update(data).digest("hex")) throw new Error("the branch arrived damaged");
    remote(`echo ${head} > ${ROOT}/.partial/sketches.head`);
  } finally {
    rmSync(file, { force: true });
  }
}

async function backup() {
  for (const dir of Object.values(FOLDERS)) if (!existsSync(dir)) throw new Error(`${dir} is missing`);
  const day = new Date().toLocaleDateString("sv"); // 2027-01-02, local time
  // Work in .partial, so a copy that stops halfway never counts as one.
  remote(`mkdir -p ${ROOT}; cd ${ROOT}; rm -rf .partial; last=$(ls | grep '^20' | tail -1 || true)
    if [ -n "$last" ]; then cp -al "$last" .partial; fi; mkdir -p ${Object.keys(FOLDERS).map((f) => `.partial/${f}`).join(" ")}`);
  copyBranch();
  const { files, sent } = await copyFolders();
  remote(`cd ${ROOT}; rm -f .partial/copied-at; date +%s > .partial/copied-at; rm -rf .old
    if [ -d ${day} ]; then mv ${day} .old; fi; mv .partial ${day}; rm -rf .old
    ls | grep '^20' | head -n -${KEEP} | xargs -r rm -rf`);
  return `ok: ${day}, ${files} files, ${sent} new or changed`;
}

function check(maxDays) {
  const [name, at] = remote(`cd ${ROOT}; last=$(ls | grep '^20' | tail -1); echo "$last $(cat "$last/copied-at")"`).trim().split(" ");
  const days = (Date.now() / 1000 - Number(at)) / 86400;
  console.log(`newest copy on ${HOST}: ${name}, ${days.toFixed(1)} days old (log: ${LOG})`);
  return days <= maxDays; // false too if the time can't be read
}

const at = process.argv.indexOf("--check");
if (at > 0) process.exit(check(Number(process.argv[at + 1] ?? 2)) ? 0 : 1);

let result;
try {
  result = await backup();
} catch (e) {
  result = `FAILED: ${e.message}`;
  process.exitCode = 1;
}
console.log(result);
appendFileSync(LOG, `${new Date().toISOString()} ${result}\n`);
