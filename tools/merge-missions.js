// SUPERSEDED — targets the old assets/missions-data.js JS format, which no
// longer exists. The catalogue now lives in data/missions.json, so merging
// drafts is plain JSON manipulation and needs no source-rewriting at all.
// Kept only for its checkLink() helper, which the planned tools/check-links.js
// should lift out. Do NOT run this against data/missions.json.
//
// Merge workflow-drafted mission story content into assets/missions-data.js.
// Usage: node merge-missions.js <drafts.json> <missions-data.js path>
// drafts.json: array of { id, ok, draft: { significance, story, firstsHeading, firsts,
//   challengesHeading, challenges, legacyHeading, legacy, stats, crew, links } }

const fs = require("fs");

const [, , draftsPath, dataPath] = process.argv;
if (!draftsPath || !dataPath) {
  console.error("Usage: node merge-missions.js <drafts.json> <missions-data.js>");
  process.exit(1);
}

const drafts = JSON.parse(fs.readFileSync(draftsPath, "utf8"));
let src = fs.readFileSync(dataPath, "utf8");

const STATUS_BY_CLS = { complete: "DONE", "active-mission": "LIVE", lost: "LOST", profile: "PLAN" };

function esc(str) {
  return String(str == null ? "" : str)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '“') // defensive: straight quotes -> a curly quote rather than breaking syntax
    .replace(/\r?\n/g, " ")
    .trim();
}
function q(str) {
  return `"${esc(str)}"`;
}

async function checkLink(url) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    let res = await fetch(url, { method: "HEAD", redirect: "follow", signal: ctrl.signal });
    clearTimeout(t);
    if (res.status === 405 || res.status === 403) {
      // Some sites reject HEAD; retry with GET.
      const ctrl2 = new AbortController();
      const t2 = setTimeout(() => ctrl2.abort(), 6000);
      res = await fetch(url, { method: "GET", redirect: "follow", signal: ctrl2.signal });
      clearTimeout(t2);
    }
    return res.status >= 200 && res.status < 400;
  } catch {
    return false;
  }
}

function serializeStoryBeat(b) {
  const parts = [];
  if (b.date) parts.push(`date: ${q(b.date)}`);
  parts.push(`heading: ${q(b.heading)}`);
  parts.push(`body: ${q(b.body)}`);
  return `        { ${parts.join(", ")} },`;
}

function serializeListBlock(fieldName, heading, items, indent = "      ") {
  if (!items || !items.length) return "";
  const itemsStr = items.map((i) => q(i));
  const oneLine = `${indent}${fieldName}: { ${heading ? `heading: ${q(heading)}, ` : ""}items: [${itemsStr.join(", ")}] },`;
  if (oneLine.length <= 200) return oneLine;
  const lines = [];
  lines.push(`${indent}${fieldName}: {`);
  if (heading) lines.push(`${indent}  heading: ${q(heading)},`);
  lines.push(`${indent}  items: [`);
  for (const it of itemsStr) lines.push(`${indent}    ${it},`);
  lines.push(`${indent}  ],`);
  lines.push(`${indent}},`);
  return lines.join("\n");
}

function serializeStats(stats, indent = "      ") {
  if (!stats || !stats.length) return "";
  const lines = [`${indent}stats: [`];
  for (const s of stats) {
    const parts = [`label: ${q(s.label)}`, `value: ${q(s.value)}`];
    if (s.note) parts.push(`note: ${q(s.note)}`);
    lines.push(`${indent}  { ${parts.join(", ")} },`);
  }
  lines.push(`${indent}],`);
  return lines.join("\n");
}

function serializeCrew(crew, indent = "      ") {
  if (!crew || !crew.length) return "";
  const lines = [`${indent}crew: [`];
  for (const c of crew) lines.push(`${indent}  { name: ${q(c.name)}, role: ${q(c.role)} },`);
  lines.push(`${indent}],`);
  return lines.join("\n");
}

function serializeLinks(links, indent = "      ") {
  if (!links || !links.length) return "";
  if (links.length === 1) {
    const l = links[0];
    const parts = [`label: ${q(l.label)}`, `url: ${q(l.url)}`];
    if (l.note) parts.push(`note: ${q(l.note)}`);
    return `${indent}links: [{ ${parts.join(", ")} }],`;
  }
  const lines = [`${indent}links: [`];
  for (const l of links) {
    const parts = [`label: ${q(l.label)}`, `url: ${q(l.url)}`];
    if (l.note) parts.push(`note: ${q(l.note)}`);
    lines.push(`${indent}  { ${parts.join(", ")} },`);
  }
  lines.push(`${indent}],`);
  return lines.join("\n");
}

