// Keep local-only docs off the public site. Pages serves every file in the
// deploy root (dotfiles too), and `_redirects` can't 404 an existing asset —
// but a Function runs *before* static serving, so this 404s the whole /docs/*
// subtree while the files stay in the repo. Serves the branded 404 page.
export const onRequest = async ({ request }) => {
  const res = await fetch(new URL("/404.html", request.url));
  return new Response(res.body, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
};
