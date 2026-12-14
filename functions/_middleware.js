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

import { notFound, privateGate } from "./lib/private-gate.js";

const HIDDEN = new Set([
  "/CLAUDE.md",
  "/README.md",
  "/package.json",
  "/package-lock.json",
  "/eslint.config.mjs",
  "/wrangler.toml",
  "/.gitignore",
  "/.gitattributes",
  "/_routes.json",

  /* Being in `.gitignore` does NOT keep a file off the site. `wrangler pages
     deploy .` uploads the working directory and never reads .gitignore, so an
     ignored file is invisible in the repo and served in production — which is
     how these two shipped: the list above was built by looking at what git
     tracks. Both were live and returning 200. TODO.md is the private task list
     (it also carried a line naming which endpoints were still open), and the
     workspace file leaks local paths.

     When adding to this list, work from `ls`, not from `git ls-files`. */
  "/TODO.md",
  "/YOUR-TURN.md",
  "/AstroLAB.code-workspace",

  /* STATUS.md is tracked, not gitignored, so it would have been caught by the
     old git-based sweep — but it is still a file this project writes about
     itself for the Projects Dashboard, not something a visitor should read. */
  "/STATUS.md",
  "/MAINTENANCE.md",   // same: the dashboard's upkeep list, names secrets and accounts
  "/COMMANDS.md",      // the dashboard's command list: local paths and admin commands
  /* Written by the dashboard's sync and kept out of git (.git/info/exclude), so
     the git-based sweep missed them; both returned 200 until 2026-12-03.
     REQUESTS.md carries cross-project messages (IPs, Home Assistant setup). */
  "/REQUESTS.md",
  "/SUGGESTED.md",
]);

/* Whole trees that arrive with the upload and have no business being served.
   The directory-middleware trick used for docs/ and tools/ needs a real
   directory under functions/, which a dotted name can't be — so these are
   matched by prefix here instead. */
const HIDDEN_PREFIXES = ["/.github/", "/.vscode/", "/.claude/"];

/* The capture page. It sits at the root rather than under /observatory/,
   so the directory-middleware trick can't reach them and they were served to
   anyone — `noindex` and useless without the admin token, but visibly there,
   which is exactly what the rest of the private surface avoids. They go behind
   the same unlock cookie instead of a flat 404, so `?key=` still lets the owner
   in from a phone. Matched after normalising, because Pages answers both
   /capture and /capture.html. */
const GATED_PAGES = new Set(["/capture"]);   // /admin is behind Cloudflare Access: functions/admin/_middleware.js
const normalise = (p) => p.replace(/\.html$/, "").replace(/(.)\/$/, "$1");

/* www and the apex both resolve to this project, so every page was served
   twice under two hostnames. The canonical tags point at the apex, so Google
   treated the www copies as duplicates rather than ranking them — but they
   still burn crawl budget. Pages' `_redirects` cannot match on hostname
   (domain-level redirects are explicitly unsupported), and this middleware
   already runs once per page view, so the 301 costs nothing extra here.

   Caveat: `_routes.json` excludes the static asset paths, so www copies of
   /robots.txt, /sitemap.xml and /assets/* are not redirected. Both files list
   apex URLs regardless, and crawlers reach pages through HTML links, which do
   redirect. */
const APEX = "astrolaboratory.net";

export const onRequest = async (context) => {
  const url = new URL(context.request.url);
  if (url.hostname === `www.${APEX}`) {
    url.hostname = APEX;
    url.protocol = "https:"; // an http://www request would otherwise take a second hop through HSTS
    return Response.redirect(url.toString(), 301);
  }

  const { pathname } = url;
  if (GATED_PAGES.has(normalise(pathname))) return privateGate(context);

  const hidden = HIDDEN.has(pathname) || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));
  if (!hidden) return context.next();

  return notFound(context.request);
};
