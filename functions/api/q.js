// Same-origin read proxy for Sanity content (public, published data only), cached at the edge for 60 s.
const API = "https://kkp3crlc.apicdn.sanity.io/v2025-02-19/data/query/production";
export async function onRequestGet({ request }) {
  const u = new URL(request.url);
  const q = u.searchParams.get("query");
  if (!q || q.length > 8000) return new Response('{"error":"Bad query"}', { status: 400, headers: { "Content-Type": "application/json" } });
  const r = await fetch(API + u.search, { headers: { Accept: "application/json" }, cf: { cacheTtl: 60, cacheEverything: true } });
  return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" } });
}
