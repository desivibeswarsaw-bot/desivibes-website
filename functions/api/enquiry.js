// Saves website enquiries (contact, quote wizard, partner forms) into Sanity as "Booking enquiries".
// Needs a Cloudflare Pages environment variable SANITY_WRITE_TOKEN (Sanity token with Editor rights).
const PROJECT_ID = "REPLACE_PROJECT_ID";
const DATASET = "production";
const STR = ["title", "email", "phone", "eventType", "selectedItem", "city", "country", "budget", "currency", "source", "message"];

export async function onRequestPost({ request, env }) {
  const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
  if (!env.SANITY_WRITE_TOKEN) return json({ error: "Enquiries are not set up yet" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
  if (body.website) return json({ ok: true }); // honeypot field filled by bots
  const doc = { _type: "bookingEnquiry", status: "New" };
  for (const k of STR) if (body[k] != null && body[k] !== "") doc[k] = String(body[k]).slice(0, k === "message" ? 5000 : 300);
  const d = body.eventDate ? String(body.eventDate.$date || body.eventDate).slice(0, 10) : "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) doc.eventDate = d;
  if (body.guests != null && !isNaN(+body.guests)) doc.guests = Math.max(0, Math.min(100000, Math.round(+body.guests)));
  doc.consent = !!body.consent;
  if (!doc.title || !(doc.email || doc.phone)) return json({ error: "Name and email or phone are required" }, 400);
  const r = await fetch(`https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data/mutate/${DATASET}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.SANITY_WRITE_TOKEN}` },
    body: JSON.stringify({ mutations: [{ create: doc }] })
  });
  if (!r.ok) return json({ error: "Could not save" }, 502);
  return json({ ok: true });
}
