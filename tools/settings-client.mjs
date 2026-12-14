/* The GitHub-side jobs' view of a setting changed on /admin.
   Asks the site (/api/settings, seed-token gated); on any failure — no token,
   site down, bad answer — falls back to the built-in default, so a broken
   setting can never stop an alert run. Defaults: functions/lib/settings.js. */
import { DEFAULTS } from "../functions/lib/settings.js";

const SITE = (process.env.SITE || "https://astrolaboratory.net").replace(/\/+$/, "");

export async function setting(key) {
  const token = process.env.SEED_TOKEN || process.env.ADMIN_TOKEN;
  if (!token) return DEFAULTS[key];
  try {
    const r = await fetch(`${SITE}/api/settings?key=${key}`, { headers: { "x-seed-token": token, "User-Agent": "AstroLAB-jobs/1.0" }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`${r.status}`);
    return { ...DEFAULTS[key], ...(await r.json()) };
  } catch (e) {
    console.warn(`settings: ${key} unavailable (${e.message}); using the built-in default`);
    return DEFAULTS[key];
  }
}
