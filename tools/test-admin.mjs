/* /admin's server side: the Access gate, every settings write path, run now, and the
   jobs' settings read. Node's built-in runner, no dependencies:  npm test
   (or node --test tools/test-admin.mjs)
   A throwaway RSA key stands in for Cloudflare Access (its certs URL is stubbed),
   and a Map stands in for R2. */
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { onRequest as gate } from "../functions/api/admin/_middleware.js";
import * as settingsRoute from "../functions/api/admin/settings/[key].js";
import { onRequestPost as run } from "../functions/api/admin/run.js";
import { onRequestGet as jobsRead } from "../functions/api/settings.js";
import { onRequestGet as notice } from "../functions/api/notice.js";
import * as skyAdmin from "../functions/api/admin/skywatch.js";
import { onRequestPost as skyQueue } from "../functions/api/skywatch-queue.js";
import { onRequestGet as skyPublic } from "../functions/api/skywatch-public.js";
import { DEFAULTS, effective } from "../functions/lib/settings.js";
import { resetCertCache } from "../functions/lib/access-auth.js";

const SITE = "https://astrolaboratory.net", AUD = "test-aud", TEAM = "happening-now";
const { privateKey, publicKey } = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", publicKey)), kid: "k1", alg: "RS256" };
const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");

async function jwt(claims = {}, kid = "k1") {
  const head = b64({ alg: "RS256", kid }), body = b64({ aud: [AUD], iss: `https://${TEAM}.cloudflareaccess.com`, exp: Date.now() / 1000 + 600, ...claims });
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${Buffer.from(sig).toString("base64url")}`;
}

const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url) === `https://${TEAM}.cloudflareaccess.com/cdn-cgi/access/certs`) return Response.json({ keys: [jwk] });
  return realFetch(url, init);
};

function r2() {
  const m = new Map();
  return {
    m,
    get: async (k) => (m.has(k) ? { json: async () => JSON.parse(m.get(k)) } : null),
    put: async (k, v) => { m.set(k, v); },
    delete: async (k) => { m.delete(k); },
    head: async () => null,
  };
}
let env;
beforeEach(() => { resetCertCache(); env = { ACCESS_AUD: AUD, MEDIA: r2(), SEED_TOKEN: "seed" }; });

const req = (path, { method = "GET", token, origin, body } = {}) => new Request(SITE + path, {
  method, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  headers: { ...(token ? { "Cf-Access-Jwt-Assertion": token } : {}), ...(origin ? { Origin: origin } : {}) },
});
const passed = () => Response.json({ passed: true });
const through = async (request) => gate({ request, env, next: passed });

// ---- The gate ------------------------------------------------------------
test("gate: no Access token is refused", async () => {
  assert.equal((await through(req("/api/admin/health"))).status, 403);
});
test("gate: a token signed by another key is refused", async () => {
  const t = await jwt();
  const forged = t.split(".").slice(0, 2).join(".") + "." + Buffer.from("not a signature").toString("base64url");
  assert.equal((await through(req("/api/admin/health", { token: forged }))).status, 403);
});
test("gate: wrong audience, wrong issuer, expired and unknown key are refused", async () => {
  for (const t of [await jwt({ aud: ["other-app"] }), await jwt({ iss: "https://evil.cloudflareaccess.com" }),
    await jwt({ exp: Date.now() / 1000 - 5 }), await jwt({}, "k2")]) {
    assert.equal((await through(req("/api/admin/health", { token: t }))).status, 403);
  }
});
test("gate: no ACCESS_AUD configured fails closed", async () => {
  delete env.ACCESS_AUD;
  assert.equal((await through(req("/api/admin/health", { token: await jwt() }))).status, 403);
});
test("gate: a signed-in read passes, uncached", async () => {
  const r = await through(req("/api/admin/health", { token: await jwt() }));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
});
test("gate: a write needs this site's Origin", async () => {
  const token = await jwt();
  assert.equal((await through(req("/api/admin/run", { method: "POST", token }))).status, 403);
  assert.equal((await through(req("/api/admin/run", { method: "POST", token, origin: "https://evil.example" }))).status, 403);
  assert.equal((await through(req("/api/admin/run", { method: "POST", token, origin: SITE }))).status, 200);
});

// ---- Settings writes -----------------------------------------------------
const put = (key, body) => settingsRoute.onRequestPut({ params: { key }, request: req(`/api/admin/settings/${key}`, { method: "PUT", body }), env });
const goodAlerts = { ...DEFAULTS.alerts, fireballMinKt: 0.5, launchKeywords: ["Starship", "Artemis"] };

