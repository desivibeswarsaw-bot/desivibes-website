// Turns the Wix CMS export (seed/wix-export.json) into a Sanity import file (seed/content.ndjson).
// Images are fetched from Wix by the Sanity importer (_sanityAsset).
import { readFileSync, writeFileSync } from "node:fs";
const src = JSON.parse(readFileSync(new URL("../seed/wix-export.json", import.meta.url)));
const MEDIA = src.media;
let k = 0; const key = () => "k" + (++k).toString(36).padStart(6, "0");
const asset = (file) => file ? { _type: "image", _sanityAsset: `image@${MEDIA}${file}` } : undefined;
const slug = (s) => s ? { _type: "slug", current: s } : undefined;
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");

// Minimal HTML -> Portable Text (p, h3, ul/ol li, strong/b, em/i, a)
function htmlToPt(html) {
  if (!html) return undefined;
  const blocks = [];
  const re = /<(p|h[1-6]|li)[^>]*>([\s\S]*?)<\/\1>/gi; let m;
  const listOf = (idx) => { const before = html.slice(0, idx); const ul = before.lastIndexOf("<ul"), ol = before.lastIndexOf("<ol"); return ol > ul ? "number" : "bullet"; };
  while ((m = re.exec(html))) {
    const tag = m[1].toLowerCase(); const markDefs = []; const children = [];
    const tokens = m[2].split(/(<[^>]+>)/); const marks = [];
    for (const t of tokens) {
      if (!t) continue;
      const tm = t.match(/^<(\/?)(\w+)([^>]*)>$/);
      if (tm) {
        const [, close, name, attrs] = tm; const n = name.toLowerCase();
        if (n === "br") { children.push({ _type: "span", _key: key(), text: "\n", marks: [...marks] }); continue; }
        const mk = n === "strong" || n === "b" ? "strong" : n === "em" || n === "i" ? "em" : n === "a" ? "a" : null;
        if (!mk) continue;
        if (close) { const i = marks.map((x) => (x.startsWith("k") ? "a" : x)).lastIndexOf(mk); if (i >= 0) marks.splice(i, 1); }
        else if (mk === "a") { const href = (attrs.match(/href="([^"]+)"/) || [])[1]; const kk = key(); markDefs.push({ _type: "link", _key: kk, href: decode(href || "") }); marks.push(kk); }
        else marks.push(mk);
        continue;
      }
      children.push({ _type: "span", _key: key(), text: decode(t), marks: [...marks] });
    }
    if (!children.length) continue;
    const b = { _type: "block", _key: key(), style: tag.startsWith("h") ? "h3" : "normal", markDefs, children };
    if (tag === "li") { b.listItem = listOf(m.index); b.level = 1; }
    blocks.push(b);
  }
  return blocks.length ? blocks : undefined;
}
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)));
const docs = [];
const sl = (t) => String(t).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 60);

for (const a of src.Artists) {
  const s = a.slug || sl(a.title);
  docs.push(clean({ _id: "artist-" + s, _type: "artist", title: a.title.trim(), slug: slug(s), category: a.category, profileImage: asset(a.profileImage), heroImage: asset(a.heroImage), bio: htmlToPt(a.bio),
    photos: (a.photos || []).map((f) => ({ ...asset(f), _key: key(), caption: a.title })), genres: a.genres, languages: a.languages, eventTypes: a.eventTypes, city: a.city, country: a.country,
    travelRegion: a.travelRegion, instagramUrl: a.instagramUrl, seoDescription: a.seoDescription, featured: !!a.featured, hidden: a.published === false }));
}
for (const c of src.ServiceCategories) docs.push(clean({ _id: "service-" + c.slug, _type: "serviceCategory", title: c.title, slug: slug(c.slug), description: c.description, position: c.position, hidden: false }));
for (const p of src.Packages) docs.push(clean({ _id: "package-" + p.slug, _type: "eventPackage", title: p.title, slug: slug(p.slug), eventType: p.eventType, summary: p.summary, position: p.position, hidden: false }));
for (const s of src.SocialLinks) docs.push(clean({ _id: "social-" + sl(s.title), _type: "socialLink", title: s.title, url: s.url, position: s.position, active: !!s.active }));
const pastId = {};
for (const e of src.PastEvents) {
  const id = "past-" + e.slug; pastId[e.slug] = id;
  const desc = `<p>${e.text}</p><p><a href="${e.fienta}">Event page on Fienta</a></p>`;
  docs.push(clean({ _id: id, _type: "pastEvent", title: e.title, slug: slug(e.slug), eventDate: e.eventDate, venue: e.venue, city: e.city || "Warsaw", coverImage: asset(e.coverImage), description: htmlToPt(desc), hidden: false }));
}
const ev = src.PastEvents.find((e) => e.slug === src.GalleryPhotos_event);
for (const [pos, file] of src.GalleryPhotos) {
  docs.push(clean({ _id: `gallery-${src.GalleryPhotos_event}-${String(pos).padStart(2, "0")}`, _type: "galleryPhoto", image: asset(file), title: `Diwali Glowfest 2026 – photo ${pos}`,
    altText: "Guests celebrating at Diwali Glowfest 2026, Desi Vibes Warsaw", pastEvent: { _type: "reference", _ref: pastId[ev.slug] }, position: pos, hidden: false }));
}
writeFileSync(new URL("../seed/content.ndjson", import.meta.url), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
const count = docs.reduce((a, d) => ((a[d._type] = (a[d._type] || 0) + 1), a), {});
console.log(count, "images:", (JSON.stringify(docs).match(/_sanityAsset/g) || []).length);
