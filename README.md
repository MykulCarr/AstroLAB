# AstroLAB

A personal astronomy dashboard and observatory journal: live space and sky
feeds, an interactive star chart, a mission catalogue and a reference library.
Live at <https://astrolaboratory.net>; beta at `beta.astrolaboratory.net`
(behind Cloudflare Access).

Plain HTML, CSS and JavaScript on Cloudflare Pages, with a few Pages Functions
and R2 storage for cached feeds and archives. No framework, no build step.

## Run and deploy

```
npm run lint          # ESLint via npx — must be clean before committing
npm run deploy:beta   # same build to the beta (own storage bucket)
npm run deploy        # production, then prunes old deployment copies
```

To try it locally: `npx wrangler pages dev .` (Functions need the R2 bindings
in `wrangler.toml`).

## Read next

- `CLAUDE.md` — working rules, privacy posture, deploy and curation routines
- `docs/EXECUTIVE-SUMMARY.md` — what each section does, in plain terms
- `docs/ENGINEERING-SUMMARY.md` — how it works, data flow and gotchas
- `docs/STRUCTURE.md` — file and route map
- `TODO.md` — next steps
