// GET /api/notice -> { on, text, level }: the banner set on /admin, for astro-shell.js.
// Public and cached five minutes; the browser also asks at most every ten
// minutes per tab session, so a whole visit costs about one request.
import { effective } from "../lib/settings.js";

export async function onRequestGet({ env }) {
  return Response.json(await effective(env, "notice"), { headers: { "cache-control": "public, max-age=300" } });
}
