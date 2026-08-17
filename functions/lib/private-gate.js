/* Hide-not-secure gate for the owner-only pages (/observatory/, /telescope/).
   These aren't secret — they're just personal, so they shouldn't be part of the
   public site or turn up in search results. Anyone without the unlock sees the
   normal 404, exactly like /docs/*, /bridge/*, and /tools/*.

   This is deliberately NOT authentication: the cookie is readable by JS (so
   astro-shell.js can hide the nav links) and the key travels in a URL. It stops
   casual discovery and crawlers, nothing more. Don't put anything sensitive
   behind it.

   Unlock:  /observatory/?key=<PRIVATE_KEY>   → sets the cookie, redirects clean
   Re-lock: /observatory/?lock=1              → clears it (preview as the public)

   PRIVATE_KEY is a Pages secret, so it stays out of the repo:
     wrangler pages secret put PRIVATE_KEY --project-name astrolab            */

const COOKIE = "astrolab_private";
const MAX_AGE = 60 * 60 * 24 * 365; // a year — you shouldn't have to re-enter it

const isUnlocked = (request) =>
  (request.headers.get("Cookie") || "").split(";").some((c) => c.trim() === `${COOKIE}=1`);

async function notFound(request) {
  const res = await fetch(new URL("/404.html", request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

const setCookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;

export async function privateGate({ request, env, next }) {
  const url = new URL(request.url);

  // Re-lock, so you can check what a visitor actually sees.
  if (url.searchParams.get("lock") === "1") {
    url.searchParams.delete("lock");
    return new Response(null, {
      status: 302,
      headers: { Location: "/", "Set-Cookie": setCookie("", 0) },
    });
  }

  // Unlock, then bounce to the clean URL so the key doesn't linger in history,
  // get bookmarked, or leak through a Referer header.
  // Trim the secret: setting it via CLI can leave a trailing newline, which
  // would otherwise fail every comparison and lock the owner out silently.
  const key = url.searchParams.get("key");
  const expected = env.PRIVATE_KEY ? String(env.PRIVATE_KEY).trim() : "";
  if (key && expected && key === expected) {
    url.searchParams.delete("key");
    return new Response(null, {
      status: 302,
      headers: { Location: url.pathname + url.search, "Set-Cookie": setCookie("1", MAX_AGE) },
    });
  }

  return isUnlocked(request) ? next() : notFound(request);
}
