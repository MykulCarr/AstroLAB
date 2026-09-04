/* Shared iCal trimming — used by the Function that serves the feed and by
   tools/seed-ical.js, which builds the snapshot. It lives here so the two can't
   drift: if the seeder trimmed differently from the reader, the difference
   would only show up as events quietly missing from a page.

   A year of the upstream feed is ~178 KB, and 43% of that is DESCRIPTION prose
   neither consumer reads — index.html and thismonth.js parse only SUMMARY,
   DTSTART, URL and UID. DTSTAMP is another 7% nobody uses.

   Dropping them roughly halves the download for every visitor while leaving
   valid iCal, so no parser has to change.

   iCal folds long values across lines, with continuations starting in a space
   or tab. Dropping a property therefore means dropping its continuation lines
   too — otherwise the orphaned remnants parse as garbage properties. */
const DROP = /^(DESCRIPTION|DTSTAMP|X-[A-Z-]+)[;:]/i;

export function trimIcal(text) {
  const out = [];
  let dropping = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^[ \t]/.test(line)) {          // folded continuation of the line above
      if (!dropping) out.push(line);
      continue;
    }
    dropping = DROP.test(line);
    if (!dropping) out.push(line);
  }
  return out.join("\r\n");
}

/* Anubis (and any other interstitial) answers with HTTP 200 and an HTML body,
   so a status check alone will happily accept a bot challenge as a calendar.
   That is exactly how this failed silently: both consumers parsed zero events
   out of the challenge page and the edge cached it for six hours. */
export const isCalendar = (text) => /^\s*BEGIN:VCALENDAR/i.test(text);

/* R2 key for a year's snapshot. Shared so the writer (api/ical-seed.js) and the
   reader (api/ical.js) can never disagree about where a year lives. */
export const icalKey = (year) => `cache/ical-${year}.ics`;
