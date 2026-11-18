/* Which of this week's space headlines touch something on our pages?
   ------------------------------------------------------------------
   The curated lists (Missions, Currents) only stay current if someone notices
   the news. This pulls the last N days of Spaceflight News API headlines — the
   same feed the home page uses — and lists the ones that name a mission or
   program we cover. It only flags; a person (or a Claude session) decides
   whether the page needs an edit. The weekly digest includes the result.

   Usage:  node tools/news-vs-pages.mjs [--days 7]      (prints the hits)
           import { newsHits } from "./news-vs-pages.mjs" */

import { readFileSync } from "node:fs";

const FEED = "https://api.spaceflightnewsapi.net/v4/articles/";
const root = new URL("../", import.meta.url);

// Names that are real entries but also everyday words/brands, so they flood
// the list with unrelated stories. Matched only in their longer forms.
const NOISY = new Set(["Hope", "Dragon", "Gateway", "Voyager", "Orion", "Luna", "Spirit", "Mercury", "Gemini", "Apollo", "Pioneer"]);

/* Every name a headline might use for each entry: "Curiosity (Mars Science
   Laboratory)" → Curiosity, Mars Science Laboratory; "Perseverance &
   Ingenuity" → both; Currents' "(DESI)" → DESI, matched case-sensitively. */
function watchList() {
  const out = [];
  const add = (label, page, full) => {
    const parts = full.split(/\s+[&/]\s+|\s*\(|\)\s*/).map((s) => s.trim()).filter(Boolean);
    for (const p of new Set([full.replace(/\s*\(.*?\)/g, "").trim(), ...parts])) {
      if (p.length < 4 && !/^[A-Z0-9-]{3}$/.test(p)) continue;
      if (NOISY.has(p)) continue;
      // Acronyms (DESI) and mixed-case names (InSight) match exactly, so the
      // ordinary word "insight" doesn't count as news about the lander.
      const exact = /^[A-Z0-9-]+$/.test(p) || /^.[^\s]*[A-Z]/.test(p);
      const esc = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out.push({ label, page, re: new RegExp(`(^|[^\\w-])${esc}(?![\\w-])`, exact ? "" : "i") });
    }
  };
  for (const m of JSON.parse(readFileSync(new URL("data/missions.json", root), "utf8"))) add(m.name, "Missions", m.name);
  const cur = readFileSync(new URL("assets/currents.js", root), "utf8");
  for (const [, n] of cur.matchAll(/\{\s*name:\s*"([^"]+)"/g)) add(n, "Currents", n);
  return out;
}

async function headlines(days) {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  let url = `${FEED}?limit=100&ordering=-published_at&published_at_gte=${since}`;
  const all = [];
  for (let page = 0; url && page < 5; page++) {
    const r = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`news feed ${r.status}`);
    const j = await r.json();
    all.push(...j.results);
    url = j.next;
  }
  return all;
}

/* → [{ label, page, articles: [{ title, url, date, site }] }], busiest first. */
export async function newsHits(days = 7) {
  const watch = watchList(), news = await headlines(days), by = new Map();
  for (const a of news) {
    const text = `${a.title} ${a.summary || ""}`;
    const seen = new Set();
    for (const w of watch) {
      if (seen.has(w.label) || !w.re.test(text)) continue;
      seen.add(w.label);
      if (!by.has(w.label)) by.set(w.label, { label: w.label, page: w.page, articles: [] });
      by.get(w.label).articles.push({ title: a.title, url: a.url, date: a.published_at.slice(0, 10), site: a.news_site });
    }
  }
  return [...by.values()].sort((a, b) => b.articles.length - a.articles.length);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/").replace(/^(?=[A-Za-z]:)/, "/")}`) {
  const di = process.argv.indexOf("--days");
  const hits = await newsHits(di > -1 ? Number(process.argv[di + 1]) || 7 : 7);
  for (const h of hits) {
    console.log(`${h.label} (${h.page}) — ${h.articles.length}`);
    for (const a of h.articles.slice(0, 3)) console.log(`    ${a.date}  ${a.title}`);
  }
  if (!hits.length) console.log("No headlines matched anything on our pages.");
}
