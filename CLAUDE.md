# AstroLAB — working rules for Claude

AstroLAB is a personal astronomy dashboard + observatory journal on Cloudflare
Pages (static site + Pages Functions, R2 storage). No framework, no build step.

## Documentation is the source of truth — keep it current

Three docs in `docs/` are the canonical description of this project. **Treat them
as authoritative**, and **update them in the same commit as any major change:**

| Doc | Covers | Update when… |
| --- | ------ | ------------ |
| [docs/EXECUTIVE-SUMMARY.md](docs/EXECUTIVE-SUMMARY.md) | what it is + what each section does (plain language) | a page/section is added, removed, renamed, or its purpose changes |
| [docs/ENGINEERING-SUMMARY.md](docs/ENGINEERING-SUMMARY.md) | how it works — architecture, data flow, per-feature behaviour, gotchas | a feature's mechanism, data source, caching, or auth changes; a new gotcha is learned |
| [docs/STRUCTURE.md](docs/STRUCTURE.md) | file/route map + conventions | a file, page, API route, binding, or convention is added/moved/removed |

**What counts as a "major update":** a new page or section; a new/changed/removed
API route or Pages Function; a new external data source or a change to caching;
an auth/secret change; a new R2 binding or storage key; a change to the deploy
flow or build tooling; anything that makes the existing docs wrong.

**The routine (do this after every major update):**
1. Make the code change.
2. `npm run lint` (must be clean — see `eslint.config.mjs`).
3. Update the affected doc(s) above so they're true again.
4. Commit code + doc together; deploy.

If a change makes a doc wrong and you don't fix it, the doc has failed its job —
fixing the doc is part of "done," not optional follow-up. A weekly scheduled
audit (`.claude/scheduled_tasks`) is a safety net, **not** a substitute for
updating docs as you go.

## Other standing rules

- **Lint before committing JS:** `npm run lint`. No `node_modules` in the repo —
  linting runs via `npx` so direct-upload deploys stay clean.
- **Deploy:** `wrangler pages deploy . --project-name astrolab --branch main`.
- **Don't hand-roll the top bar/footer** — `assets/astro-shell.js` owns them.
- **Everything in the deploy root is public, including dotfiles.** Hide
  local-only paths with a `functions/<dir>/_middleware.js` (returns 404);
  `_redirects` can't 404 an existing file.
- **Secrets** live in the Pages dashboard / `wrangler`, never in the repo.
- **Session notes live at `docs/NOTES.md`**, not the repo root — `docs/` is 404'd,
  so internal notes stay off the public site. Append there; don't create a new
  root `NOTES.md`.
- **Owner-only pages** (`/observatory/`, `/telescope/`) are gated by
  `functions/lib/private-gate.js` and hidden from the nav by `astro-shell.js`.
  It's concealment, not auth — never put anything sensitive behind it. Pages in a
  subdirectory need **absolute** asset paths (`/assets/…`).
