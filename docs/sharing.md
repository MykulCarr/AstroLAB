# Sharing AstroLAB — copy and channel notes

Internal notes (this folder is 404'd on the live site). Drafted at launch,
August 2026. The TODO list has the running checklist; this file holds the copy
so it doesn't get rewritten from scratch each time.

## The one-liner

Reuse this everywhere — forum signatures, social bios, the first line of a post:

> A personal astronomy dashboard: live launches, space weather, mission
> histories, an interactive star chart, and what's overhead tonight.

Shorter, where space is tight:

> Live launches, space weather, and what's overhead tonight.

## Where to send people

**The homepage.** It's the right landing page for almost every audience: the
moon phase and tonight's date are visible immediately, headlines and the event
calendar sit right below, and the nav shows the breadth in one glance.

Two exceptions worth making deliberately:

- **Missions** (`/missions`) is the deepest content on the site — 162 mission
  histories. Better for anyone who arrives from a spaceflight discussion.
- **Space Weather** (`/spaceweather`) is the most visually striking page and the
  one most likely to make someone stay. Good for a "look at this" share.

Do **not** point anyone at Observatory or Telescope. They're gated and will
return a 404 to everyone else.

## Post copy for forums

Astronomy forums are hostile to marketing and receptive to enthusiasm. Lead
with why it exists, not what it does. Something close to:

> I got tired of having six tabs open every clear night — launch schedule,
> aurora forecast, what's up this month, and a star chart — so I built one page
> that holds all of it. It's free, there's no sign-up, and it doesn't track
> anyone. Happy to take suggestions on what's missing.

Adjust honestly per venue. Don't paste the same block everywhere; several of
these communities overlap and people notice.

## Etiquette that actually matters

- **Cloudy Nights** and the astronomy subreddits remove drive-by self-promotion,
  and moderators remember accounts that try it. Participate for a while first.
- **One channel at a time, a few days apart.** You get exactly one first post per
  community, and posting everywhere at once makes it impossible to tell which
  channel actually brought people.
- **A local club is the warmest audience.** Fewest people, most likely to use it
  regularly, and the only group that will give you real feedback rather than
  upvotes.
- **Expect blunt feedback on Hacker News.** Worth doing, but after a week of real
  use, so the obvious rough edges are already gone.

## Before each push

Check Cloudflare Analytics after the previous one. A forum front page can send a
few hundred people in an hour; you want to know the API proxies and the
rate-limit rule behave under that before inviting more.

## The educational angle, and a first Hacker News post (2026-12-03)

Answer to a dashboard question (req-1796254624-project-manager-1). Nothing here
is built yet; it is input for the next rework / Observatory sit-down.

**Most of the teaching content already exists.** Deep Sky, Supernovae, Our Place
in Space, Skywatch, mission recaps and Moon flight replays, the site-wide
glossary with hover hints, the Sky chart's "How to find it", and the
provenance/open-questions trail are all explainers. Going "educational" is
mainly a change of *framing and way in*, not a pile of new features:

- **Decide the audience first.** EXECUTIVE-SUMMARY says "one person (the
  owner)". If learners become the audience, that line and the home page pitch
  change, and every later choice follows from it. Mike's call.
- **A front door for learners.** Home is a "Right now" dashboard — great for a
  returning skywatcher, opaque to a newcomer. Add one "Start here / Learn"
  entry (a strip on home or a nav item) offering two or three short paths,
  e.g. *Tonight's sky in 10 minutes* (Sky → Planets → This Month) and *How big
  is space?* (Our Place in Space → Deep Sky → Supernovae). Paths only link
  pages that exist.
- **Keep the plain-words standard and the honesty.** "What isn't confirmed",
  checked-dates and sources are the strongest educational feature here — for
  teachers it is the reason to trust the site. Don't trade them for polish.
- **No accounts stays a selling point.** Schools can use it with no student
  data at all; say so on the learner front door and in the post.
- **Observatory sit-down:** largely separate (owner-only, hidden). If a few
  photos ever become public "how this was taken" lessons, that is a new public
  route — strip EXIF/GPS first (originals keep it; see CLAUDE.md).

**What a first Show HN needs to show** (HN rewards things you can try at once,
and punishes vagueness and errors):

1. **One clear pitch.** Pick "a free, no-tracking astronomy explainer and
   tonight-planner" *or* "a personal dashboard" — not both. Title plain:
   `Show HN: AstroLAB – <what it is in under 10 words>`.
2. **An interactive "whoa" in the first screen.** Land HN on the page that
   shows it best, not necessarily home: /sky (tap any star), /universe (scale
   tour), or /spaceweather (trace an asteroid's orbit). Check it on a phone.
3. **An author's first comment** with why it exists and how it's built: no
   framework, no build step, Cloudflare Pages + Functions, vendored libraries,
   the Functions-as-privacy-shield design, our own anonymous analytics, the
   public Sources & Freshness page. HN reads that comment as much as the site.
   Be upfront that it was built with AI help — it will be asked.
4. **Facts that survive nitpicking.** Run a curation pass (news-vs-pages,
   open questions) the week before; HN will find a wrong number in minutes.
5. **Load headroom.** A front page can mean 10–30k visitors in a day. Check
   the Functions free-tier use (~7% on 2026-11-19), that /api routes are served
   from cache, the rate-limit rule, and warn the site-analytics project ahead.
6. **Mike free for the first few hours** to answer comments; post on a weekday
   US morning. The feedback form on every page is where the quieter replies go.

Order that makes sense: decide the audience → add the learner front door →
one week of use from a local club or a forum (per the etiquette above) → HN.