function serializeMission(m) {
  const lines = [];
  lines.push(`    {`);
  lines.push(`      id: ${q(m.id)},`);
  lines.push(`      name: ${q(m.name)},`);
  lines.push(`      emoji: ${q(m.emoji)},`);
  lines.push(`      group: ${q(m.group)},`);
  lines.push(`      operator: ${q(m.operator)},`);
  lines.push(`      crewed: ${m.crewed ? "true" : "false"},`);
  if (m.vehicle) lines.push(`      vehicle: ${q(m.vehicle)},`);
  lines.push(`      when: ${q(m.when)},`);
  lines.push(`      status: ${STATUS_BY_CLS[m.statusCls] || "DONE"},`);
  lines.push(`      tagline: ${q(m.tagline)},`);
  if (m.draft && m.draft.significance) {
    lines.push(`      significance:`);
    lines.push(`        ${q(m.draft.significance)},`);
  }
  if (m.draft && m.draft.story && m.draft.story.length) {
    lines.push(`      story: [`);
    for (const b of m.draft.story) lines.push(serializeStoryBeat(b));
    lines.push(`      ],`);
  }
  if (m.draft) {
    const firsts = serializeListBlock("firsts", m.draft.firstsHeading, m.draft.firsts);
    if (firsts) lines.push(firsts);
    const challenges = serializeListBlock("challenges", m.draft.challengesHeading, m.draft.challenges);
    if (challenges) lines.push(challenges);
    const legacy = serializeListBlock("legacy", m.draft.legacyHeading, m.draft.legacy);
    if (legacy) lines.push(legacy);
    const stats = serializeStats(m.draft.stats);
    if (stats) lines.push(stats);
    if (m.crewed) {
      const crew = serializeCrew(m.draft.crew);
      if (crew) lines.push(crew);
    }
    const links = serializeLinks(m.draft.links);
    if (links) lines.push(links);
  }
  lines.push(`    },`);
  return lines.join("\n");
}

async function main() {
  const failed = [];
  const skipped = [];
  let replaced = 0;

  for (const entry of drafts) {
    if (!entry.ok || !entry.draft || !entry.draft.significance || !entry.draft.story || !entry.draft.story.length) {
      failed.push(entry.id);
      continue;
    }

    // Locate the existing single-line stub for this id.
    const re = new RegExp(`^([ \\t]*)\\{ id: "${entry.id}",[^\\n]*\\},[ \\t]*$`, "m");
    const match = src.match(re);
    if (!match) {
      skipped.push(entry.id);
      continue;
    }
    const stubLine = match[0];

    // Pull ground-truth fields back out of the existing stub line (don't trust drafts for these).
    const get = (field, fallback = null) => {
      const m2 = stubLine.match(new RegExp(`${field}:\\s*"([^"]*)"`));
      return m2 ? m2[1] : fallback;
    };
    const crewed = /crewed:\s*true/.test(stubLine);
    const statusMatch = stubLine.match(/status:\s*(DONE|LIVE|LOST|PLAN)/);
    const statusCls = statusMatch
      ? { DONE: "complete", LIVE: "active-mission", LOST: "lost", PLAN: "profile" }[statusMatch[1]]
      : "complete";

    // Validate links live (network may be unavailable in sandbox; failures just drop the link).
    let links = entry.draft.links || [];
    if (links.length) {
      const checked = [];
      for (const l of links) {
        if (!/^https:\/\//.test(l.url)) continue;
        const ok = await checkLink(l.url);
        if (ok) checked.push(l);
        else console.log(`  dropped unverified link for ${entry.id}: ${l.url}`);
      }
      links = checked;
    }

    const mission = {
      id: entry.id,
      name: get("name", entry.id),
      emoji: get("emoji", "🚀"),
      group: get("group", "nasa"),
      operator: get("operator", ""),
      crewed,
      vehicle: get("vehicle", null),
      when: get("when", ""),
      statusCls,
      tagline: get("tagline", ""),
      draft: { ...entry.draft, links },
    };

    const block = serializeMission(mission);
    src = src.replace(stubLine, block);
    replaced++;
  }

  fs.writeFileSync(dataPath, src);
  console.log(`Replaced ${replaced}/${drafts.length} stub entries.`);
  if (failed.length) console.log(`No usable draft (left as stub): ${failed.join(", ")}`);
  if (skipped.length) console.log(`Could not locate stub line (left as stub): ${skipped.join(", ")}`);
}

main();
