/* The GitHub Actions jobs /admin shows and can start ("run now").
   GH_TOKEN is a fine-grained token for this repo only, Actions read+write, set as
   a production Pages secret. Beta has none on purpose: a beta must not start the
   live site's jobs (they write live data and send email), so there the page says so. */
export const REPO = "MykulCarr/AstroLAB";

export const FLOWS = [
  { file: "seed-launches.yml", name: "Seed caches", what: "Launches, fireballs, NASA eyewitness reports, meteors, the What's New feed, instant alerts. Every 6 hours." },
  { file: "health.yml", name: "Site health", what: "Site up, private pages hidden, certificate, free-tier use; emails problems. Every 6 hours." },
  { file: "curation-check.yml", name: "Curation check", what: "Every outbound link, stale curated data, open questions. Weekly." },
  { file: "sky-digest.yml", name: "Sky-tonight digest", what: "Tonight's sky write-up from the AI engine. Daily." },
  { file: "weekly-digest.yml", name: "Weekly digest", what: "Sends you the weekly email. Sundays." },
  { file: "skywatch-scan.yml", name: "Skywatch scan", what: "Finds sky sightings people filmed and queues them in Skywatch review below. Nightly." },
];

export function github(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "AstroLAB-admin", ...init.headers },
  });
}
