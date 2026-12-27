/* The real 404 page, byte for byte, for paths that must not be served. A route that
   answers differently (a bare "Not found", a JSON error) tells a prober there's something to find. */
export async function notFound(request) {
  const res = await fetch(new URL("/404.html", request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
