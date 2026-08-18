/* Shared CORS policy for the /api/* proxies.
   -----------------------------------------
   These routes existed to add CORS headers that upstream (JPL, In-The-Sky)
   doesn't send, so the browser will accept them. `*` did that — and also let
   any site on the internet use this deployment as their free, uncapped proxy,
   billed to this account.

   Worth being clear about what this does and doesn't change: the site's own
   pages fetch these routes same-origin (`/api/…`), and browsers don't apply
   CORS to same-origin requests at all. So tightening this cannot break the
   site. It only affects a *different* origin trying to call these routes from
   a browser.

   It is also not a security control — CORS is enforced by browsers, so curl
   and servers ignore it entirely. It stops casual embedding, not abuse. Rate
   limiting (Cloudflare dashboard) is the control that stops abuse. */

/** The origin to echo back, or null if it isn't one we serve. */
export function allowOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return null; // same-origin or non-browser: no CORS header needed

  let o;
  try { o = new URL(origin); } catch { return null; }

  // The site calling itself. Matching on the request's own origin means this
  // keeps working on the custom domain, whatever it ends up being, and on every
  // preview deployment — without a config change.
  //
  // Compare `origin`, not `host`: host omits the scheme, so an http:// caller
  // would have matched the https:// site and been handed an allowance for a
  // downgraded origin.
  const here = new URL(request.url);
  if (o.origin === here.origin) return origin;

  // An explicitly configured production origin, for the case where the site is
  // served from one domain and the API from another.
  const configured = String(env?.SITE_ORIGIN || "").trim();
  if (configured && origin === configured) return origin;

  if (o.hostname === "localhost" || o.hostname === "127.0.0.1") return origin;

  return null;
}

/* `vary: Origin` goes on every response, including denials. Without it a shared
   cache can store the response for one origin and replay it to another, which
   would either leak the allowance or wrongly deny a legitimate caller. */
export function corsHeaders(request, env) {
  const allowed = allowOrigin(request, env);
  return allowed
    ? { "access-control-allow-origin": allowed, "vary": "Origin" }
    : { "vary": "Origin" };
}
