// GET    /api/admin/settings/<key>  -> { value, default, custom }
// PUT    /api/admin/settings/<key>  body: the whole value -> { value } or 400 { errors: [{ field, msg }] }
// DELETE /api/admin/settings/<key>  -> back to the built-in default
// Keys and validation: functions/lib/settings.js. The admin middleware has already
// checked Access and (for writes) the Origin.
import { DEFAULTS, validate, store, reset, describe } from "../../../lib/settings.js";

const known = (key) => Object.hasOwn(DEFAULTS, key);

export async function onRequestGet({ params, env }) {
  if (!known(params.key)) return Response.json({ error: "no such setting" }, { status: 404 });
  return Response.json(await describe(env, params.key));
}

export async function onRequestPut({ params, request, env }) {
  if (!known(params.key)) return Response.json({ error: "no such setting" }, { status: 404 });
  let value;
  try { value = await request.json(); } catch { return Response.json({ errors: [{ field: null, msg: "not JSON" }] }, { status: 400 }); }
  const errors = validate(params.key, value);
  if (errors.length) return Response.json({ errors }, { status: 400 });
  await store(env, params.key, value);
  return Response.json({ value });
}

export async function onRequestDelete({ params, env }) {
  if (!known(params.key)) return Response.json({ error: "no such setting" }, { status: 404 });
  await reset(env, params.key);
  return Response.json({ value: DEFAULTS[params.key] });
}
