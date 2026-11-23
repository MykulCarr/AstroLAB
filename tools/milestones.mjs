/* Which scheduled mission milestones are coming up, or have quietly passed?
   -----------------------------------------------------------------------
   The big moments (an orbit insertion, a landing, a flyby) are nearly always
   scheduled, so our own data knows the date before any headline does. That is
   how BepiColombo sat on "planned November 21, 2026" two days after it went
   into Mercury orbit: the news feed never carried the story, and nothing read
   the dates we had already written down.

   Reads two places in data/missions.json:
     journey.next.when   — "21 November 2026", "August 2027", "2029"
     story[].date        — only items that still say planned/expected/no earlier than

   A milestone counts as passed one day after the END of its stated period
   (so "2029" is not due until 2030, "August 2027" until 1 September). The day
   of grace lets the operator announce the outcome before we flag it.

   Used by tools/health.mjs (passed → one owner email, cleared once the page is
   updated) and tools/alerts.mjs weekly (what is coming in the next 14 days).

   Usage:  node tools/milestones.mjs        (prints both lists) */

import { readFileSync } from "node:fs";

const DAY = 864e5;
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MON = MONTHS.join("|");
const FUTURE = /planned|expected|scheduled|due|target|no earlier|\bNET\b/i;

/* "21 November 2026" / "November 21, 2026" → that day; "August 2027" → the month;
   "2029" → the year. Returns {start, end} in ms, or null when there is no year. */
export function period(text) {
  const y = text.match(/\b(20\d\d)\b/);
  if (!y) return null;
  const year = +y[1];
  const m = text.match(new RegExp(`\\b(${MON})\\b`, "i"));
  if (!m) return { start: Date.UTC(year, 0, 1), end: Date.UTC(year + 1, 0, 1) };
  const mon = MONTHS.indexOf(m[1].toLowerCase());
  const d = text.match(new RegExp(`\\b(\\d{1,2})\\s+(?:${MON})\\b|\\b(?:${MON})\\s+(\\d{1,2})\\b`, "i"));
  const day = d ? +(d[1] || d[2]) : null;
  return day ? { start: Date.UTC(year, mon, day), end: Date.UTC(year, mon, day + 1) }
    : { start: Date.UTC(year, mon, 1), end: Date.UTC(year, mon + 1, 1) };
}

/* → [{ id, name, label, when, start, end }] for every scheduled milestone we hold. */
export function milestones() {
  const out = [];
  for (const m of JSON.parse(readFileSync(new URL("../data/missions.json", import.meta.url), "utf8"))) {
    const seen = new Set();
    const add = (when, label) => {
      const p = period(when);
      if (!p || seen.has(p.start)) return;   // journey.next and its story twin are one milestone
      seen.add(p.start);
      out.push({ id: m.id, name: m.name, label, when, ...p });
    };
    if (m.journey?.next) add(m.journey.next.when, m.journey.next.label);
    for (const s of m.story || []) if (FUTURE.test(s.date)) add(s.date, s.heading);
  }
  return out.sort((a, b) => a.start - b.start);
}

export const passed = (now = Date.now()) => milestones().filter((m) => m.end + DAY < now);
export const upcoming = (days = 14, now = Date.now()) => milestones().filter((m) => m.start >= now - DAY && m.start <= now + days * DAY);

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/").replace(/^(?=[A-Za-z]:)/, "/")}`) {
  const show = (m) => `    ${m.name} — ${m.label} (${m.when})`;
  const p = passed(), u = upcoming(30);
  console.log(`Passed — the page still says it is ahead (${p.length}):`);
  console.log(p.map(show).join("\n") || "    none");
  console.log(`Coming in the next 30 days (${u.length}):`);
  console.log(u.map(show).join("\n") || "    none");
}
