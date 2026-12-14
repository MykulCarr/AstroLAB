/* Cloudflare Access check for /admin and /api/admin/*.
   ---------------------------------------------------
   Access sits in front of those paths at the edge and adds a signed JWT
   (`Cf-Access-Jwt-Assertion`) to every request it lets through. Checking that
   JWT here means a mistake in the Access dashboard (a path left out, an app
   deleted) fails closed instead of opening the admin routes to anyone.

   The token is RS256, signed with keys published at the team's certs URL; it must
   carry this app's audience tag (ACCESS_AUD, a Pages secret per environment:
   production's Access app for astrolaboratory.net/admin, beta's for the whole
   beta host) and not be expired. Writes also need an Origin header equal to the
   site's own, so another site can't post through a signed-in browser. */

const TEAM = "happening-now";   // Zero Trust team; override with env.ACCESS_TEAM
let certs = { at: 0, keys: [] };

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

async function keysFor(team) {
  if (Date.now() - certs.at < 3600e3 && certs.team === team) return certs.keys;
  const r = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error(`certs ${r.status}`);
  certs = { at: Date.now(), team, keys: (await r.json()).keys || [] };
  return certs.keys;
}

/** The verified claims, or null. */
export async function verifyAccess(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !env.ACCESS_AUD) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const head = json(parts[0]), claims = json(parts[1]);
    if (head.alg !== "RS256") return null;
    const team = env.ACCESS_TEAM || TEAM;
    const jwk = (await keysFor(team)).find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const now = Date.now() / 1000;
    if (!ok || !aud.includes(env.ACCESS_AUD) || !(claims.exp > now) || claims.iss !== `https://${team}.cloudflareaccess.com`) return null;
    return claims;
  } catch { return null; }
}

/** A write must come from a page on this same site. */
export function sameOrigin(request) {
  return request.headers.get("Origin") === new URL(request.url).origin;
}

export const resetCertCache = () => { certs = { at: 0, keys: [] }; };   // tests
