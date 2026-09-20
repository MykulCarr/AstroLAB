// Cloudflare Pages Function — admin seed for the "tonight's sky" digest.
//
// Written by tools/build-digest.js, run once a day from GitHub Actions. That
// script, not this route, does the deciding: it asks the AI engine (reachable
// only over Tailscale, not from Cloudflare's egress) for a short observing
// blurb and falls back to a plain-data summary if the engine doesn't answer,
// then posts whichever text it ended up with here. Same shape as
// /api/ical-seed and /api/launches-seed: a trusted client pushes a finished
// snapshot into R2, and the GET Function only ever reads it back.
//
// POST /api/digest-seed   header x-seed-token: <SEED_TOKEN|ADMIN_TOKEN>
// body: JSON { text: string, source: "ai" | "fallback" }
import { secretEquals } from "../lib/admin-auth.js";
import { DIGEST_KEY, isUsableDigest } from "../lib/digest.js";

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("x-seed-token") || "";
  // Both candidates are always compared, so the response time doesn't reveal
  // which token matched — or that only one of the two is configured.
  const [seedOk, adminOk] = await Promise.all([
    env.SEED_TOKEN ? secretEquals(token, env.SEED_TOKEN) : Promise.resolve(false),
    env.ADMIN_TOKEN ? secretEquals(token, env.ADMIN_TOKEN) : Promise.resolve(false),
  ]);
  if (!seedOk && !adminOk) return new Response("forbidden", { status: 403 });
  if (!env.MEDIA) return new Response("no R2 binding", { status: 500 });

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("invalid JSON", { status: 400 });
  }

  if (!isUsableDigest(body.text)) return new Response("text missing or too long", { status: 400 });
  const source = body.source === "ai" ? "ai" : "fallback";

  const record = { text: body.text.trim(), source, generatedAt: new Date().toISOString() };
  await env.MEDIA.put(DIGEST_KEY, JSON.stringify(record), {
    httpMetadata: { contentType: "application/json" },
  });
  return Response.json({ ok: true, ...record });
}
