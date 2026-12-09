// Desi Vibes content layer: reads published content from Sanity (free plan) and sends form
// enquiries to /api/enquiry (Cloudflare Pages Function). Same call shapes as the old Wix layer,
// so app.js barely changed. Field names match the old Wix CMS.
export const SANITY_PROJECT_ID = "kkp3crlc";
export const SANITY_DATASET = "production";
const API = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v2025-02-19/data/query/${SANITY_DATASET}`;

// Old Wix collection name -> Sanity type, image fields, gallery fields, rich-text fields, references
const TYPES = {
  UpcomingEvents: { type: "upcomingEvent", img: ["poster"], rich: ["description"] },
  PastEvents: { type: "pastEvent", img: ["coverImage"], gal: ["photos"], rich: ["description"] },
  GalleryPhotos: { type: "galleryPhoto", img: ["image"], ref: ["pastEvent"], extra: `"videoFile": videoFile.asset->url` },
  Artists: { type: "artist", img: ["profileImage", "heroImage"], gal: ["photos"], rich: ["bio"] },
  Suppliers: { type: "supplier", img: ["logo", "heroImage"], gal: ["photos"], rich: ["bio"], refs: ["categories"] },
  ServiceCategories: { type: "serviceCategory", img: ["image"], rich: ["body"], extra: () => `"artistCards": artists[]->{_id, title, category, "slug": slug.current, "img": profileImage.asset->url, "pub": ${PUB_EXPR}}` },
  Packages: { type: "eventPackage", img: ["heroImage"], rich: ["inclusions", "addOns"] },
  SocialLinks: { type: "socialLink" },
  InstagramPosts: { type: "instagramPost" },
  Sponsors: { type: "sponsor", img: ["logo"] },
  Testimonials: { type: "testimonial", img: ["photo"] },
  BookingEnquiries: { type: "bookingEnquiry" }
};
const FIELD = /^[A-Za-z]\w*$/;

// Preview addresses (anything except the live domains) also show new items marked "preview only"
// and hide the items they replace, so the owner can check them before going live.
const LIVE_HOSTS = ["desivibes.pl", "www.desivibes.pl", "desivibes.pages.dev"];
export const PREVIEW = typeof location !== "undefined" && !LIVE_HOSTS.includes(location.hostname);
const PUB_EXPR = PREVIEW ? `(previewOnly == true || (!(hidden == true) && !(_id in *[previewOnly == true].replaces)))` : `!(hidden == true)`;

function projection(t, include = []) {
  const p = ["...", `"slug": coalesce(slug.current, slug)`, `"published": ${PUB_EXPR}`];
  (t.img || []).forEach((f) => p.push(`"${f}": ${f}.asset->url`));
  (t.gal || []).forEach((f) => p.push(`"${f}": ${f}[]{"src": asset->url, "title": caption, "type": "image"}`));
  (t.ref || []).forEach((f) => p.push(`"${f}": ${f}._ref`));
  (t.refs || []).forEach((f) => p.push(include.includes(f) ? `"${f}": ${f}[]->{_id, title, "slug": slug.current}` : `"${f}": ${f}[]._ref`));
  if (t.extra) p.push(typeof t.extra === "function" ? t.extra() : t.extra);
  return `{${p.join(", ")}}`;
}

function where(t, filters, params) {
  const parts = [`_type == "${t.type}"`, `!(_id in path("drafts.**"))`];
  (filters || []).forEach((f, i) => {
    if (f.field === "published") { parts.push(f.value ? PUB_EXPR : `!${PUB_EXPR}`); return; }
    if (!FIELD.test(f.field)) return;
    const key = `v${i}`;
    const field = (t.ref || []).includes(f.field) ? `${f.field}._ref` : f.field;
    params[key] = f.value instanceof Date ? f.value.toISOString() : f.value;
    const op = { eq: "==", ne: "!=", gt: ">", ge: ">=", lt: "<", le: "<=" }[f.op || "eq"];
    if (op) parts.push(`${field} ${op} $${key}`);
    else if (f.op === "hasSome" || f.op === "in") parts.push(`${field} in $${key}`);
  });
  return parts.join(" && ");
}

// Content is read through our own /api/q (same address as the site), so it works on every
// address (desivibes.pl, www, pages.dev, previews) without Sanity CORS settings. Direct Sanity is the fallback.
let proxyOk = true;
async function groq(query, params = {}) {
  const qs = new URLSearchParams({ query });
  for (const [k, v] of Object.entries(params)) qs.set("$" + k, JSON.stringify(v));
  if (proxyOk && /^https?:$/.test(location.protocol)) {
    try {
      const r = await fetch("/api/q?" + qs, { headers: { Accept: "application/json" } });
      if (r.ok && /json/.test(r.headers.get("content-type") || "")) return (await r.json()).result;
      if (r.status === 404 || r.status === 405) proxyOk = false;
    } catch (e) { /* fall back below */ }
  }
  const r = await fetch(API + "?" + qs, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error("Sanity " + r.status);
  return (await r.json()).result;
}

// Portable Text -> HTML (paragraphs, h3, bullet/number lists, bold, italic, links)
const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function ptToHtml(blocks) {
  if (!Array.isArray(blocks)) return typeof blocks === "string" ? blocks : "";
  let html = "", list = null;
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const b of blocks) {
    if (!b || b._type !== "block") continue;
    const defs = Object.fromEntries((b.markDefs || []).map((d) => [d._key, d]));
    const inner = (b.children || []).map((c) => {
      let t = escH(c.text).replace(/\n/g, "<br>");
      for (const m of c.marks || []) {
        if (m === "strong") t = `<strong>${t}</strong>`;
        else if (m === "em") t = `<em>${t}</em>`;
        else if (defs[m] && defs[m]._type === "link" && /^(https?:|mailto:|tel:)/.test(defs[m].href || "")) t = `<a href="${escH(defs[m].href)}" target="_blank" rel="noopener">${t}</a>`;
      }
      return t;
    }).join("");
    if (b.listItem) {
      const tag = b.listItem === "number" ? "ol" : "ul";
      if (list !== tag) { close(); html += `<${tag}>`; list = tag; }
      html += `<li>${inner}</li>`;
      continue;
    }
    close();
    const tag = b.style === "h3" || b.style === "h2" ? "h3" : "p";
    html += `<${tag}>${inner}</${tag}>`;
  }
  close();
  return html;
}

function shape(t, item) {
  if (item) (t.rich || []).forEach((f) => { item[f] = ptToHtml(item[f]); });
  return item;
}

export async function queryItems(collectionId, query = {}) {
  const t = TYPES[collectionId];
  if (!t) throw new Error("Unknown collection " + collectionId);
  const params = {};
  const order = (query.sort || []).filter((s) => FIELD.test(s.field)).map((s) => `${s.field} ${s.direction === "desc" ? "desc" : "asc"}`).join(", ");
  const limit = Math.min(Number(query.limit) || 50, 1000);
  const q = `*[${where(t, query.filters, params)}]${order ? ` | order(${order})` : ""}[0...${limit}]${projection(t, query.include)}`;
  const items = (await groq(q, params)) || [];
  return { items: items.map((i) => shape(t, i)) };
}

export async function getItemById(collectionId, itemId, { include = [] } = {}) {
  const t = TYPES[collectionId];
  if (!t) throw new Error("Unknown collection " + collectionId);
  const item = await groq(`*[_type == "${t.type}" && (_id == $id || slug.current == $id) && !(_id in path("drafts.**"))][0]${projection(t, include)}`, { id: String(itemId) });
  if (!item) throw new Error("Not found");
  return shape(t, item);
}

export async function insertItem(collectionId, data) {
  if (collectionId !== "BookingEnquiries") throw new Error("Read-only collection");
  const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  if (!r.ok) throw new Error("Enquiry failed " + r.status);
  return r.json();
}

// Image URL at a given size. Works for Sanity images and the older Wix media links.
export function imgSrc(value, width = 600, height = 600) {
  const v = typeof value === "string" ? value : (value && (value.src || value.url)) || "";
  if (!v) return "";
  if (v.startsWith("https://cdn.sanity.io/")) return `${v.split("?")[0]}?w=${width}&h=${height}&fit=crop&auto=format&q=82`;
  const m = v.match(/^https:\/\/static\.wixstatic\.com\/media\/([^/?#]+)/) || v.match(/^wix:image:\/\/v1\/([^/#]+)/);
  if (m) return `https://static.wixstatic.com/media/${m[1]}/v1/fill/w_${width},h_${height},al_c,q_90/${m[1]}`;
  return v;
}
