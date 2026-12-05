# AstroLAB Data Files

Static JSON datasets served as-is. Each is fetched at runtime by its page.

## missions.json

The mission catalogue rendered by [`assets/missions.js`](../assets/missions.js)
into collapsible "mission story" cards on `missions.html`. A hand-curated list of
the missions that mattered — milestones of discovery and innovation, crewed and
uncrewed — organised by who flew them.

It is a plain JSON **array** of mission objects, fetched after first paint. (It
used to be `assets/missions-data.js`, a 450 KB render-blocking script; it was
converted to data so it no longer delays the page.) Add a mission by appending an
object.

### Schema

| Field | Required | Notes |
| ----- | -------- | ----- |
| `id` | ✓ | unique slug — used for anchors, and the key `functions/api/probes.js` tracks a probe by |
| `name` | ✓ | display name |
| `emoji` | ✓ | glyph in the summary row |
| `group` | ✓ | `"nasa"` \| `"intl"` \| `"commercial"` |
| `dest` | ✓ | where it went, for the Destination filter: `earth` (Earth orbit & launch), `moon`, `sun`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `outer`, `small` (asteroids & comets), `scope` (space telescopes) |
| `operator` | ✓ | agency/company in the byline, e.g. `"NASA / JPL"` |
| `crewed` | ✓ | `true` = crewed, `false` = robotic |
| `when` | ✓ | human-readable date/span. **Include a month where ordering matters** — the sort reads a year plus an optional month out of this string, so `"Jul 1969"` sorts after `"Mar 1969"` |
| `status` | ✓ | `{ label, cls }`; `cls` ∈ `active-mission` \| `complete` \| `profile` \| `lost` |
| `tagline` | ✓ | one line under the name in the summary row |
| `vehicle` | | launch vehicle + spacecraft |
| `significance` | | one bold paragraph: why this mission matters |
| `story[]` | | narrative beats — `{ heading, date?, body }` |
| `firsts` | | `{ heading?, items[] }` — accomplishments / records |
| `challenges` | | `{ heading?, items[] }` — problems faced and the response |
| `legacy` | | `{ heading?, items[] }` — lasting impact |
| `stats[]` | | `{ label, value, note? }` — "by the numbers" |
| `crew[]` | | `{ name, role }` |
| `links[]` | | `{ label, url, note? }` — **verify these resolve**; see `tools/merge-missions.js` |
| `checked` | | `{ date: "YYYY-MM-DD", source, url?, changed? }` — when the entry was last verified and against what; renders a “✓ Checked … · source” line at the foot of the card. `changed: true` (the check edited the content) also shows an “Updated” chip in the header for 30 days. Set it on every curation edit. The same field works on Currents (`assets/currents.js`) and Impacts (`assets/impacts.js`) entries; all three render it through `assets/provenance.js` |
| `replay` | | flight-replay data for a Moon mission: `profile`, optional `parking`/`loops`/`end`, and `events` `[{h, at, label, detail?, lm?}]` — see the header of `assets/mission-replay.js` |
| `journey` | | journey-map events for a tracked probe: `{events: [{date, label, detail?}], next?: {when, label}}` — the probe must also be listed in `functions/lib/horizons.js` |
| `launches` | | substrings matched against Launch Library names (`"Vehicle \| Mission"`, case-insensitive) — opts the card into the live launch tracker, e.g. `["Starship \|"]` |

Everything below `tagline` is optional: an entry with just the required fields
renders cleanly as a stub, and the full story can be added later.

Status labels in use: `COMPLETE`/`complete`, `ACTIVE`/`active-mission`,
`LOST`/`lost`, `PLANNED`/`profile`.

### Ordering

Authoring order doesn't matter. `missions.js` sorts each group with still-flying
and upcoming missions first, then completed/lost ones chronologically, deriving
the key from `when`.

## astronomy-events.json

This file contains upcoming astronomical events displayed on the AstroLab page, including eclipses, meteor showers, and planetary events.

### Structure

```json
{
  "events": [
    {
      "id": "unique-identifier",
      "title": "🌑 Event Name",
      "date": "YYYY-MM-DD",
      "dateDisplay": "Human-readable date range",
      "type": "eclipse|meteor|planet",
      "description": "Description of the event",
      "visibility": "Geographic visibility info",
      "peakTime": "Peak viewing time",
      "url": "Link to authoritative source"
    }
  ],
  "lastUpdated": "YYYY-MM-DD",
  "sources": [
    "List of data sources"
  ]
}
```

### Event Types

- **eclipse**: Solar or lunar eclipses (colored purple/blue gradient)
- **meteor**: Meteor showers (colored orange/red gradient)
- **planet**: Planetary events like conjunctions, elongations (colored green/blue gradient)

### Updating Events

1. Add new events to the `events` array
2. Use `date` in ISO format (YYYY-MM-DD) for sorting
3. Include descriptive emoji in the `title` (🌑 for eclipse, ☄️ for meteor, ♀♂ for planets)
4. Link to authoritative sources in `url` field
5. Update `lastUpdated` field when making changes

### Data Sources

Recommended sources for event data:
- **Eclipses**: https://eclipse.gsfc.nasa.gov/, https://www.timeanddate.com/eclipse/
- **Meteor Showers**: https://www.amsmeteors.org/, https://www.timeanddate.com/astronomy/meteor-shower/
- **Planetary Events**: https://in-the-sky.org/, https://theskylive.com/

### Maintenance

- Review and update quarterly
- Remove past events periodically
- Add events for the next 3-6 months
- Keep descriptions concise (max 200 characters)
- Verify visibility information for user's region

## glossary.json

`{ terms: [{ t, c, d, official? }] }` — term, category (Optics, Imaging, Mounts,
Observing, Sky, Space weather), plain-language definition, and optionally
`official: { label, url }`: one authoritative page on the term (NOAA, NASA,
Celestron, BBC Sky at Night…), shown in the hover hint and the term's pop-up.
Links were researched and each confirmed to load with a matching title on
2026-11-20. How a term is written in running text, or that it must never
auto-link, lives in `ALIASES` in `assets/glossary-link.js`.

## deepsky.json

`{ topics: [...] }`, one per card on /deepsky (`/deepsky#<id>` opens one):

| Field | Meaning |
| --- | --- |
| `id`, `name`, `emoji`, `headline` | card |
| `whatItIs` | plain-language explanation; blank lines separate paragraphs |
| `history[]` | `{ date, heading, body }`, oldest first — free-text dates |
| `now[]` | `{ program, what, currentsName }` — `currentsName` must equal a `name` in `assets/currents.js` (it links `/currents#<name>`), or `null` |
| `examples[]` | `{ name, what, ra, dec, see }` — J2000 degrees (null when there is no point position); `see` starts with *naked eye*, *binoculars*, *small telescope*, *large telescope* or *not visible…*, which picks the badge |
| `numbers[]` | `{ label, value }` |
| `sources[]` | `{ title, url }` |
| `unconfirmed[]` | claims searched for and not confirmed — shown as "Not yet confirmed", never stated as fact |
| `checked` | provenance, as for missions |
| `news` | words a headline uses for this subject ("black hole", "FRB"); `tools/news-vs-pages.mjs` flags matching news for the topic. All-caps words match case-sensitively |
| `page` | optional: the topic has its own full page (e.g. `/supernovae`); the card says "full page" and the pop-up leads with a link to it. Such a page leaves the top nav, sets `parent: "deepsky"` in `astro-shell.js` NAV so Deep Sky lights up, and carries a "← Deep Sky" link |
