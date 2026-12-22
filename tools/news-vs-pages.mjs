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
const NOISY = new Set(["Hope", "Dragon", "Gateway", "Voyager", "Orion", "Luna", "Spirit", "Mercury", "Gemini", "Apollo", "Pioneer", "Opportunity"]);

/* Every name a headline might use for each entry: "Curiosity (Mars Science
   Laboratory)" → Curiosity, Mars Science Laboratory; "Perseverance &
   Ingenuity" → both; Currents' "(DESI)" → DESI, matched case-sensitively. */
function watchList() {
  const out = [];
  const add = (label, page, full, checked) => {
    const parts = full.split(/\s+[&/]\s+|\s*\(|\)\s*/).map((s) => s.trim()).filter(Boolean);
    for (const p of new Set([full.replace(/\s*\(.*?\)/g, "").trim(), ...parts])) {
      if (p.length < 4 && !/^[A-Z0-9-]{3}$/.test(p)) continue;
      if (NOISY.has(p)) continue;
      // Acronyms (DESI) and mixed-case names (InSight) match exactly, so the
      // ordinary word "insight" doesn't count as news about the lander.
      const exact = /^[A-Z0-9-]+$/.test(p) || /^.[^\s]*[A-Z]/.test(p);
      // Headlines write "Chang'e-7" where we write "Chang'e 7", and curl the apostrophe.
      const esc = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[\\s-]").replace(/['’ʻ]/g, "['’ʻ]");
      out.push({ label, page, checked, re: new RegExp(`(^|[^\\w-])${esc}(?![\\w-])`, exact ? "" : "i") });
    }
  };
  for (const m of JSON.parse(readFileSync(new URL("data/missions.json", root), "utf8"))) add(m.name, "Missions", m.name, m.checked?.date);
  const cur = readFileSync(new URL("assets/currents.js", root), "utf8");
  // Each Currents entry is one line; its `checked: { date: … }` sits on that same line.
  // (Not read before Dec 2026, so every Currents entry showed as never checked.)
  for (const [, n, d] of cur.matchAll(/\{\s*name:\s*"([^"]+)"(?:[^\n]*?checked:\s*\{\s*date:\s*"([\d-]+)")?/g)) add(n, "Currents", n, d);
  // Deep Sky topics are watched by subject, not name: a discovery ("23 new black
  // holes") often names no mission we list. Words come from each topic's `news`
  // list; a short ending is allowed so "black hole" also catches "black holes".
  for (const t of JSON.parse(readFileSync(new URL("data/deepsky.json", root), "utf8")).topics) {
    for (const w of t.news || []) {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[\\s-]");
      out.push({ label: t.name, page: "Deep Sky", checked: t.checked?.date,
        re: new RegExp(`(^|[^\\w-])${esc}\\w{0,3}(?![\\w-])`, /^[A-Z]+$/.test(w) ? "" : "i") });
    }
  }
  return out;
}

async function aggregator(since) {
  let url = `${FEED}?limit=100&ordering=-published_at&published_at_gte=${since.toISOString()}`;
  const all = [];
  for (let page = 0; url && page < 5; page++) {
    // 60 s, not 20: by Dec 2026 the aggregator took ~13 s for a single article, and a 100-article page timed out.
    const r = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(`news feed ${r.status}`);
    const j = await r.json();
    all.push(...j.results);
    url = j.next;
  }
  return all;
}

/* The aggregator does not carry every agency story: BepiColombo's Mercury orbit
   insertion (21 Nov 2026) never reached it. So the agencies' own feeds are read
   too. ESA's holds its latest 15; NASA's pages back 10 at a time. JAXA's site
   answers 403 to scripts, so it is not here. The observatories' press feeds
   (ESO, NOIRLab, ESA/Hubble, ESA/Webb, ALMA, NASA Science) are where
   discoveries break, e.g. Gaia's black holes, so they are read too (Chandra,
   Keck, LIGO and the CfA have no feed a script can read). Only runs in GitHub Actions and
   from a terminal, never in a visitor's browser, so privacy.html is unaffected. */
const AGENCIES = [
  { site: "ESA", url: "https://www.esa.int/rssfeed/TopNews", pages: 1 },
  { site: "NASA", url: "https://www.nasa.gov/feed/", pages: 8 },
  { site: "NASA Science", url: "https://science.nasa.gov/feed/", pages: 1 },
  { site: "ESO", url: "https://www.eso.org/public/news/feed/", pages: 1 },
  { site: "NOIRLab", url: "https://noirlab.edu/public/news/feed/", pages: 1 },
  { site: "ESA/Hubble", url: "https://esahubble.org/news/feed/", pages: 1 },
  { site: "ESA/Webb", url: "https://esawebb.org/news/feed/", pages: 1 },
  { site: "ALMA", url: "https://www.almaobservatory.org/en/feed/", pages: 1 },
];
const tag = (item, t) => (item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]?.replace(/^<!\[CDATA\[|\]\]>$/g, "").replace(/<[^>]+>/g, " ").trim() || "";

async function agency({ site, url, pages }, since) {
  const out = [];
  for (let p = 1; p <= pages; p++) {
    const r = await fetch(p > 1 ? `${url}?paged=${p}` : url, { headers: { "User-Agent": "AstroLAB-news-check/1.0" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) break;
    const items = [...(await r.text()).matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].map(([, i]) => ({
      title: tag(i, "title"), summary: tag(i, "description"), url: tag(i, "link"), news_site: site,
      published_at: new Date(tag(i, "pubDate")).toISOString(),
    }));
    out.push(...items.filter((a) => Date.parse(a.published_at) >= since));
    if (!items.length || items.some((a) => Date.parse(a.published_at) < since)) break;   // reached the window's edge
  }
  return out;
}

export async function headlines(days) {
  const since = new Date(Date.now() - days * 864e5);
  // An agency feed being down must not cost us the rest; the aggregator failing still throws, as before.
  const [main, ...rest] = await Promise.all([aggregator(since), ...AGENCIES.map((a) => agency(a, since).catch(() => []))]);
  const seen = new Set(main.map((a) => a.title.toLowerCase()));   // the aggregator often re-carries the same story
  return [...main, ...rest.flat().filter((a) => !seen.has(a.title.toLowerCase()) && seen.add(a.title.toLowerCase()))];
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
      if (!by.has(w.label)) by.set(w.label, { label: w.label, page: w.page, checked: w.checked, articles: [] });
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
