// GET /api/skywatch-public -> [{ url, title, site, date, where, note, suspect }]
// The sightings Mike added on /admin, newest decision first, for /skywatch.
import { load } from "../lib/skywatch-review.js";

export async function onRequestGet({ env }) {
  const list = (await load(env)).public.map(({ id, ...shown }) => (void id, shown));
  return Response.json(list, { headers: { "cache-control": "public, max-age=300" } });
}
