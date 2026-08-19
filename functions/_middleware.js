/* 404 the repo's own config and instruction files.
   ------------------------------------------------
   Everything in the deploy root is public, dotfiles included, and `_redirects`
   can't 404 a file that exists. The directory trick used for docs/, tools/,
   bridge/ and lib/ needs a directory — these sit at the root, so they need a
   root middleware instead.

   The obvious objection to a root middleware is cost: it would otherwise run on
   every CSS, JS, and image request, turning one page view into ~8 Function
   invocations against the free tier's 100k/day. `_routes.json` next to this file
   excludes the static asset paths, so in practice it runs about once per page
   view. (Tried first and rejected: `.assetsignore`, which Pages does not honour
   — the files stayed public and the ignore file itself got served.)

   Anything genuinely sensitive belongs in a Pages secret, not here — this is
   tidiness, not a security boundary. */

const HIDDEN = new Set([
  "/CLAUDE.md",
  "/package.json",
  "/package-lock.json",
  "/eslint.config.mjs",
  "/wrangler.toml",
  "/.gitignore",
  "/.gitattributes",
  "/_routes.json",
]);

/* Whole trees that arrive with the upload and have no business being served.
   The directory-middleware trick used for docs/ and tools/ needs a real
   directory under functions/, which a dotted name can't be — so these are
   matched by prefix here instead. */
const HIDDEN_PREFIXES = ["/.github/", "/.vscode/", "/.claude/"];

export const onRequest = async (context) => {
  const { pathname } = new URL(context.request.url);
  const hidden = HIDDEN.has(pathname) || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));
  if (!hidden) return context.next();

  const res = await fetch(new URL("/404.html", context.request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
};
