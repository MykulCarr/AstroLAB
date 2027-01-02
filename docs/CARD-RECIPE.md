# How to finish a card, start to end

For any session, including the dashboard's worker running with nobody there. What a finished card holds, and
why, is in [CONTENT-PLAN.md](CONTENT-PLAN.md): read "The template, and how deep each card goes" first.

**The worker may build cards on its own** (Mike, January 2, 2027; this replaces his December 24 rule): one card or a small batch per run, **on beta only**. Mike approves or sends feedback on
`https://beta.astrolaboratory.net/concepts/progress`. Read `node tools/cards/reviews.mjs` first: feedback comes before new cards. Big cards get their own tab without waiting for a pick; say why in HANDOFF.md.

**In a live chat, Mike's auto approval of December 25, 2026 applies:** see "How the work runs now" in HANDOFF.md. Read `node tools/cards/reviews.mjs` first.

**One card (or one batch) per session, about 45 minutes.** The worker cuts a session off at 60.

**Start with [HANDOFF.md](HANDOFF.md):** the credo in Mike's words, where things stand, and leads for the next card.

## Where things are (OEMMEO)

| What | Where |
| --- | --- |
| The beta workspace: branch `sketches` of this repo | `C:\TEMP\AstroLAB-beta-desk` |
| The cards | `concepts/impact-cards.json`, `sun-cards.json` and `planet-cards.json` there, one card per line. The models are `mars` for a planet, `moon` for the Moon and `moon-tycho` for a Moon feature; their extra fields are in HANDOFF.md |
| Pictures the cards use | `concepts/img/cards/` there; missions: `pics.astrolaboratory.net`, copies in `web/missions` in the work folder |
| Card tools | `tools/cards/` there |
| Original pictures, credits, research notes | `C:\TEMP\AstroLAB-card-work` (kept outside so it is never uploaded; copied to MEOOEM nightly) |

**Never push `sketches`.** The GitHub repo is public and Mike hasn't approved these pages; commit there and stop.
Never deploy from `main` for this work. Beta only.

If the workspace is missing: `git worktree add C:\TEMP\AstroLAB-beta-desk sketches` from this folder.

## Steps

1. **Look at a finished card** of the same tier: `meteor-crater` or `vredefort` for a big one, `sutters-mill` for a
   smaller one. Copy its fields and shape. The page picks one page or tabs by itself.
   Check the work folder for `<id>-notes.md`; someone may have done the research.
2. **Research.** Official pages and papers first, then Wikipedia and good local news.
   `node tools/cards/read.mjs -g "words to find" <url>` prints a page's text. Cover the science by named branch, the
   story, how it happened, lore and odd facts, what nobody knows, and going there (museum, town, festival, trail).
3. **Pictures.** `node tools/cards/pics.mjs find "..."`, then `get C:/TEMP/AstroLAB-card-work name="File.jpg"`, then
   `python -I tools/cards/shrink.py C:/TEMP/AstroLAB-card-work` (add `missions` for a mission: those go to our picture storage, and the card says `missions/<name>`). **Open every picture and look at it.** Skip photos whose
   subject is someone's statue or mural. Copy maker, license and page from `credits.json`.
   If Commons says wait, wait that long, or finish without the picture.
4. **Write the card** with a small Python script using `tools/cards/save.py` (`load()`, `save()`).
   When it's finished, set `"added"` on it to the time now, with the offset (`2026-12-24T17:29:34-05:00`).
   That puts it on the checklist, `https://beta.astrolaboratory.net/concepts/progress`. A redone *page* gets
   `beta` and `added` in `concepts/progress.json` instead.
   Then run `node tools/cards/record.mjs`, so the front page knows about it and the card's own page shows it: that page reads
   `concepts/card-data/<id>.json`, which this writes. Run it after every edit to a card, or the page keeps the old words.
5. **Raise the `?v=` stamps** in `concepts/*.html`, `concepts/card.js` and every `concepts/*.js` that has one (search the folder for the old value), all to the same new value.
6. **Check, one after the other:** `npm run lint`, `npm test` (alone: its timing check trips on a busy PC),
   `node tools/check-cards.mjs --links` (or four at once: `--links=1/4` to `4/4`, about a minute).
7. **Photograph it** with `node tools/cards/shots.mjs . <a temp folder> ...` at phone, upright and desktop, every tab, and
   look at the pictures: nothing cut off, no sideways scroll, no small targets.
   Run separate checks side by side, in parts where they have them.
   Then `node ../AstroLAB-card-work/tab-check.mjs <page name>` measures the menu and every row of buttons at 14 widths. All must fit.
   **If anything on it moves,** time it on an imitated slow computer (`node ../AstroLAB-card-work/slow.mjs <card id> "<tab>=<button to press>"`).
   Draw at most 30 times a second, stop when it's out of sight, and never run on forever by itself.
8. **Commit on `sketches`, then `npm run deploy:beta`** from the workspace. Wait 15 seconds, photograph `beta`.
9. **On `main`:** add a short dated section to `docs/NOTES.md`, then **rewrite `docs/HANDOFF.md`**: where it stands, what the next
   card needs, what to recheck and when, and the words to start the next chat with. Keep the credo word for word, and add to
   it when Mike says something new. The test: could a stranger make the next card just as good from that page alone?
   Commit and push both.

## Rules that are easy to miss

- **Never make it up.** No source, no sentence. If a source is one side's word, say whose. A tab with nothing true to say isn't shown.
- **Nothing is a dead end:** every fact, place and number links to where you can read more.
- Plain words, short sentences, US units, US dates, 12-hour time. Visible credit beside every picture.
- **A page that refuses scripts goes to Mike.** Mike does those lookups (Mike's rule, December 25, 2026). Add it to the list, never push past the block. How: HANDOFF.md, "Pages Claude can't open".
- Prices, hours and festival dates carry the year they were seen.
- Go and see: if the US State Department says "do not travel" (level 4), say so there and link it.
- Dates that are argued get "Still argued" or "Not proven", never "Settled".

## When it can't be finished

- Out of time: commit what's there with `WIP:`, write `<id>-notes.md` in the work folder saying what's left, and end with
  `RESULT: failed` so the worker comes back to it.
- A real choice for Mike: put it in `YOUR-TURN.md`, but only if the card can't go on without it.
- Done: the `CHECK:` line gives the card's beta address, `https://beta.astrolaboratory.net/concepts/card?id=<id>`.