test("settings: a valid value is stored and becomes effective", async () => {
  const r = await put("alerts", goodAlerts);
  assert.equal(r.status, 200);
  assert.deepEqual(await effective(env, "alerts"), goodAlerts);
});
test("settings: each bad alerts field is named", async () => {
  const bad = {
    fireballMinKt: 0, fireballLookbackDays: 1.5, skyfallLookbackDays: 0, launchHoursAhead: 500,
    weeklyNews: "yes", launchKeywords: [],
  };
  for (const [field, value] of Object.entries(bad)) {
    const r = await put("alerts", { ...DEFAULTS.alerts, [field]: value });
    assert.equal(r.status, 400, field);
    assert.ok((await r.json()).errors.some((e) => e.field === field), field);
  }
  assert.equal(env.MEDIA.m.size, 0, "nothing stored");
});
test("settings: each bad notice field is named, and on needs text", async () => {
  for (const [field, patch] of [["on", { on: "true" }], ["text", { text: "x".repeat(201) }], ["text", { on: true, text: "  " }], ["level", { level: "red" }]]) {
    const r = await put("notice", { ...DEFAULTS.notice, ...patch });
    assert.equal(r.status, 400);
    assert.ok((await r.json()).errors.some((e) => e.field === field), field);
  }
});
test("settings: missing or extra keys, non-JSON and unknown settings are refused", async () => {
  const { fireballMinKt, ...missing } = DEFAULTS.alerts; void fireballMinKt;
  assert.equal((await put("alerts", missing)).status, 400);
  assert.equal((await put("alerts", { ...DEFAULTS.alerts, extra: 1 })).status, 400);
  assert.equal((await put("alerts", "{not json")).status, 400);
  assert.equal((await put("nope", {})).status, 404);
});
test("settings: Back to default deletes the stored value", async () => {
  await put("notice", { on: true, text: "NASA data delayed", level: "warn" });
  const r = await settingsRoute.onRequestDelete({ params: { key: "notice" }, env });
  assert.deepEqual((await r.json()).value, DEFAULTS.notice);
  assert.equal(env.MEDIA.m.size, 0);
  assert.deepEqual(await (await notice({ env })).json(), DEFAULTS.notice);
});
test("settings: a broken stored value changes nothing", async () => {
  env.MEDIA.m.set("settings/alerts.json", JSON.stringify({ fireballMinKt: "lots" }));
  assert.deepEqual(await effective(env, "alerts"), DEFAULTS.alerts);
  delete env.MEDIA;
  assert.deepEqual(await effective(env, "alerts"), DEFAULTS.alerts);
});

// ---- Run now and the jobs' read ------------------------------------------
test("run: off without GH_TOKEN (beta), and only listed jobs", async () => {
  const post = (body) => run({ request: req("/api/admin/run", { method: "POST", body }), env });
  assert.equal((await post({ file: "health.yml" })).status, 409);
  env.GH_TOKEN = "t";
  assert.equal((await post({ file: "evil.yml" })).status, 400);
});
test("jobs' settings read needs the seed token", async () => {
  const get = (tok) => jobsRead({ request: new Request(`${SITE}/api/settings?key=alerts`, { headers: tok ? { "x-seed-token": tok } : {} }), env });
  assert.equal((await get()).status, 403);
  assert.equal((await get("wrong")).status, 403);
  await put("alerts", goodAlerts);
  assert.deepEqual(await (await get("seed")).json(), goodAlerts);
});

// ---- Skywatch review -----------------------------------------------------
const find = (n) => ({ url: `https://www.youtube.com/watch?v=abcdefghij${n}`, title: `Lights ${n}`, site: "YouTube · Someone", date: "2026-12-06" });
const queue = (finds, tok = "seed") => skyQueue({ request: new Request(`${SITE}/api/skywatch-queue`, { method: "POST", headers: tok ? { "x-seed-token": tok } : {}, body: JSON.stringify({ finds }) }), env });
const decideSky = (body) => skyAdmin.onRequestPost({ request: req("/api/admin/skywatch", { method: "POST", body }), env });
const shown = async () => (await skyPublic({ env })).json();

test("skywatch: queueing needs the seed token", async () => {
  assert.equal((await queue([find(1)], null)).status, 403);
  assert.equal((await queue([find(1)], "wrong")).status, 403);
  assert.equal(env.MEDIA.m.size, 0);
});
test("skywatch: finds queue once, bad ones are skipped", async () => {
  const r = await (await queue([find(1), find(1), { ...find(2), url: "http://x" }, { ...find(3), date: "Dec 6" }])).json();
  assert.deepEqual(r, { added: 1, waiting: 1 });
  assert.equal((await (await queue([find(1)])).json()).added, 0);
  assert.equal((await queue("nope")).status, 400);
});
test("skywatch: likely needs where and a listed suspect; open needs where", async () => {
  await queue([find(1)]);
  for (const [field, body] of [["where", { id: "abcdefghij1", action: "likely", suspect: "Rocket launch plume" }],
    ["suspect", { id: "abcdefghij1", action: "likely", where: "Phoenix", suspect: "Aliens" }],
    ["where", { id: "abcdefghij1", action: "open", where: "  " }],
    ["note", { id: "abcdefghij1", action: "open", where: "Phoenix", note: "x".repeat(301) }],
    ["action", { id: "abcdefghij1", action: "publish" }], ["id", { id: "nope", action: "open", where: "Phoenix" }]]) {
    const r = await decideSky(body);
    assert.equal(r.status, 400, field);
    assert.ok((await r.json()).errors.some((e) => e.field === field), field);
  }
  assert.equal((await decideSky("{not json")).status, 400);
  assert.deepEqual(await shown(), []);
});
test("skywatch: likely and open put it on the page; reject takes it off for good", async () => {
  await queue([find(1), find(2)]);
  assert.equal((await decideSky({ id: "abcdefghij1", action: "likely", where: "Phoenix, Arizona", suspect: "Rocket launch plume" })).status, 200);
  assert.equal((await decideSky({ id: "abcdefghij2", action: "open", where: "Leeds, England", note: "Three orange lights" })).status, 200);
  let list = await shown();
  assert.deepEqual(list.map((x) => [x.where, x.suspect]), [["Leeds, England", null], ["Phoenix, Arizona", "Rocket launch plume"]]);
  assert.ok(list.every((x) => !("id" in x)));
  assert.equal((await decideSky({ id: "abcdefghij2", action: "reject" })).status, 200);
  list = await shown();
  assert.equal(list.length, 1);
  assert.equal((await (await queue([find(2)])).json()).added, 0, "a rejected find is never queued again");
});
