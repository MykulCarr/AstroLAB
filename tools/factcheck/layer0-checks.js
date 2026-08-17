/* Fact-check Layer 0 — deterministic checks over data/missions.json.
   ------------------------------------------------------------------
   No model, no network, no tokens. Only things that can be decided by
   comparing the record against itself, so every finding here is certain
   rather than probable. Run this before spending anything on the layers
   that do cost something.

   Usage:  node tools/factcheck/layer0-checks.js [--json]

   Exit code is always 0 — findings are output, not failures. */

const fs = require("fs");
const path = require("path");

const DATA = path.join(process.cwd(), "data", "missions.json");
const missions = JSON.parse(fs.readFileSync(DATA, "utf8"));

const findings = [];
const add = (id, severity, check, detail) => findings.push({ id, severity, check, detail });

/** All 4-digit years mentioned in a string. */
const years = (s) => (String(s || "").match(/\b(1[89]\d{2}|20\d{2})\b/g) || []).map(Number);

/** The year span a `when` string covers, e.g. "1975–76" -> [1975, 1976]. */
function whenSpan(when) {
  const w = String(when || "");
  const ys = years(w);
  if (!ys.length) return null;
  let lo = Math.min(...ys), hi = Math.max(...ys);
  // Two-digit second half of a range: "1999–2006" is fine, "1975–76" needs expanding.
  const short = w.match(/(\d{4})\s*[–-]\s*(\d{2})\b/);
  if (short) hi = Math.max(hi, Number(short[1].slice(0, 2) + short[2]));
  if (/present|ongoing|en route/i.test(w)) hi = new Date().getFullYear();
  return [lo, hi];
}

const num = (s) => {
  const m = String(s ?? "").replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
};

const seenIds = new Set();
const CURRENT_YEAR = new Date().getFullYear();

