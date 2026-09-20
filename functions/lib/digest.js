/* Shared helpers for the "tonight's sky" digest — used by the Function that
   serves it (digest.js) and the one that accepts it (digest-seed.js), so the
   two agree on where it lives and what counts as a usable payload. Same split
   as lib/ical.js: one small shared module, so the writer and the reader
   cannot quietly disagree about either. */

// R2 key for the single current digest. Unlike the sky calendar there is only
// ever one "tonight" — the job that writes this overwrites it once a day.
export const DIGEST_KEY = "cache/digest.json";

// A hallucinated wall of text is as useless on the page as an empty string;
// the cap keeps the block a couple of sentences, not an essay, without trying
// to validate prose content itself.
const MAX_CHARS = 800;

export function isUsableDigest(text) {
  return typeof text === "string" && text.trim().length > 0 && text.length <= MAX_CHARS;
}
