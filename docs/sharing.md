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

- **Missions** (`/missions`) is the deepest content on the site — 115 mission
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
