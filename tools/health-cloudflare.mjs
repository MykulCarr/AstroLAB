/* Site-health checks that need the Cloudflare API (read-only CF_API_TOKEN).
   Used by health.mjs; returns the same [{ id, msg }] problems list.

     deployCopiesGated — every saved deployment of the astrolab Pages project
       (<hash>.astrolab-bud.pages.dev) must still answer 302 to the Access
       login. Each copy runs its build against today's bindings, so one that
       slips out from behind Access exposes live data.
     freeTierUsage — Functions requests and R2 storage against the free-plan
       limits. These are per ACCOUNT, shared with every other project on it, so
       the numbers are account totals, not AstroLAB's alone.

   A query that fails (API change, permission missing) is logged, not emailed:
   a broken measurement is not a site problem, and the log shows it. */

const API = "https://api.cloudflare.com/client/v4";
const PROJECT = "astrolab";
const LIMITS = { requestsPerDay: 100_000, r2Bytes: 10 * 1024 ** 3 };   // Workers/Pages Functions free plan; R2 free storage
const WARN = 0.8;

const token = process.env.CF_API_TOKEN;
const cf = async (path, init = {}) => {
  const r = await fetch(API + path, { ...init, headers: { Authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers }, signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false || j.errors?.length) throw new Error(`${path.split("?")[0]} → ${r.status} ${JSON.stringify(j.errors || "").slice(0, 200)}`);
  return j;
};

let accountId;
async function account() {
  // The token is scoped to Pages + Analytics read only, which cannot list accounts,
  // so the id comes from the workflow (it is an identifier, not a secret).
  if (!accountId) accountId = process.env.CF_ACCOUNT_ID;
  if (!accountId) throw new Error("CF_ACCOUNT_ID not set");
  return accountId;
}

export async function deployCopiesGated() {
  if (!token) return [];
  const out = [];
  try {
    const list = (await cf(`/accounts/${await account()}/pages/projects/${PROJECT}/deployments?per_page=25`)).result || [];
    console.log(`  cloudflare: ${list.length} deployment copies`);
    for (const d of list) {
      const r = await fetch(d.url, { redirect: "manual", signal: AbortSignal.timeout(20000) }).catch(() => null);
      const to = r?.headers.get("location") || "";
      if (r && !(r.status === 302 && /\.cloudflareaccess\.com\//.test(to))) {
        out.push({ id: `ungated-copy:${new URL(d.url).host}`, msg: `deploy copy ${d.url} is NOT behind the login (answered ${r.status})` });
      }
    }
  } catch (e) { console.log(`  cloudflare: deploy-copy check skipped (${e.message})`); }
  return out;
}

const gql = async (query, variables) => {
  const j = await cf("/graphql", { method: "POST", body: JSON.stringify({ query, variables }) });
  return j.data?.viewer?.accounts?.[0];
};

export async function freeTierUsage() {
  if (!token) return [];
  const out = [];
  const acc = await account().catch((e) => { console.log(`  cloudflare: usage check skipped (${e.message})`); return null; });
  if (!acc) return out;

  // Requests: yesterday (a complete UTC day) and today so far — the allowance resets at 00:00 UTC.
  const day = (d) => d.toISOString().slice(0, 10);
  const today = new Date(), yest = new Date(Date.now() - 864e5);
  for (const [label, date] of [["yesterday", day(yest)], ["today so far", day(today)]]) {
    try {
      const a = await gql(`query($acc: String!, $d: Date!) { viewer { accounts(filter: { accountTag: $acc }) {
          workersInvocationsAdaptive(limit: 10000, filter: { date: $d }) { sum { requests } } } } }`, { acc, d: date });
      const n = (a?.workersInvocationsAdaptive || []).reduce((s, g) => s + (g.sum?.requests || 0), 0);
      console.log(`  cloudflare: Functions/Workers requests ${label} (${date}): ${n.toLocaleString()} of ${LIMITS.requestsPerDay.toLocaleString()}`);
      if (n > LIMITS.requestsPerDay * WARN) out.push({ id: `requests-${label === "yesterday" ? "yesterday" : "today"}`, msg: `account used ${n.toLocaleString()} Functions/Workers requests ${label} — ${Math.round((n / LIMITS.requestsPerDay) * 100)}% of the free 100,000/day (shared by every project on the account)` });
    } catch (e) { console.log(`  cloudflare: request count skipped (${e.message})`); break; }
  }

  try {
    const a = await gql(`query($acc: String!, $since: Time!, $until: Time!) { viewer { accounts(filter: { accountTag: $acc }) {
        r2StorageAdaptiveGroups(limit: 100, filter: { datetime_geq: $since, datetime_leq: $until }) { max { payloadSize } dimensions { bucketName } } } } }`,
      { acc, since: new Date(Date.now() - 864e5).toISOString(), until: new Date().toISOString() });
    const per = {};
    for (const g of a?.r2StorageAdaptiveGroups || []) per[g.dimensions.bucketName] = Math.max(per[g.dimensions.bucketName] || 0, g.max?.payloadSize || 0);
    const total = Object.values(per).reduce((s, n) => s + n, 0);
    console.log(`  cloudflare: R2 storage ${(total / 1024 ** 3).toFixed(2)} GB of 10 GB free (${Object.keys(per).length} buckets)`);
    if (total > LIMITS.r2Bytes * WARN) out.push({ id: "r2-storage", msg: `R2 storage is ${(total / 1024 ** 3).toFixed(1)} GB of the free 10 GB (account-wide, ${Object.keys(per).length} buckets)` });
  } catch (e) { console.log(`  cloudflare: R2 storage check skipped (${e.message})`); }
  return out;
}
