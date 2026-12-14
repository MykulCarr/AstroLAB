// POST /api/admin/run  body { file: "<workflow file>" } -> starts that GitHub Actions job now.
// Only the jobs listed in lib/workflows.js; the admin middleware has checked Access and Origin.
import { FLOWS, github } from "../../lib/workflows.js";

export async function onRequestPost({ request, env }) {
  if (!env.GH_TOKEN) return Response.json({ error: "Run now is off here: no GH_TOKEN (by design on beta)." }, { status: 409 });
  const body = await request.json().catch(() => ({}));
  const flow = FLOWS.find((f) => f.file === body.file);
  if (!flow) return Response.json({ error: "no such job" }, { status: 400 });
  const r = await github(env, `/actions/workflows/${flow.file}/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main" }) });
  if (r.status !== 204) return Response.json({ error: `GitHub said ${r.status}` }, { status: 502 });
  return Response.json({ started: flow.name });
}
