/* Owner-changeable settings, managed on /admin.
   ---------------------------------------------
   Each setting is one validated JSON value in R2 (`settings/<key>.json`) with its
   default built in here, so an empty, missing or broken stored value changes
   nothing, and "Back to default" just deletes the object. Plain ESM with no
   Cloudflare APIs in the definitions, so the GitHub-side tools import the same
   defaults (tools/settings-client.mjs).

   alerts  the rules for the email alerts and the Saturday news email
           (tools/alerts.mjs, tools/build-feed.mjs) — was tools/alerts.config.json
   notice  a one-line banner on every page (assets/astro-shell.js via /api/notice) */

export const DEFAULTS = {
  alerts: {
    fireballMinKt: 1,          // smallest sensor fireball (kilotons) worth an email
    fireballLookbackDays: 7,
    skyfallLookbackDays: 21,   // NASA eyewitness reports, which NASA posts days later
    launchHoursAhead: 24,
    weeklyNews: true,          // Saturday "📰 AstroLAB news" email
    launchKeywords: ["Starship", "Artemis", "SLS", "New Glenn", "Falcon Heavy", "Crew-", "Ax-", "Vulcan", "Gaganyaan", "Long March 10", "Neutron", "Roman"],
  },
  notice: { on: false, text: "", level: "info" },
};

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const isNum = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
const sameKeys = (v, d) => v && typeof v === "object" && !Array.isArray(v) &&
  Object.keys(v).length === Object.keys(d).length && Object.keys(d).every((k) => k in v);

/* → [] when valid, else one { field, msg } per problem (the page shows them by field). */
const CHECKS = {
  alerts: (v) => [
    !isNum(v.fireballMinKt, 0.01, 1000) && { field: "fireballMinKt", msg: "a number from 0.01 to 1000" },
    !isInt(v.fireballLookbackDays, 1, 60) && { field: "fireballLookbackDays", msg: "a whole number of days, 1 to 60" },
    !isInt(v.skyfallLookbackDays, 1, 60) && { field: "skyfallLookbackDays", msg: "a whole number of days, 1 to 60" },
    !isInt(v.launchHoursAhead, 1, 168) && { field: "launchHoursAhead", msg: "a whole number of hours, 1 to 168" },
    typeof v.weeklyNews !== "boolean" && { field: "weeklyNews", msg: "on or off" },
    !(Array.isArray(v.launchKeywords) && v.launchKeywords.length >= 1 && v.launchKeywords.length <= 40 &&
      v.launchKeywords.every((k) => typeof k === "string" && k.trim().length >= 2 && k.length <= 40)) &&
      { field: "launchKeywords", msg: "1 to 40 names, each 2 to 40 characters" },
  ],
  notice: (v) => [
    typeof v.on !== "boolean" && { field: "on", msg: "on or off" },
    !(typeof v.text === "string" && v.text.length <= 200) && { field: "text", msg: "at most 200 characters" },
    v.on === true && typeof v.text === "string" && !v.text.trim() && { field: "text", msg: "write the message to show" },
    !["info", "warn"].includes(v.level) && { field: "level", msg: "info or warning" },
  ],
};

export function validate(key, value) {
  if (!(key in DEFAULTS)) return [{ field: null, msg: "no such setting" }];
  if (!sameKeys(value, DEFAULTS[key])) return [{ field: null, msg: `expected exactly: ${Object.keys(DEFAULTS[key]).join(", ")}` }];
  return CHECKS[key](value).filter(Boolean);
}

const r2key = (key) => `settings/${key}.json`;

/** The stored value if it is valid, else the default. Never throws. */
export async function effective(env, key) {
  const stored = await env.MEDIA?.get(r2key(key)).then((o) => o && o.json()).catch(() => null);
  return stored && !validate(key, stored).length ? stored : DEFAULTS[key];
}

export async function store(env, key, value) {
  await env.MEDIA.put(r2key(key), JSON.stringify(value), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
}

export async function reset(env, key) {
  await env.MEDIA.delete(r2key(key));
}

export async function describe(env, key) {
  const stored = await env.MEDIA?.get(r2key(key)).then((o) => o && o.json()).catch(() => null);
  const custom = !!stored && !validate(key, stored).length;
  return { value: custom ? stored : DEFAULTS[key], default: DEFAULTS[key], custom };
}
