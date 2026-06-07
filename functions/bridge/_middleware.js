// Keep the local-only telescope bridge code off the public site (see
// functions/docs/_middleware.js for the why). 404s the whole /bridge/* subtree.
export const onRequest = async ({ request }) => {
  const res = await fetch(new URL("/404.html", request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
};