for (const m of missions) {
  const id = m.id || "(missing id)";

  // ---- structural integrity -------------------------------------------------
  if (seenIds.has(id)) add(id, "high", "duplicate-id", `id "${id}" appears more than once`);
  seenIds.add(id);

  for (const f of ["id", "name", "emoji", "group", "operator", "when", "tagline"]) {
    if (!m[f]) add(id, "high", "missing-field", `required field "${f}" is empty`);
  }
  if (typeof m.crewed !== "boolean") add(id, "high", "missing-field", `"crewed" must be boolean, got ${typeof m.crewed}`);
  if (!m.status || !m.status.cls || !m.status.label) add(id, "high", "missing-field", `"status" must have cls+label`);
  if (!["nasa", "intl", "commercial"].includes(m.group)) add(id, "high", "bad-enum", `group "${m.group}" is not a known group`);

  const validCls = ["active-mission", "complete", "profile", "lost"];
  if (m.status && !validCls.includes(m.status.cls)) {
    add(id, "high", "bad-enum", `status.cls "${m.status.cls}" not in ${validCls.join("|")}`);
  }

  // ---- crew consistency -----------------------------------------------------
  // A "Crew" stat that disagrees with the listed crew is a self-contradiction.
  const crewStat = (m.stats || []).find((s) => /^crew\b/i.test(s.label || ""));
  if (crewStat && Array.isArray(m.crew) && m.crew.length) {
    const stated = num(crewStat.value);
    if (stated !== null && stated !== m.crew.length) {
      add(id, "high", "crew-count-mismatch",
        `stats "${crewStat.label}: ${crewStat.value}" but crew[] lists ${m.crew.length} (${m.crew.map((c) => c.name).join(", ")})`);
    }
  }
  if (m.crewed === false && Array.isArray(m.crew) && m.crew.length) {
    add(id, "high", "uncrewed-has-crew", `crewed:false but crew[] lists ${m.crew.length} people`);
  }
  if (m.crewed === true && crewStat && num(crewStat.value) === 0) {
    add(id, "medium", "crewed-zero", `crewed:true but stats says crew ${crewStat.value}`);
  }

  // ---- date coherence -------------------------------------------------------
  const span = whenSpan(m.when);
  if (!span) {
    add(id, "medium", "unparseable-when", `"when": "${m.when}" has no recognisable year — the sort key depends on it`);
  } else {
    const [lo] = span;
    if (lo > CURRENT_YEAR + 25) add(id, "medium", "implausible-year", `"when" starts ${lo}`);

    // Deliberately NOT flagging every date outside the `when` span. `when` is a
    // headline date, not a bounding box: Pioneer 10 launched in 1972 and was
    // last heard from in 2003, and story beats legitimately reach back for
    // context ("after Sputnik in 1957…"). An earlier version of this check
    // flagged 32 such cases, every one of them correct content.
    //
    // What *is* a genuine self-contradiction: a stat explicitly labelled as the
    // launch disagreeing with the year `when` starts with.
    for (const [i, s] of (m.stats || []).entries()) {
      if (!/^launch(ed)?\b|^launch date\b/i.test(s.label || "")) continue;
      const sy = years(s.value);
      if (sy.length && !sy.includes(lo) && !sy.some((y) => Math.abs(y - lo) <= 1)) {
        add(id, "high", "launch-date-mismatch",
          `stats[${i}] "${s.label}: ${s.value}" disagrees with "when": "${m.when}"`);
      }
    }
  }

  // Status vs time.
  if (m.status && m.status.cls === "complete" && span && span[0] > CURRENT_YEAR) {
    add(id, "high", "status-vs-date", `marked COMPLETE but "when" (${m.when}) is in the future`);
  }
  if (m.status && m.status.cls === "profile" && span && span[1] < CURRENT_YEAR) {
    add(id, "medium", "status-vs-date", `marked PLANNED but "when" (${m.when}) is entirely past`);
  }
  if (m.status && m.status.cls === "active-mission" && !/present|ongoing|en route/i.test(String(m.when))) {
    add(id, "low", "status-vs-date", `marked ACTIVE but "when" (${m.when}) doesn't read as ongoing`);
  }

  // ---- story / field hygiene -----------------------------------------------
  for (const [i, b] of (m.story || []).entries()) {
    if (!b.heading || !b.body) add(id, "high", "malformed-story", `story[${i}] missing heading or body`);
    if (b.body && b.body.length < 40) add(id, "low", "thin-body", `story[${i}] body is only ${b.body.length} chars`);
  }
  for (const [i, s] of (m.stats || []).entries()) {
    if (!s.label || s.value === undefined || s.value === "") add(id, "medium", "malformed-stat", `stats[${i}] missing label or value`);
  }
  for (const [i, c] of (m.crew || []).entries()) {
    if (!c.name || !c.role) add(id, "medium", "malformed-crew", `crew[${i}] missing name or role`);
  }

  // ---- link hygiene (shape only; liveness is a separate networked pass) -----
  for (const [i, l] of (m.links || []).entries()) {
    if (!l.url || !/^https:\/\//i.test(l.url)) {
      add(id, "high", "bad-link", `links[${i}] "${l.url}" is not an https URL`);
    }
    if (!l.label) add(id, "medium", "bad-link", `links[${i}] has no label`);
  }

  // ---- text hygiene ---------------------------------------------------------
  // Straight double quotes break the JS-string round-trip the old format needed
  // and usually signal copy-paste rather than authored prose.
  const textFields = [
    ["significance", m.significance],
    ...(m.story || []).map((b, i) => [`story[${i}].body`, b.body]),
  ];
  for (const [where, txt] of textFields) {
    if (!txt) continue;
    if (/[*#]{2,}|^\s*[-*]\s/m.test(txt)) add(id, "low", "markdown-leak", `${where} contains markdown syntax`);
    if (/\bTODO\b|\bTBD\b|\bXXX\b/i.test(txt)) add(id, "high", "placeholder-text", `${where} contains a placeholder marker`);
    if (/\s{2,}/.test(txt)) add(id, "low", "whitespace", `${where} has doubled spaces`);
  }
}

// ---- cross-mission checks ---------------------------------------------------
const byTracker = missions.filter((m) => m.tracker);
for (const m of byTracker) {
  if (m.tracker !== "artemis2") add(m.id, "medium", "unknown-tracker", `tracker "${m.tracker}" has no module`);
}
const dupeNames = {};
for (const m of missions) (dupeNames[m.name] = dupeNames[m.name] || []).push(m.id);
for (const [name, ids] of Object.entries(dupeNames)) {
  if (ids.length > 1) add(ids.join("+"), "medium", "duplicate-name", `"${name}" used by ${ids.length} entries`);
}

// ---- report -----------------------------------------------------------------
const order = { high: 0, medium: 1, low: 2 };
findings.sort((a, b) => order[a.severity] - order[b.severity] || a.id.localeCompare(b.id));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ total: missions.length, findings }, null, 2));
} else {
  const counts = findings.reduce((a, f) => ((a[f.severity] = (a[f.severity] || 0) + 1), a), {});
  console.log(`Layer 0 — deterministic checks over ${missions.length} missions`);
  console.log(`  high: ${counts.high || 0}   medium: ${counts.medium || 0}   low: ${counts.low || 0}\n`);
  let last = "";
  for (const f of findings) {
    if (f.severity !== last) { console.log(`── ${f.severity.toUpperCase()} ${"─".repeat(52)}`); last = f.severity; }
    console.log(`  [${f.check}] ${f.id}`);
    console.log(`      ${f.detail}`);
  }
  if (!findings.length) console.log("  No structural problems found.");
}
