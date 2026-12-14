// GET /api/settings?key=alerts   header x-seed-token -> the effective value
// For the GitHub-side jobs (tools/settings-client.mjs), which can't pass Cloudflare
// Access. Seed-token gated like the alert log: the rules aren't secret, but they're
// operational, not something to publish.
import { DEFAULTS, effective } from "../lib/settings.js";
import { secretEquals } from "../lib/admin-auth.js";

export async function onRequestGet({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  const ok = (env.SEED_TOKEN && await secretEquals(token, env.SEED_TOKEN)) || (env.ADMIN_TOKEN && await secretEquals(token, env.ADMIN_TOKEN));
  if (!ok) return new Response("forbidden", { status: 403 });
  const key = new URL(request.url).searchParams.get("key");
  if (!Object.hasOwn(DEFAULTS, key)) return new Response("no such setting", { status: 404 });
  return Response.json(await effective(env, key), { headers: { "cache-control": "no-store" } });
}
