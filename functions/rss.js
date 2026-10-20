// Cloudflare Pages Function — the What's New feed as RSS, for feed readers.
// GET /rss
// This is how visitors "subscribe" without the site storing anything about
// them: the reader polls us, we keep no list. Notable items only (sig >= 2,
// same as the "Notable" filter on /new) so a reader isn't flooded by every
// small fireball.
import { FEED_KEY } from "./api/feed-seed.js";

const SITE = "https://astrolaboratory.net";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

export async function onRequestGet({ env }) {
  const feed = env.MEDIA ? await env.MEDIA.get(FEED_KEY).then((o) => o && o.json()).catch(() => null) : null;
  const items = (feed?.items || []).filter((i) => i.sig >= 2).slice(0, 50);

  const entries = items.map((i) => `
    <item>
      <title>${esc(i.title)}</title>
      <link>${SITE}${esc(i.href || "/new")}</link>
      <guid isPermaLink="false">${esc(i.id)}</guid>
      <pubDate>${new Date(i.added).toUTCString()}</pubDate>${i.detail ? `
      <description>${esc(i.detail)}</description>` : ""}
    </item>`).join("");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AstroLAB — What's New</title>
    <link>${SITE}/new</link>
    <atom:link href="${SITE}/rss" rel="self" type="application/rss+xml" />
    <description>Notable fireballs, launches, mission status changes and busy meteor nights.</description>
    <language>en</language>${feed?.updatedAt ? `
    <lastBuildDate>${new Date(feed.updatedAt).toUTCString()}</lastBuildDate>` : ""}${entries}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=600" },
  });
}
