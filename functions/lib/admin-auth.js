/* Shared admin-token check for the owner-only write routes.
   -------------------------------------------------------
   Eight routes each did `token !== env.ADMIN_TOKEN` inline. Two problems with
   that, fixed here once rather than eight times:

   1. `!==` on strings short-circuits at the first differing character, so how
      long the comparison takes leaks how many leading characters were right.
      Over the public internet that signal is buried in network noise and hard
      to exploit — but it costs nothing to remove, and these routes delete and
      overwrite R2 objects.

   2. Nothing slows a guesser down. Comparing digests fixes the timing leak but
      not the guessing; only rate limiting does that, and it is a Cloudflare
      dashboard setting. See docs/ENGINEERING-SUMMARY.md — it is deliberately
      still open, not forgotten.

   Comparing SHA-256 digests rather than the raw strings keeps the comparison a
   fixed length whatever the input, so an attacker learns nothing from the
   length of their guess either. */

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value))));
}

/** Constant-time string equality. */
export async function secretEquals(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** Bearer token from an Authorization header, or "" when absent. */
export function bearer(request) {
  return (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
}

/**
 * Returns null when the caller is the owner, or a 401/500 Response to return
 * as-is when they are not. Callers stay one line:
 *
 *   const deny = await requireAdmin(request, env);
 *   if (deny) return deny;
 */
export async function requireAdmin(request, env) {
  if (!env.ADMIN_TOKEN) return await deny();
  const ok = await secretEquals(bearer(request), env.ADMIN_TOKEN);
  return ok ? null : await deny();
}

/* Every rejection waits a second before answering.

   This is not the real control — Cloudflare rate limiting is — but the rule on
   this zone was measured serving 80 guesses in 348 ms without blocking one, so
   relying on it alone would have been relying on nothing. A delay here is
   independent of any dashboard setting.

   It costs almost nothing to run: Workers bill CPU time, and waiting isn't CPU.
   It costs an attacker everything, because guesses stop being free — and the
   one person who ever sees it is the owner mistyping a passphrase once.

   The delay is deliberately flat rather than escalating: tracking attempts
   would need shared state this project doesn't have, and a fixed second is
   already the difference between thousands of guesses a second and one. */
function deny() {
  return new Promise((resolve) =>
    setTimeout(() => resolve(new Response("Unauthorized", { status: 401 })), 1000));
}
