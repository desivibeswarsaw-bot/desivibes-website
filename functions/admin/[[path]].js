// Lets the admin (Sanity Studio) open on any /admin/... link: real files are served as they are,
// every other /admin path gets the admin app page.
export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return next();
  return env.ASSETS.fetch(new URL("/admin/index.html", url));
}
