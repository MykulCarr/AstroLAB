// Cloudflare Pages Function — the footer's Feedback form and its 1-minute survey.
//
// POST /api/feedback   (public)  body { page, rating?, text?, contact?, website? }
//                                 -> { id }   saves feedback/new/<id>.json
// POST /api/feedback   (public)  body { id, survey: {...} }
//                                 -> attaches the survey to that note, once
// GET  /api/feedback   (token)   -> { items: [...] }  everything not yet forwarded
// DELETE /api/feedback (token)   body { ids: [...] } -> removes forwarded notes
//
// The one public write route on the site, so it is built to hold nothing about
// the sender: no IP, no user agent, no country, no cookie. Contact details exist
// only when the visitor ticks "contact me back" and types them. tools/health.mjs
// emails new notes to the owner every 6 hours and then DELETEs them here, so the
// site keeps a note only until it has been forwarded.
import { secretEquals } from "../lib/admin-auth.js";

const PREFIX = "feedback/new/";
const MAX_PENDING = 300;   // a flood guard: past this, new notes are refused until the owner's job drains them
const SURVEY_FIELDS = { brings: 6, observes: 6, missing: 8 };   // chip answers allowed per question

const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const chips = (v, n) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, n).map((x) => x.slice(0, 40)) : []);
const bad = (msg, status = 400) => new Response(msg, { status });

async function authorised(request, env) {
  const token = request.headers.get("x-seed-token") || "";
  return env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : false;
}

const put = (env, id, obj) => env.MEDIA.put(PREFIX + id + ".json", JSON.stringify(obj), {
  httpMetadata: { contentType: "application/json; charset=utf-8" },
});

export async function onRequestPost({ request, env }) {
  if (!env.MEDIA) return bad("no R2 binding", 500);
  // Only the site's own pages may post: another site's page would send its own Origin,
  // and requiring JSON forces a browser preflight that this route never approves.
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return bad("forbidden", 403);
  if (!/^application\/json/.test(request.headers.get("content-type") || "")) return bad("json only", 415);
  if (Number(request.headers.get("content-length") || 0) > 8000) return bad("too long", 413);
  let b;
  try { b = await request.json(); } catch { return bad("bad json"); }
  if (!b || typeof b !== "object") return bad("bad json");

  // Survey follow-up: the id is random and only the sender's page knows it.
  if (b.id) {
    if (!/^[0-9a-z-]{20,60}$/.test(b.id)) return bad("bad id");
    const o = await env.MEDIA.get(PREFIX + b.id + ".json");
    if (!o) return bad("unknown id", 404);
    const note = await o.json();
    if (note.survey) return bad("already answered", 409);
    const s = b.survey || {};
    note.survey = Object.fromEntries(Object.entries(SURVEY_FIELDS).map(([k, n]) => [k, chips(s[k], n)]));
    note.survey.other = clip(s.other, 500);
    await put(env, b.id, note);
    return Response.json({ ok: true });
  }

  // Bots fill every field; people never see this one.
  if (b.website) return Response.json({ id: "ok" });

  const text = clip(b.text, 2000);
  const rating = [1, 2, 3, 4].includes(b.rating) ? b.rating : null;
  if (!text && !rating) return bad("empty");
  let contact = null;
  if (b.contact) {
    const email = clip(b.contact.email, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("bad email");
    contact = { email, name: clip(b.contact.name, 100) };
  }

  const pending = await env.MEDIA.list({ prefix: PREFIX, limit: MAX_PENDING });
  if (pending.truncated) return bad("busy", 503);

  // Time first so a listing reads oldest-first; the random tail makes it unguessable.
  const id = `${new Date().toISOString().replace(/[:.]/g, "-").toLowerCase()}-${crypto.randomUUID().slice(0, 13)}`;
  await put(env, id, { id, at: new Date().toISOString(), page: clip(b.page, 200), rating, text, contact, survey: null });
  return Response.json({ id });
}

export async function onRequestGet({ request, env }) {
  if (!(await authorised(request, env))) return bad("forbidden", 403);
  if (!env.MEDIA) return bad("no R2 binding", 500);
  const { objects } = await env.MEDIA.list({ prefix: PREFIX, limit: MAX_PENDING });
  const items = await Promise.all(objects.map((o) => env.MEDIA.get(o.key).then((x) => x && x.json())));
  return Response.json({ items: items.filter(Boolean) }, { headers: { "cache-control": "no-store" } });
}

export async function onRequestDelete({ request, env }) {
  if (!(await authorised(request, env))) return bad("forbidden", 403);
  if (!env.MEDIA) return bad("no R2 binding", 500);
  let b;
  try { b = await request.json(); } catch { return bad("bad json"); }
  const ids = Array.isArray(b?.ids) ? b.ids.filter((x) => /^[0-9a-z-]{20,60}$/.test(x)).slice(0, MAX_PENDING) : [];
  if (!ids.length) return bad("no ids");
  await env.MEDIA.delete(ids.map((id) => PREFIX + id + ".json"));
  return Response.json({ ok: true, deleted: ids.length });
}
