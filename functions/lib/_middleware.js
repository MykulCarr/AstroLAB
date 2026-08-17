// /lib/* holds shared source modules (e.g. the EXIF parser) that the site
// imports server-side. Nothing there is meant to be fetched by a browser, so
// 404 the whole subtree — same approach as /docs, /bridge, and /tools.
//
// Note this shields the *served* path /lib/*. It does not affect Functions
// importing from functions/lib/, which is a different directory entirely.
export const onRequest = async ({ request }) => {
  const res = await fetch(new URL("/404.html", request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
};
