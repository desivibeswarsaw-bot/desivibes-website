// Desi Vibes website. Content comes from Sanity (edit it at /admin): UpcomingEvents, PastEvents,
// GalleryPhotos, Artists, ServiceCategories, Suppliers, Packages, SocialLinks. Upcoming events also
// sync live from Fienta (organiser 22433). Enquiries go to /api/enquiry and appear in the admin.
import { queryItems, getItemById, insertItem, imgSrc } from "/js/cms.js?v=19";

const PIC = {
  home: "/img/7a85981f40-4554e9.jpg",
  real2: "/img/d7956d464b-b8d9b1.jpg",
  concert: "/img/687f5d8130-821ea1.jpg",
  dj: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80",
  wedding: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1100&q=80",
  camera: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1100&q=80",
  bar: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1100&q=80",
  crowd: "/img/2d4fcb8832-88d119.jpg",
  sound: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1000&q=80",
  lights: "/img/4785dfaa0b-2f5ad9.jpg",
  party: "/img/be0e983814-013dd3.jpg",
  food: "https://images.unsplash.com/photo-1555244162-803834f70033?w=1000&q=80"
};
const LOGO = "/img/f0601a797b-c3fcb0.png";
const PHONE = "+48 579 310 771", WA = "https://wa.me/48579310771", EMAIL = "desivibes.warsaw@gmail.com";
// WhatsApp is switched off for now (owner's request). Set SHOW_WA = true to bring the number back everywhere.
const SHOW_WA = false;
const CHAT = SHOW_WA ? { url: WA, name: "WhatsApp", up: "WHATSAPP", icon: "whatsapp" } : { url: "https://ig.me/m/desivibez.warsaw", name: "Instagram", up: "INSTAGRAM", icon: "instagram" };
const CHAT_TXT = SHOW_WA ? "WhatsApp " + PHONE : "Instagram @desivibez.warsaw";
const chatLink = (t) => (SHOW_WA ? chatLink(t) : CHAT.url);
const isWa = (u) => /wa\.me|whatsapp/i.test(String(u || ""));
const FALLBACK_SOCIAL = [["Instagram", "https://www.instagram.com/desivibez.warsaw/"], ["Facebook", "https://www.facebook.com/desivibez.warsaw/"], ["WhatsApp", WA]];
const ARTIST_CATS = ["DJ", "Singer", "Sufi & Qawwali", "Musician", "Band", "Dancer", "MC & Host", "Comedian"];
const EVENT_TYPES = ["Wedding / Mehndi / Sangeet", "Corporate gala", "Corporate event", "Club night", "Concert", "Festival", "Cultural event", "Private celebration", "Birthday", "Other"];

const page = document.body.dataset.page;
const qs = new URLSearchParams(location.search);
const $ = (q) => document.querySelector(q);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (s) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[s]));
const safeUrl = (v) => { try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:" ? u.href : ""; } catch { return ""; } };
const ticketUrl = (v) => { const u = safeUrl(v); return /^https?:\/\/(www\.)?fienta\.com\/my(\/|$|\?)/i.test(u) ? "" : u; };
const pic = (v, w, h, f) => (v ? imgSrc(v && v.src ? v.src : v, w, h) : "") || f || "";
const picFit = (v, w, h, f) => pic(v, w, h, f).replace("fit=crop", "fit=max").replace(/\/v1\/fill\/w_(\d+),h_(\d+),al_c,/, "/v1/fit/w_$1,h_$2,");
const img = (v, w, h, f, alt, cls) => `<img loading="lazy" ${cls ? `class="${cls}" ` : ""}src="${esc(pic(v, w, h, f))}" alt="${esc(alt)}">`;
const clean = (html) => String(html || "").replace(/<\s*(script|iframe|object|embed|style)[\s\S]*?<\/\s*\1\s*>/gi, "").replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, "").replace(/javascript:/gi, "");
const dateFmt = (iso, withTime) => {
  if (!iso) return "DATE TBA";
  const d = new Date(typeof iso === "object" && iso.$date ? iso.$date : iso);
  if (isNaN(d)) return "DATE TBA";
  const o = { timeZone: "Europe/Warsaw" };
  const a = d.toLocaleDateString("en-GB", { ...o, weekday: "short", day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  return withTime ? a + " | " + d.toLocaleTimeString("en-GB", { ...o, hour: "2-digit", minute: "2-digit" }) : a;
};
const PUB = { field: "published", op: "eq", value: true };
async function q(collection, opts) {
  try { return (await queryItems(collection, opts)).items || []; } catch (e) { console.error(collection, e); return null; }
}
const loading = (txt) => `<div class="empty"><p class="muted">${esc(txt || "Loading…")}</p></div>`;
const failed = () => `<div class="empty"><h3>Content could not be loaded</h3><p>Please refresh the page.</p></div>`;
function fill(sel, html) { const el = $(sel); if (el) el.innerHTML = html; }

// Header and footer
const NAV = [["Home", "index.html"], ["Events", "events.html", [["Upcoming Events", "events.html"], ["Past Events", "events.html#past"], ["Event Photos", "gallery.html#albums"]]], ["Gallery", "gallery.html", [["Latest Photos", "gallery.html"], ["Event Albums", "gallery.html#albums"]]], ["Services", "services.html", [["Event Services", "services.html"], ["Event Planning", "packages.html"], ["Artists & DJs", "artists.html"], ["Become a Partner", "partner.html"]]], ["About Us", "about.html"], ["Contact", "contact.html"]];
const here = ((location.pathname.split("/").pop() || "index.html").split("?")[0]).replace(/^([^.]+)$/, "$1.html");
$("#site-header").innerHTML = `<header class="header"><div class="header-inner"><a class="logo" href="index.html"><img src="${LOGO}" alt="Desi Vibes logo" onerror="this.remove()"><span>DESI <b>VIBES</b><small>EVENTS &amp; ENTERTAINMENT · POLAND</small></span></a><nav id="nav" class="nav">${NAV.map(([n, l, sub]) => sub ? `<div class="nav-drop${sub.some(([, x]) => x.split("#")[0] === here) ? " active" : ""}"><a class="${sub.some(([, x]) => x.split("#")[0] === here) ? "active" : ""}" href="${l}" aria-haspopup="true">${n} <span class="caret">▾</span></a><div class="drop">${sub.map(([sn, sl]) => `<a href="${sl}">${sn}</a>`).join("")}</div></div>` : `<a class="${here === l ? "active" : ""}" href="${l}">${n}</a>`).join("")}</nav><a class="btn gold small hide-m" href="events.html">GET TICKETS ↗</a><button id="hamburger" class="menu-toggle" aria-expanded="false" aria-label="Open menu">☰</button></div></header>`;
$("#hamburger").addEventListener("click", () => { const open = $("#nav").classList.toggle("open"); $("#hamburger").setAttribute("aria-expanded", String(open)); });
$("#site-footer").innerHTML = `<footer class="footer"><div class="wrap"><div class="footergrid"><div><a class="logo" href="index.html"><img src="${LOGO}" alt="Desi Vibes logo" onerror="this.remove()"><span>DESI <b>VIBES</b><small>EVENTS &amp; ENTERTAINMENT</small></span></a><p>Desi Vibes in Poland. Based in Warsaw, connecting extraordinary entertainment and event experiences.</p><div id="social" class="social-links"></div></div><div><h4>EXPLORE</h4>${[["Upcoming Events", "events.html"], ["Artists & DJs", "artists.html"], ["Event Services", "services.html"], ["Event Planning", "packages.html"], ["Gallery", "gallery.html"]].map(([a, b]) => `<a href="${b}">${a}</a>`).join("")}</div><div><h4>CONTACT</h4>${SHOW_WA ? `<a href="tel:+48579310771">${PHONE}</a>` : ""}<a href="mailto:${EMAIL}">${EMAIL}</a><a href="contact.html">Plan Your Event</a><a href="partner.html">Become a Partner</a><a href="about.html">About Desi Vibes</a></div></div><div class="footnote">© ${new Date().getFullYear()} Desi Vibes Warsaw · All rights reserved.</div></div></footer>${SHOW_WA ? `<a class="wa-float" href="${CHAT.url}" aria-label="WhatsApp" target="_blank" rel="noopener">WhatsApp</a>` : ""}`;

let socialCache = null;
async function socialLinks() {
  if (socialCache) return socialCache;
  const items = await q("SocialLinks", { filters: [{ field: "active", op: "eq", value: true }], sort: [{ field: "position", direction: "asc" }], limit: 20 });
  const list = (items || []).map((s) => [s.title, safeUrl(s.url)]).filter((s) => s[1]);
  socialCache = (list.length ? list : FALLBACK_SOCIAL).filter((s) => SHOW_WA || !(isWa(s[1]) || /whatsapp/i.test(s[0])));
  return socialCache;
}
// Brand icons (simple single-colour SVG paths)
const SOCIAL_ICON = {
  instagram: '<path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.5a6.3 6.3 0 1 0 0 12.6 6.3 6.3 0 0 0 0-12.6zm0 10.4a4.1 4.1 0 1 1 0-8.2 4.1 4.1 0 0 1 0 8.2zm6.5-11.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
  facebook: '<path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/>',
  whatsapp: '<path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.2 8.2 0 0 1-4.1-3.6c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2 13.8 13.8 0 0 0 5.3 4.7c2 .8 2.7.9 3.7.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.9 18L.2 24l6.2-1.6A11.8 11.8 0 1 0 12 .2z"/>',
  tiktok: '<path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2-2.8V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.7 7.7 0 0 0 4.5 1.4V6.7a4.6 4.6 0 0 1-4.5-4.7z"/>',
  youtube: '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/>'
};
const socialIcon = (n) => { const k = String(n || "").toLowerCase().replace(/[^a-z]/g, ""); const d = SOCIAL_ICON[k]; return d ? `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${d}</svg>` : `<b>${esc(String(n || "?").slice(0, 1))}</b>`; };

// Line icons: every symbol character is swapped for a crisp SVG, so phones never turn them into emoji.
const SV = (d, fill) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const ICON = {
  "↗": SV('<path d="M7 17 17 7M8 7h9v9"/>'), "→": SV('<path d="M5 12h14M13 6l6 6-6 6"/>'), "←": SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'), "↓": SV('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  "✦": SV('<path d="M12 2.5c.5 4.6 2.9 7 9.5 9.5-6.6 2.5-9 4.9-9.5 9.5-.5-4.6-2.9-7-9.5-9.5 6.6-2.5 9-4.9 9.5-9.5z"/>', 1),
  "✧": SV('<path d="M12 3c.5 4.2 2.6 6.3 8 9-5.4 2.7-7.5 4.8-8 9-.5-4.2-2.6-6.3-8-9 5.4-2.7 7.5-4.8 8-9z"/>'),
  "◆": SV('<path d="M3 9.5V7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.5a2.5 2.5 0 0 0 0 5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.5a2.5 2.5 0 0 0 0-5zM14 6v12"/>'),
  "☏": SV('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  "✓": SV('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), "⌖": SV('<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  "◎": SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'), "✉": SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>'),
  "★": SV('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), "◷": SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  "♪": SV('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'), "♫": SV('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  "⚑": SV('<path d="M4 21V4h11l-1 4h6v9h-8l1-4H4"/>'), "☾": SV('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  "⚠": SV('<path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01"/>'), "♥": SV('<path d="M12 20s-8-4.9-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.1 12 20 12 20z"/>'),
  "＋": SV('<path d="M12 5v14M5 12h14"/>'),
};
const ICON_RE = new RegExp(`[${Object.keys(ICON).join("")}]\\uFE0F?`, "g");
const ICON_HAS = new RegExp(`[${Object.keys(ICON).join("")}]`);
function iconize(base) {
  if (!base || base.nodeType !== 1) return;
  const w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (ICON_HAS.test(n.nodeValue) && !n.parentNode.closest("script,style,textarea,title,option,svg,[data-noicon]") ? 1 : 2) });
  const hits = []; while (w.nextNode()) hits.push(w.currentNode);
  hits.forEach((n) => { const t = document.createElement("template"); t.innerHTML = n.nodeValue.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]).replace(ICON_RE, (c) => ICON[c[0]]); n.replaceWith(t.content); });
}
iconize(document.body);
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => (n.nodeType === 1 || n.nodeType === 3) && n.parentNode && iconize(n.nodeType === 3 ? n.parentNode : n)))).observe(document.body, { childList: true, subtree: true, characterData: false });
socialLinks().then((l) => {
  fill("#social", `<div class="soc-icons">${l.map(([n, u]) => `<a class="soc soc-${esc(String(n).toLowerCase().replace(/[^a-z]/g, ""))}" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(n)}" title="${esc(n)}">${socialIcon(n)}</a>`).join("")}</div>`);
  fill("#socialButtons", l.map(([n, u]) => `<a class="btn soc-btn soc-${esc(String(n).toLowerCase().replace(/[^a-z]/g, ""))}" target="_blank" rel="noopener" href="${esc(u)}">${socialIcon(n)}<span>${esc(n.toUpperCase())}</span></a>`).join(""));
});

// Shared blocks
const head = (label, title, sub, picture) => `<section class="pagehero" style="--hero-image:url('${picture}')"><div class="wrap"><div class="eyebrow">${label}</div><h1>${title}</h1><div class="accent-rule"></div><p>${sub}</p></div></section>`;
const section = (label, title, sub) => `<div class="section-head"><div><span class="eyebrow">${label}</span><h2>${title}</h2><p>${sub || ""}</p></div></div>`;
const cta = () => `<section class="page-cta"><div class="wrap"><span class="eyebrow">YOUR EVENT. YOUR VISION.</span><h2>LET'S CREATE SOMETHING <em style="color:var(--gold);font-style:normal">UNFORGETTABLE.</em></h2><p>Tell us the event date, location and services you need.</p><a class="btn gold" href="contact.html">PLAN YOUR EVENT ↗</a></div></section>`;

// Events
async function loadCmsEvents(limit) {
  const cutoff = new Date(Date.now() - 6 * 3600 * 1000);
  return q("UpcomingEvents", { filters: [PUB, { field: "startDate", op: "ge", value: cutoff }], sort: [{ field: "startDate", direction: "asc" }], limit: limit || 50 });
}
// ===== Fienta live sync: events published on Fienta (organiser 22433) appear here automatically =====
const FIENTA_API = "https://fienta.com/api/v1/public/events?organizer=22433&locale=en";
let fientaCache = null;
function warsawIso(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!m) return "";
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
  const shown = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return new Date(guess - (shown - guess)).toISOString();
}
function fientaCity(addr) {
  const parts = String(addr || "").split(",").map((x) => x.trim()).filter(Boolean);
  const withZip = parts.find((x) => /^\d{2}-\d{3}\s+\S/.test(x));
  const city = (withZip || parts.filter((x) => !/^województwo/i.test(x)).pop() || "").replace(/^\d{2}-\d{3}\s*/, "");
  return city.replace(/^Warszawa$/i, "Warsaw");
}
async function fientaEvents() {
  if (fientaCache) return fientaCache;
  try {
    const r = await fetch(FIENTA_API);
    const j = await r.json();
    fientaCache = (j.events || []).map((f) => ({
      _id: "f" + f.id, fientaId: f.id, source: "fienta", published: true,
      status: /sold/i.test(f.sale_status || "") ? "Sold out" : /cancel/i.test(f.event_status || "") ? "Cancelled" : /postpon/i.test(f.event_status || "") ? "Postponed" : "Scheduled",
      title: cleanTitle(f.title || "Desi Vibes event").main, tagline: cleanTitle(f.title || "").sub,
      priceFrom: ((pf) => (/^(free|0([.,]0+)?(\s*\D{1,4})?)$/i.test(pf) ? "" : pf))(String(f.price_from_string || "").replace(/^From\s+/i, "").trim()),
      startDate: f.starts_at_utc || warsawIso(f.starts_at), endDate: f.ends_at_utc || warsawIso(f.ends_at),
      venue: f.venue || "", address: String(f.address || "").split(",").map((x) => x.trim()).filter((x) => x && !/^województwo/i.test(x)).join(", "), city: fientaCity(f.address), country: "Poland",
      description: f.description || "", ticketUrl: f.buy_tickets_url || f.url || "", fientaUrl: f.url || "", poster: f.image_url || ""
    }));
  } catch (e) { console.warn("Fienta events could not be loaded", e); fientaCache = []; }
  return fientaCache;
}
const sameUrl = (a, b) => !!a && !!b && String(a).replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase() === String(b).replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase();
async function loadEvents(limit) {
  const [cms, fi] = await Promise.all([loadCmsEvents(limit), fientaEvents()]);
  if (cms === null && !fi.length) return null;
  const list = (cms || []).slice();
  fi.forEach((f) => {
    const dup = list.find((c) => sameUrl(c.ticketUrl, f.ticketUrl) || sameUrl(c.ticketUrl, f.fientaUrl) || (String(c.title || "").trim().toLowerCase() === f.title.trim().toLowerCase() && isoOf(c.startDate).slice(0, 10) === f.startDate.slice(0, 10)));
    if (dup) { dup.fientaId = f.fientaId; ["venue", "city", "description", "poster", "ticketUrl", "endDate", "tagline", "priceFrom"].forEach((k) => { if (!dup[k]) dup[k] = f[k]; }); }
    else list.push(f);
  });
  const cutoff = Date.now() - 6 * 3600e3;
  return list.filter((e) => { const t = new Date(isoOf(e.startDate)).getTime(); return !t || t >= cutoff; })
    .sort((a, b) => (new Date(isoOf(a.startDate)) - new Date(isoOf(b.startDate))) || 0).slice(0, limit || 50);
}
async function getEvent(id) {
  const merged = await loadEvents(200).catch(() => null);
  const hit = (merged || []).find((e) => e._id === id || "f" + e.fientaId === id);
  if (hit) return hit;
  if (/^f\d+$/.test(id)) return (await fientaEvents()).find((e) => e._id === id) || null;
  return getItemById("UpcomingEvents", id).catch(() => null);
}
const evParts = (iso) => {
  if (!iso) return null;
  const d = new Date(typeof iso === "object" && iso.$date ? iso.$date : iso);
  if (isNaN(d)) return null;
  const o = { timeZone: "Europe/Warsaw" };
  return {
    day: d.toLocaleDateString("en-GB", { ...o, day: "2-digit", month: "2-digit" }).replace("/", "."),
    time: d.toLocaleTimeString("en-GB", { ...o, hour: "2-digit", minute: "2-digit" })
  };
};
const evMeta = (e) => { const p = evParts(e.startDate); return p ? `DATE <b>${esc(p.day)}</b> <span class="ev-sep">|</span> START <b>${esc(p.time)}</b>` : `DATE <b>TBA</b>`; };
function eventRows(items) {
  if (items === null) return failed();
  if (!items.length) return `<div class="empty"><div class="eyebrow">DESI VIBES / WHAT'S NEXT</div><h3>Next event announcement coming soon</h3><p>Follow us on Instagram to hear first.</p><a class="btn" href="https://www.instagram.com/desivibez.warsaw/" target="_blank" rel="noopener">FOLLOW ON INSTAGRAM ↗</a></div>`;
  return `<div class="ev-list">` + items.map((e, i) => {
    const t = ticketUrl(e.ticketUrl);
    const off = /cancel|sold|postpon/i.test(e.status || "");
    const status = e.status && !/^scheduled$/i.test(e.status) ? `<span class="ev-status${off ? " off" : ""}">${esc(e.status)}</span>` : "";
    const buy = t && !off ? `<a class="btn gold small" target="_blank" rel="noopener" href="${esc(t)}">BUY TICKETS ↗</a>` : "";
    const link = `event.html?id=${encodeURIComponent(e._id)}`;
    const place = [e.venue, e.city].filter(Boolean).join(" · ");
    return `<article class="ev${i % 2 ? " flip" : ""}${e.poster ? " has-poster" : ""}" style="--i:${i}"><a class="ev-media" href="${link}" aria-label="${esc(e.title)}">${e.poster ? `<span class="ev-blur" style="background-image:url('${esc(picFit(e.poster, 600, 600))}')"></span><img loading="lazy" class="ev-full" src="${esc(picFit(e.poster, 1400, 1000))}" alt="${esc(e.title + " poster")}">` : `<div class="ev-art"><div class="pa-glow"></div><img class="pa-logo" src="${LOGO}" alt=""><span class="pa-kicker">DESI VIBES PRESENTS</span><b class="pa-title">${esc(e.title)}</b>${e.tagline ? `<span class="pa-sub">${esc(e.tagline)}</span>` : ""}</div>`}</a><div class="ev-frame">${status}<div class="ev-meta">${evMeta(e)}</div><h3><a href="${link}">${esc(e.title)}</a></h3>${e.tagline ? `<p class="ev-tag">${esc(e.tagline)}</p>` : ""}<dl class="ev-facts">${[["WHERE", place], ["LINE-UP", e.artists], ["MUSIC", e.music], ["TICKETS FROM", e.priceFrom]].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><div class="ev-actions">${buy}<a class="btn small" href="${link}">FULL DETAILS ↗</a></div></div></article>`;
  }).join("") + `</div>`;
}// Artists
const artistCards = (items) => !items.length ? `<div class="empty"><h3>No artists in this category yet</h3><p>New artist profiles are added regularly.</p></div>` :
  `<div class="cards">${items.map((a) => `<article class="card"><a href="artist.html?id=${encodeURIComponent(a._id)}"><div class="card-media">${img(a.profileImage || a.heroImage, 700, 700, PIC.dj, a.title)}</div><div class="card-body"><span class="pill">${esc(a.category || "ARTIST")}</span><h3>${esc(a.title)}</h3><p>${esc([a.city, a.country].filter(Boolean).join(", ") || "Location on request")}</p><span class="textlink">VIEW PROFILE ↗</span></div></a></article>`).join("")}</div>`;
async function loadArtists(limit) { return q("Artists", { filters: [PUB], sort: [{ field: "title", direction: "asc" }], limit: limit || 100 }); }

// Services
const CAT_PIC = { dj: PIC.dj, singers: PIC.concert, mc: PIC.party, photo: PIC.camera, sound: PIC.sound, wedding: PIC.wedding, food: PIC.food, cocktail: PIC.bar, shisha: PIC.party, club: PIC.crowd, stage: PIC.lights };
async function loadCategories() { return q("ServiceCategories", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: 50 }); }
const serviceCards = (items, limit) => items === null ? failed() : `<div class="services">${items.slice(0, limit || undefined).map((s) => `<a class="service" href="service.html?category=${encodeURIComponent(s.slug || s._id)}">${img(s.image, 900, 1100, CAT_PIC[s.slug] || PIC.lights, s.title)}<div class="overlay"><h3>${esc(s.title)} ↗</h3><p>${esc(s.description || "")}</p></div></a>`).join("")}</div>`;

// Packages
async function loadPackages() { return q("Packages", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: 50 }); }
const PKG_PIC = (t, i) => { const s = String(t || "").toLowerCase(); if (/wedd|mehndi|sangeet|shaadi/.test(s)) return PIC.wedding; if (/corporate|gala|business/.test(s)) return PIC.lights; if (/concert|live|band/.test(s)) return PIC.concert; if (/dj|party|club|night/.test(s)) return PIC.dj; if (/birthday|private|celebr/.test(s)) return PIC.party; return [PIC.crowd, PIC.home, PIC.real2][i % 3]; };
const pkgPrice = (p) => p.price ? `<div class="pkg-price">${p.showFrom === false ? "" : "<small>FROM</small>"}<b>${esc(p.price)}</b>${p.priceNote ? `<span>${esc(p.priceNote)}</span>` : ""}</div>` : (p.priceNote ? `<p class="pkg-note">${esc(p.priceNote)}</p>` : "");
const packageCards = (items, cls) => items === null ? failed() : !items.length ? `<div class="empty"><h3>Packages coming soon</h3><p>Ask us for a custom quote.</p></div>` :
  `<div class="pkg-grid${cls ? " " + cls : ""}">${items.map((p, i) => `<article class="pkg${p.price ? " priced" : ""}" style="--i:${i}"><div class="pkg-media">${img(p.heroImage, 900, 1100, PKG_PIC(p.title, i), p.title)}</div><div class="pkg-body"><span class="pkg-kicker">${esc(cls && p.eventType ? p.eventType.toUpperCase() : "SIGNATURE EXPERIENCE")}</span><h3>${esc(p.title)}</h3>${pkgPrice(p)}<p>${esc(p.summary || "")}</p>${p.inclusions ? `<div class="rich pkg-incl">${clean(p.inclusions)}</div>` : ""}${p.addOns ? `<p class="pkg-kicker" style="margin-top:12px">OPTIONAL ADD-ONS</p><div class="rich pkg-incl">${clean(p.addOns)}</div>` : ""}<a href="contact.html?type=${encodeURIComponent(/wedd/i.test(p.eventType || p.title) ? "Wedding" : "")}&service=${encodeURIComponent(p.title)}" class="btn gold small">${p.price ? "CHECK MY DATE" : "REQUEST CUSTOM QUOTE"} ↗</a></div></article>`).join("")}</div>`;
// Gallery
async function loadPast(limit) { return q("PastEvents", { filters: [PUB], sort: [{ field: "eventDate", direction: "desc" }], limit: limit || 60 }); }
const galleryCards = (items) => items === null ? failed() : !items.length ? `<div class="empty"><h3>Event memories coming soon</h3><p>Photos and videos from past Desi Vibes events will appear here.</p><a class="btn" href="https://www.instagram.com/desivibez.warsaw/" target="_blank" rel="noopener">SEE INSTAGRAM ↗</a></div>` : pastCards(items);

// Lightbox with prev / next, keyboard, swipe and counter
function openLb(list, start) {
  let i = start;
  const box = document.createElement("div");
  box.className = "lightbox lb2";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML = `<button class="lb-x" aria-label="Close">×</button>${list.length > 1 ? `<button class="lb-prev" aria-label="Previous photo">‹</button><button class="lb-next" aria-label="Next photo">›</button>` : ""}<figure><span class="lb-pic"><img alt="" draggable="false"><i class="lb-shield" aria-hidden="true"></i></span><figcaption><span class="lb-cap"></span><span class="lb-count"></span></figcaption></figure>`;
  const im = box.querySelector("img");
  const show = (k) => { i = (k + list.length) % list.length; const a = list[i]; im.src = a.dataset.full || a.getAttribute("href"); im.alt = a.dataset.alt || ""; box.querySelector(".lb-cap").textContent = a.dataset.alt || ""; box.querySelector(".lb-count").textContent = list.length > 1 ? `${i + 1} / ${list.length}` : ""; const nx = list[(i + 1) % list.length]; if (nx) { const pre = new Image(); pre.src = nx.getAttribute("href"); } };
  const close = () => { box.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("lb-open"); };
  const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); };
  box.addEventListener("click", (e) => { if (e.target.closest(".lb-next")) return show(i + 1); if (e.target.closest(".lb-prev")) return show(i - 1); if (e.target.closest(".lb-pic")) return show(i + 1); close(); });
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  document.addEventListener("keydown", key);
  document.body.classList.add("lb-open");
  document.body.appendChild(box);
  show(start);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-lb]");
  if (!a) return;
  e.preventDefault();
  const scope = a.closest(".mosaic, .photo-wall") || document;
  const list = [...scope.querySelectorAll("[data-lb]")];
  openLb(list, Math.max(0, list.indexOf(a)));
});

// Auto-size mosaic gallery: a repeating editorial rhythm of large, wide, tall and standard tiles
const MOSAIC_RHYTHM = ["big", "", "", "tall", "", "wide", "", "", "wide", "tall", "", "", "big", "", "wide", ""];
const MOSAIC_SIZE = { big: [1300, 880], wide: [1300, 440], tall: [660, 880], "": [700, 460] };
function mosaic(photos, opts) {
  const o = opts || {};
  if (!photos || !photos.length) return "";
  return `<div class="mosaic${o.cls ? " " + o.cls : ""}">${photos.map((p, i) => { const t = MOSAIC_RHYTHM[i % MOSAIC_RHYTHM.length]; const [w, h] = MOSAIC_SIZE[t]; return `<a class="tile ${t}" data-lb data-alt="${esc(p.alt || "")}" href="${esc(picFit(p.v, 1400, 1400))}" style="--d:${Math.min(i, 12) * 40}ms"><img loading="${i < 6 ? "eager" : "lazy"}" src="${esc(pic(p.v, w, h))}" alt="${esc(p.alt || "")}"><span class="tile-zoom" aria-hidden="true">⤢</span></a>`; }).join("")}</div>`;
}
const loadHighlights = (n) => q("GalleryPhotos", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: n || 24 });
const toPhotos = (items) => (items || []).filter((p) => p.image).map((p) => ({ v: p.image, alt: p.altText || p.title || "Desi Vibes event" }));

const app = $("#app");

// Pages
const HERO_VIDEO = "";
const svcList = (items) => items === null ? failed() : !items.length ? `<div class="empty"><h3>Services coming soon</h3></div>` :
  `<div class="svc-list">${items.slice(0, 8).map((s) => { const im = pic(s.image, 900, 1100, CAT_PIC[s.slug] || PIC.lights); return `<a class="svc-row rv" href="service.html?category=${encodeURIComponent(s.slug || s._id)}" data-img="${esc(im)}"><span class="svc-thumb" style="background-image:url('${esc(im)}')"></span><span class="svc-name">${esc(s.title)}</span><span class="svc-desc">${esc(s.description || "")}</span><span class="svc-go">↗</span></a>`; }).join("")}</div>`;

if (page === "index") {
  document.body.classList.add("home");
  const heroMedia = HERO_VIDEO ? `<video class="hero-video" autoplay muted loop playsinline poster="${PIC.home}"><source src="${HERO_VIDEO}" type="video/mp4"></video>` : "";
  const words = "✦ BOLLYWOOD NIGHTS ✦ PUNJABI BEATS ✦ DESI CLUB NIGHTS ✦ LIVE DHOL ✦ DIWALI ✦ HOLI ✦ NEW YEAR'S EVE ✦ INTERNATIONAL MIX ";
  app.innerHTML = `<section class="hero hero5 has-collage" style="--hero-image:url('${PIC.home}')">${heroMedia}<div class="hero-light"></div><div class="hero-collage" aria-hidden="true"><figure class="hc hc1"><img src="/img/5cd8332531-4edde2.jpg" alt=""></figure><figure class="hc hc2"><img src="/img/382e0205fc-255d91.jpg" alt=""></figure><span class="hc-tag">DIWALI GLOWFEST 2026 · WARSAW</span></div><div class="wrap"><div class="eyebrow">DESI CLUB NIGHTS · WARSAW · POLAND</div><h1>FEEL THE <em>VIBES</em><br>IN POLAND</h1><p>Bollywood, Punjabi and international Desi nights in Warsaw that people talk about for months. One dance floor, one community, one vibe.</p><div class="cta"><a class="btn gold" href="events.html">UPCOMING EVENTS ↗</a><a class="btn" href="events.html#past">PAST EVENTS ↗</a></div><div id="nextEvent"></div></div><a class="scroll-cue" href="#events" aria-label="Scroll to events"><span></span></a></section>
  <div class="marquee"><div class="marquee-track"><span>${words}</span><span aria-hidden="true">${words}</span></div></div>
  <section class="section wrap" id="events">${section("DESI VIBES CALENDAR", "UPCOMING <em>EVENTS</em>", "Our next nights, with official ticket links.")}<div id="homeEvents">${loading("Loading events…")}</div></section>
  <section class="home-stats rv"><div class="wrap"><div><b id="statEvents">15+</b><span>DESI VIBES NIGHTS</span></div><div><b>2023</b><span>BRINGING THE VIBE SINCE</span></div><div><b>WARSAW</b><span>OUR HOME</span></div></div></section>
  <section class="section wrap">${section("THE STORY SO FAR", "PAST EVENT <em>HIGHLIGHTS</em>", "A look back at recent Desi Vibes nights. Open one for photos and videos.")}<div id="homeGallery">${loading()}</div><p style="text-align:center;margin-top:30px"><a class="btn" href="events.html#past">ALL PAST EVENTS ↗</a></p></section>
  <section class="section wrap home-moments" id="homeMomentsWrap">${section("REAL PEOPLE · REAL NIGHTS", "ON THE <em>DANCE FLOOR</em>", "Moments from our latest Desi Vibes night in Warsaw.")}<div id="homeMoments"></div><p style="text-align:center;margin-top:30px"><a class="btn gold" href="gallery.html">VIEW FULL GALLERY ↗</a></p></section>
  <section class="statement rv"><div class="wrap"><p class="statement-text">We don't just throw parties. We create the nights <em>people talk about.</em></p></div></section>
  <section class="section alt"><div class="wrap feature rv"><div class="feature-media">${img("", 0, 0, PIC.real2, "Desi Vibes night in Warsaw")}</div><div><span class="eyebrow">OUR STORY</span><h2>THE DESI EXPERIENCE <em>IN POLAND.</em></h2><p>Desi Vibes brings Bollywood, Punjabi and international music to Warsaw. Every night brings the Desi community and friends from all over the world together on one dance floor, with themed nights for Diwali, Holi, Valentine's and New Year's Eve.</p><a class="btn" href="about.html">DISCOVER OUR STORY ↗</a></div></div></section>
  <section class="section wrap social-section">${section("JOIN THE COMMUNITY", "NEVER MISS A <em>NIGHT.</em>", "New events, posters and highlights are announced first on our socials.")}<div class="social-showcase rv"><div class="social-image" style="background-image:url(${PIC.home})"></div><div class="social-content"><span class="eyebrow">DESI VIBES COMMUNITY</span><h2>BE THE FIRST <em>TO KNOW.</em></h2><p>Follow us for event announcements, early tickets and highlights from every night.</p><a class="btn ig-follow" href="https://www.instagram.com/desivibez.warsaw/" target="_blank" rel="noopener"><span class="ig-ic" aria-hidden="true"></span>FOLLOW @DESIVIBEZ.WARSAW</a><div class="social-buttons" id="socialButtons"></div></div></div><div id="igFeed" class="ig-feed"></div></section>`;
  loadEvents(6).then((i) => {
    if (i && !i.length) fill("#homeEvents", `<div class="empty teaser"><div class="eyebrow">DESI VIBES / WHAT'S NEXT</div><h3>THE NEXT NIGHT IS COMING SOON</h3><p>Follow us on Instagram or message us on ${CHAT.name} to hear first when tickets go on sale.</p><a class="btn gold" href="https://www.instagram.com/desivibez.warsaw/" target="_blank" rel="noopener">FOLLOW ON INSTAGRAM ↗</a> <a class="btn" href="${CHAT.url}" target="_blank" rel="noopener">MESSAGE US ↗</a></div>`);
    else { fill("#homeEvents", eventRows(i) + `<p style="text-align:center"><a class="btn" href="events.html">ALL EVENTS ↗</a></p>`); if (typeof tagLong === "function") tagLong(); }
    const n = i && i[0];
    if (n) fill("#nextEvent", `<a class="next-ev" href="event.html?id=${encodeURIComponent(n._id)}"><span class="eyebrow">NEXT EVENT</span><span class="ev-meta">${evMeta(n)}</span><strong>${esc(n.title)}</strong><span class="next-go">VIEW ↗</span><span class="cd" data-cd="${isoOf(n.startDate)}"></span></a>`);
  });
  loadHighlights(8).then((h) => { const ph = toPhotos(h); if (ph.length) fill("#homeMoments", mosaic(ph, { cls: "short" })); else { const w = $("#homeMomentsWrap"); if (w) w.remove(); } });
  loadAllPast().then((i) => {
    if (i && i.length) { const s = $("#statEvents"); if (s) s.textContent = i.length + "+"; }
    fill("#homeGallery", galleryCards(i ? i.filter((x) => x._kind === "past").slice(0, 6) : i));
  });
}
if (page === "events") renderEventsPage();

// event page: rendered by renderEventV11() at the end of the file

if (page === "artists") {
  app.innerHTML = head("THE PEOPLE BEHIND THE EXPERIENCE", "ARTISTS & TALENT", "DJs, singers, Sufi performers, live bands, MCs, dancers and comedians.", PIC.dj) + `<section class="section wrap">${section("DISCOVER THE TALENT", "FIND YOUR <em>PERFORMER</em>", "Filter by category or search by name, city or country.")}<div class="filterbar"><input id="artistQuery" placeholder="Search name, city or country..." aria-label="Search artists"><select id="artistFilter" aria-label="Artist category"><option value="">All categories</option>${ARTIST_CATS.map((x) => `<option${qs.get("category") === x ? " selected" : ""}>${x}</option>`).join("")}</select></div><div id="artistResults">${loading()}</div></section>` + cta();
  loadArtists().then((all) => {
    if (all === null) return fill("#artistResults", failed());
    const run = () => {
      const t = $("#artistQuery").value.trim().toLowerCase(), c = $("#artistFilter").value;
      fill("#artistResults", artistCards(all.filter((a) => (!c || (a.category || "").toLowerCase().includes(c.toLowerCase())) && [a.title, a.category, a.city, a.country, (a.genres || []).join(" ")].join(" ").toLowerCase().includes(t))));
    };
    $("#artistQuery").addEventListener("input", run); $("#artistFilter").addEventListener("change", run); run();
  });
}

if (page === "artist") {
  app.innerHTML = head("DESI VIBES / ARTIST PROFILE", "ARTIST", "Artist information and booking enquiries.", PIC.dj) + `<section class="section wrap" id="artistDetail">${loading()}</section>`;
  const id = qs.get("id") || "";
  (id ? getItemById("Artists", id).catch(() => null) : Promise.resolve(null)).then((a) => {
    if (!a || a.published !== true) { fill("#artistDetail", `<div class="empty">No matching profile. <a class="textlink" href="artists.html">Return to artists</a>.</div>`); return; }
    document.title = a.title + " | Desi Vibes";
    fill(".pagehero h1", esc(a.title));
    const vids = (a.videoUrls || []).map(safeUrl).filter(Boolean);
    const photos = Array.isArray(a.photos) ? a.photos : [];
    fill("#artistDetail", `<a href="artists.html" class="back">← ALL ARTISTS</a><div class="detail">${img(a.profileImage || a.heroImage, 900, 900, PIC.dj, a.title)}<div class="copy"><span class="eyebrow">${esc(a.category || "ARTIST")}</span><h1>${esc(a.title)}</h1><p>${esc([a.city, a.country].filter(Boolean).join(", "))}</p>${(a.genres || []).length ? `<p><strong>Genres:</strong> ${esc(a.genres.join(", "))}</p>` : ""}${(a.languages || []).length ? `<p><strong>Languages:</strong> ${esc(a.languages.join(", "))}</p>` : ""}${(a.eventTypes || []).length ? `<p><strong>Events:</strong> ${esc(a.eventTypes.join(", "))}</p>` : ""}<div class="rich">${clean(a.bio) || "<p>Further profile details will be added soon.</p>"}</div><div class="inline-links"><a class="btn gold" href="contact.html?artist=${encodeURIComponent(a.title)}&service=${encodeURIComponent(a.category || "Artist booking")}">REQUEST BOOKING ↗</a>${vids.map((v, i) => `<a class="btn" target="_blank" rel="noopener" href="${esc(v)}">WATCH VIDEO${vids.length > 1 ? " " + (i + 1) : ""} ↗</a>`).join("")}${safeUrl(a.instagramUrl) ? `<a class="btn" target="_blank" rel="noopener" href="${esc(safeUrl(a.instagramUrl))}">INSTAGRAM ↗</a>` : ""}</div></div></div>${photos.length ? `<div class="photo-wall">${photos.map((p, i) => `<a data-lb data-alt="${esc(a.title)}" href="${esc(pic(p, 1600, 1600))}"><img loading="lazy" src="${esc(pic(p, 600, 600))}" alt="${esc(a.title)} photo ${i + 1}"></a>`).join("")}</div>` : ""}`);
  });
}

if (page === "services") {
  app.innerHTML = head("ENTERTAINMENT · PRODUCTION · HOSPITALITY", "EVENT SERVICES", "Specialist services for weddings, corporate galas, concerts, club nights and private parties.", PIC.lights) + `<section class="section wrap">${section("SELECT A CATEGORY", "EVERY DETAIL. <em>ONE VISION.</em>", "Click any category to open its own page.")}<div id="serviceGrid">${loading()}</div></section>` + cta();
  loadCategories().then((i) => fill("#serviceGrid", serviceCards(i)));
}

if (page === "service") {
  app.innerHTML = head("DESI VIBES / EVENT SERVICES", "SERVICE", "", PIC.lights) + `<section class="section wrap" id="serviceDetail">${loading()}</section>` + cta();
  const slug = qs.get("category") || "";
  Promise.all([loadCategories(), q("Suppliers", { filters: [PUB], sort: [{ field: "title", direction: "asc" }], limit: 100, include: ["categories"] })]).then(([cats, sups]) => {
    const s = (cats || []).find((c) => c.slug === slug || c._id === slug);
    if (!s) { fill("#serviceDetail", `<a class="back" href="services.html">← ALL SERVICES</a><div class="empty">No matching service. <a class="textlink" href="services.html">See all services</a>.</div>`); return; }
    document.title = s.title + " | Desi Vibes";
    fill(".pagehero h1", esc(s.title)); fill(".pagehero p", esc(s.description || ""));
    const list = (sups || []).filter((x) => (x.categories || []).some((c) => (c && (c._id || c)) === s._id));
    const supHtml = list.length ? `<div class="cards" style="margin-top:50px">${list.map((x) => `<article class="card"><div class="card-media">${img(x.heroImage || x.logo || (x.photos && x.photos[0]), 800, 600, CAT_PIC[s.slug] || PIC.lights, x.title)}</div><div class="card-body"><span class="pill">${esc([x.city, x.country].filter(Boolean).join(", ") || "Poland")}</span><h3>${esc(x.title)}</h3><div class="rich">${clean(x.bio)}</div><a class="textlink" href="contact.html?service=${encodeURIComponent(s.title + " – " + x.title)}">REQUEST A QUOTE ↗</a></div></article>`).join("")}</div>` : "";
    const arts = (s.artistCards || []).filter((a) => a && a.pub);
    const artHtml = arts.length ? `<div class="svc-artists">${section("MEET THE TEAM", "BOOK <em>DIRECT</em>", "")}<div class="cards">${arts.map((a) => `<a class="card" href="artist.html?id=${encodeURIComponent(a.slug || a._id)}"><div class="card-media">${img(a.img, 800, 800, PIC.dj, a.title)}</div><div class="card-body"><span class="pill">${esc(a.category || "Artist")}</span><h3>${esc(a.title)}</h3><span class="textlink">VIEW PROFILE ↗</span></div></a>`).join("")}</div></div>` : "";
    const body = clean(s.body);
    fill("#serviceDetail", `<a class="back" href="services.html">← ALL SERVICES</a><div class="feature svc-feature">${img(s.image, 1000, 750, CAT_PIC[s.slug] || PIC.lights, s.title)}<div><span class="eyebrow">EVENT SERVICES</span><h2>${esc(s.title)}</h2>${body ? `<div class="rich svc-body">${body}</div>` : `<p>${esc(s.description || "")}</p>`}${s.price ? `<p class="svc-price">${esc(s.price)}</p>` : ""}<p class="svc-ask">Send us your date, city and guest count and we will come back with a tailored quote.</p><div class="inline-links"><a class="btn gold" href="contact.html?service=${encodeURIComponent(s.title)}">REQUEST A QUOTE ↗</a>${/wedd/i.test(s.title) ? `<a class="btn" href="packages.html#weddings">SEE WEDDING PACKAGES ↗</a>` : ""}</div></div></div>${artHtml}${supHtml}`);
  });
}

// packages page: rendered by renderPlanning() at the end of the file

if (page === "gallery") {
  const id = qs.get("id");
  app.innerHTML = head("DESI VIBES / THE MEMORIES", "EVENT GALLERY", "Photos, videos and unforgettable moments from our events.", PIC.crowd) + `<section class="section wrap" id="galleryArea">${loading()}</section>` + cta();
  if (!id) {
    Promise.all([loadHighlights(20), loadPast()]).then(([h, i]) => { const ph = toPhotos(h); fill("#galleryArea", (ph.length ? section("THE BEST OF DESI VIBES", "LATEST <em>MOMENTS</em>", "Real photos from our dance floor. Tap any photo to open the full-screen viewer.") + mosaic(ph) + `<div class="gal-gap"></div>` : "") + `<div id="albums" style="scroll-margin-top:110px"></div>` + section("OUR MOMENTS", "EVENT <em>GALLERIES</em>", "Open an event to see all its photos and videos.") + galleryCards(i)); });
  } else {
    Promise.all([getItemById("PastEvents", id).catch(() => null), q("GalleryPhotos", { filters: [PUB, { field: "pastEvent", op: "eq", value: id }], sort: [{ field: "position", direction: "asc" }], limit: 200 })]).then(([g, extra]) => {
      if (!g || g.published !== true) { fill("#galleryArea", `<div class="empty">Gallery not found. <a class="textlink" href="gallery.html">All galleries →</a></div>`); return; }
      document.title = g.title + " | Desi Vibes Gallery";
      const photos = [...(Array.isArray(g.photos) ? g.photos.map((p) => ({ v: p, alt: (p && p.title) || g.title })) : []), ...(extra || []).map((p) => ({ v: p.image, alt: p.altText || p.title || g.title }))];
      const v = safeUrl(g.videoUrl);
      fill("#galleryArea", `<a class="back" href="gallery.html">← ALL GALLERIES</a><div class="detail">${img(g.coverImage || (photos[0] && photos[0].v), 1000, 750, PIC.crowd, g.title)}<div><span class="eyebrow">${esc(g.eventDate ? dateFmt(g.eventDate + "T12:00:00Z") : "")}</span><h2>${esc(g.title)}</h2><p>${esc([g.venue, g.city].filter(Boolean).join(" · "))}</p><div class="rich">${clean(g.description)}</div><div class="inline-links">${v ? `<a class="btn gold" target="_blank" rel="noopener" href="${esc(v)}">WATCH VIDEO ↗</a>` : ""}${safeUrl(g.instagramUrl) ? `<a class="btn" target="_blank" rel="noopener" href="${esc(safeUrl(g.instagramUrl))}">INSTAGRAM ↗</a>` : ""}</div></div></div>${photos.length ? `<div class="gal-head"><span class="eyebrow">THE NIGHT IN PHOTOS</span><span class="gal-count">${photos.length} PHOTOS · TAP TO VIEW FULL SCREEN</span></div>${mosaic(photos)}` : ""}`);
    });
  }
}

if (page === "about") {
  app.innerHTML = head("OUR STORY", "MORE THAN A <em style=\"color:var(--gold);font-style:normal\">PARTY.</em>", "We are the people who missed home, so we built one on a Warsaw dance floor.", PIC.home) + `
  <section class="section wrap ab-story">
    <div class="ab-story-copy rv"><span class="eyebrow">HOW IT STARTED</span><h2>IT BEGAN WITH ONE <em>FRIDAY NIGHT.</em></h2>
      <p class="ab-lead">December 2023. A small lounge in Warsaw, a few speakers, a playlist full of songs we grew up with, and a room full of people who had never met.</p>
      <p>By midnight, nobody was a stranger. Someone's mum's favourite Bollywood song came on and the whole room sang it. A Polish guest learned his first bhangra step from a student who had landed in Poland two weeks earlier. That night we understood what we were really doing: not running a party, but giving people a piece of home.</p>
      <p>Since then Desi Vibes has filled clubs across Warsaw, from Tygmont to CHILLIN, Bollywood Lounge to Jednorożec. Diwali glow parties, masquerade New Years, Holi-style colour nights, Easter after-dark. Every one of them built by a small team that still checks every song, every light and every ticket by hand.</p>
    </div>
    <figure class="ab-photo rv">${img("", 0, 0, PIC.real2, "Desi Vibes guests dancing in Warsaw")}<figcaption>Diwali Glowfest 2026 · Jednorożec Music Club</figcaption></figure>
  </section>
  <section class="ab-stats"><div class="wrap ab-stats-in" id="abStats"></div></section>
  <section class="section wrap ab-vision">
    <span class="eyebrow">OUR VISION</span>
    <blockquote class="ab-quote rv">“Wherever you are from, for one night you should feel like you belong.”</blockquote>
    <p class="ab-vision-text rv">We want Desi Vibes to be the place in Poland where South Asian culture is celebrated loudly and proudly, and where everyone is invited in: Indians, Pakistanis, Nepalis, Sri Lankans, Bangladeshis, Poles and friends from every corner of the world. Big festivals, intimate lounge nights, live artists, real hospitality. A community you can count on, not just an event you go to once.</p>
  </section>
  <section class="section ab-why"><div class="wrap">${section("WHY DESI VIBES", "WHAT MAKES A NIGHT <em>OURS.</em>", "Four promises we make every time the lights go down.")}
    <div class="ab-why-grid">${[
      ["♫", "Music that feels like home", "Bollywood, Punjabi, Bhangra and the hits you only hear at weddings back home, mixed with Afro, House and Top 40 by DJs who read the room. Our resident DJ VIRU has been doing it for more than 14 years."],
      ["✦", "Everyone is welcome", "First week in Poland or tenth year here, Desi or not, alone or with twenty friends. Our dance floor is where the Indian, Polish and international communities meet."],
      ["◈", "Every night has a story", "Neon glow, masquerade masks, Diwali lights, red-and-black Valentine's. We theme, decorate and plan each night so it feels like an occasion, not just another Friday."],
      ["✓", "Easy, safe and honest", "Tickets on Fienta with a QR code in your inbox, clear prices, trusted venues and a team you can message before, during and after the night."]
    ].map(([ic, t, d], i) => `<article class="ab-why-card rv" style="--d:${i * 90}ms"><span class="ab-ic">${ic}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}</div></div></section>
  <section class="section wrap ab-reviews hidden" id="abReviews"></section>
  <section class="section wrap ab-venues"><span class="eyebrow">WHERE WE HAVE DANCED</span><div class="ab-venue-list" id="abVenues"></div></section>
  <div id="sponsorStrip"></div>
  <section class="section wrap ab-team rv"><div class="ab-team-in"><div><span class="eyebrow">THE PEOPLE BEHIND IT</span><h2>A SMALL TEAM WITH <em>BIG NIGHTS.</em></h2><p>Organisers, DJs, photographers, dancers, hosts and friends who give up their weekends so yours are unforgettable. Want to be part of it as an artist, sponsor or volunteer?</p><div class="inline-links"><a class="btn gold" href="partner.html">WORK WITH US ↗</a><a class="btn" href="events.html">SEE UPCOMING EVENTS ↗</a></div></div></div></section>` + cta();
  Promise.all([loadPast(200), loadArtists(100)]).then(([past, artists]) => {
    const p = past || [];
    const venues = [...new Set(p.map((g) => String(g.venue || "").split(/\s+-\s+|,/)[0].trim()).filter(Boolean))];
    const first = p.map((g) => g.eventDate).filter(Boolean).sort()[0];
    const years = first ? Math.max(1, new Date().getFullYear() - Number(first.slice(0, 4))) : 0;
    const stats = [[p.length ? p.length + "+" : "15+", "NIGHTS HOSTED"], [venues.length || 7, "WARSAW VENUES"], [first ? first.slice(0, 4) : "2023", "DANCING SINCE"], ((artists || []).length >= 3 ? [(artists || []).length + "+", "RESIDENT ARTISTS"] : ["14+", "YEARS BEHIND THE DECKS"])];
    fill("#abStats", stats.map(([n, l]) => `<div class="ab-stat"><b>${esc(n)}</b><span>${l}</span></div>`).join(""));
    fill("#abVenues", venues.map((v) => `<span>${esc(v)}</span>`).join(""));
  });
  q("Testimonials", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: 9 }).then((t) => {
    if (!t || !t.length) return;
    const el = $("#abReviews"); el.classList.remove("hidden");
    el.innerHTML = section("GUEST LOVE", "IN THEIR <em>WORDS.</em>", "") + `<div class="ab-review-grid">${t.map((r) => `<figure class="ab-review rv"><blockquote>“${esc(r.quote)}”</blockquote><figcaption>${r.photo ? `<img src="${esc(pic(r.photo, 120, 120))}" alt="">` : ""}<span><b>${esc(r.title)}</b>${r.event ? `<small>${esc(r.event)}</small>` : ""}</span></figcaption></figure>`).join("")}</div>`;
  });
}

// Enquiry and partner forms → private BookingEnquiries collection
function enquiryForm(partner) {
  const pre = qs.get("artist") ? qs.get("artist") + (qs.get("service") ? " (" + qs.get("service") + ")" : "") : (qs.get("service") || "");
  return `<div class="formbox"><h3>${partner ? "BECOME A DESI VIBES PARTNER" : "REQUEST AN EVENT QUOTE"}</h3><p class="muted">${partner ? "Artists, DJs, production teams, photographers, caterers and other providers: tell us about your work. We review every application personally." : "Tell us about your event. We check availability and reply with options. Nothing is confirmed until we agree the details together."}</p>
  <form id="enquiryForm" class="formgrid" data-partner="${partner ? 1 : 0}">
  <label class="field">FULL NAME *<input required name="name" autocomplete="name" maxlength="120"></label>
  <label class="field">EMAIL *<input required name="email" type="email" autocomplete="email" maxlength="160"></label>
  <label class="field">PHONE / WHATSAPP *<input required name="phone" autocomplete="tel" maxlength="40"></label>
  ${partner ? `<label class="field">CATEGORY *<select required name="eventType">${["DJ", "Singer", "Sufi & Qawwali", "Band / Musician", "Dancer", "MC / Host", "Comedian", "Photography / Video", "Sound & Lighting", "Catering", "Bar / Bartenders", "Shisha", "Venue", "Other"].map((x) => `<option>${x}</option>`).join("")}</select></label>`
      : `<label class="field">EVENT DATE<input name="eventDate" type="date"></label>`}
  <label class="field">CITY *<input required name="city" placeholder="Warsaw" maxlength="80"></label>
  <label class="field">COUNTRY<input name="country" placeholder="Poland" maxlength="80"></label>
  ${partner ? `<label class="field full">SERVICES OFFERED / PORTFOLIO LINKS *<input required name="selectedItem" maxlength="300" placeholder="Website, Instagram, YouTube…"></label>`
      : `<label class="field">EVENT TYPE<select name="eventType">${EVENT_TYPES.map((x) => `<option>${x}</option>`).join("")}</select></label>
  <label class="field">ARTIST / SERVICE / PACKAGE<input name="selectedItem" maxlength="200" value="${esc(pre)}"></label>
  <label class="field">AUDIENCE SIZE<input name="guests" type="number" min="1" max="100000"></label>
  <label class="field">BUDGET<span style="display:flex;gap:8px"><input name="budget" maxlength="40" style="flex:1"><select name="currency" style="width:96px"><option>PLN</option><option>EUR</option><option>GBP</option><option>USD</option></select></span></label>`}
  <label class="field full">${partner ? "ABOUT YOU" : "EVENT DETAILS"} *<textarea required name="message" maxlength="3000" placeholder="${partner ? "Experience, past events, team size…" : "Venue, timings, requirements…"}"></textarea></label>
  <label class="checkrow field full"><input required type="checkbox" name="consent"> I agree that Desi Vibes may store my details to answer this enquiry.</label>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <div class="field full"><button class="btn gold" type="submit">${partner ? "SEND APPLICATION" : "SEND ENQUIRY"} ↗</button><p id="result" class="notice" aria-live="polite" hidden></p></div></form></div>
  <p class="muted" style="text-align:center;margin-top:24px">Prefer to chat? <a class="textlink" href="${CHAT.url}" target="_blank" rel="noopener">${CHAT_TXT}</a> · <a class="textlink" href="mailto:${EMAIL}">${EMAIL}</a></p>`;
}
// contact page: rendered by v6Contact() at the end of the file
if (page === "partner") app.innerHTML = head("WORK WITH DESI VIBES", "BECOME A PARTNER", "Artists, DJs, production teams, photographers, caterers and service providers can introduce themselves.", PIC.sound) + `<section class="section wrap">${enquiryForm(true)}</section>`;

document.addEventListener("submit", async (e) => {
  if (e.target.id !== "enquiryForm") return;
  e.preventDefault();
  const f = e.target, btn = f.querySelector("button[type=submit]"), out = $("#result");
  const d = Object.fromEntries(new FormData(f));
  if (d.website) return; // bot trap
  const partner = f.dataset.partner === "1";
  const rec = {
    title: d.name.trim(), email: d.email.trim(), phone: (d.phone || "").trim(), city: d.city || "", country: d.country || "",
    eventType: d.eventType || "", selectedItem: d.selectedItem || "", message: d.message || "", consent: !!d.consent,
    status: "New", source: partner ? "Partner application" : "Event enquiry (" + here + ")"
  };
  if (d.eventDate) rec.eventDate = d.eventDate;
  if (d.guests) rec.guests = Number(d.guests);
  if (d.budget) { rec.budget = d.budget; rec.currency = d.currency || ""; }
  btn.disabled = true; btn.textContent = "SENDING…";
  try {
    await insertItem("BookingEnquiries", rec);
    f.querySelectorAll("input,select,textarea,button").forEach((x) => (x.disabled = true));
    out.hidden = false; out.textContent = "Thank you! Your " + (partner ? "application" : "enquiry") + " has been received. We will reply soon by email or phone.";
    btn.textContent = "SENT ✓";
  } catch (err) {
    console.error(err);
    out.hidden = false; out.textContent = "Sorry, it could not be sent. Please try again or message us on " + CHAT_TXT + ".";
    btn.disabled = false; btn.textContent = partner ? "SEND APPLICATION ↗" : "SEND ENQUIRY ↗";
  }
});
// v5 runtime: header on scroll, reveal on scroll, service hover preview
(function v5() {
  const hdr = document.querySelector(".header");
  const onScroll = () => { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const seen = (el) => el.classList.add("in");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    const watch = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    watch();
    new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  } else {
    document.querySelectorAll(".rv").forEach(seen);
  }
  setTimeout(() => document.querySelectorAll(".rv").forEach(seen), 2500);
  const fl = document.querySelector(".svc-float");
  if (fl && window.matchMedia("(hover:hover)").matches) {
    const im = fl.querySelector("img");
    document.addEventListener("mousemove", (e) => { fl.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 120}px)`; });
    document.addEventListener("mouseover", (e) => {
      const row = e.target.closest(".svc-row");
      if (row && row.dataset.img) { im.src = row.dataset.img; fl.classList.add("on"); } else if (!e.target.closest(".svc-list")) { fl.classList.remove("on"); }
    });
  }
})();
// ===== v6 features: quote wizard, event extras, filters, countdowns, mobile bar, FAQ & privacy =====
function isoOf(v) { if (!v) return ""; const d = new Date(typeof v === "object" && v.$date ? v.$date : v); return isNaN(d) ? "" : d.toISOString(); }
function cdText(iso) {
  const ms = new Date(iso) - Date.now();
  if (!(ms > 0)) return "";
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  return [[d, "DAYS"], [h, "HRS"], [m, "MIN"], [s, "SEC"]].map(([n, l]) => `<span class="cd-u"><b>${String(n).padStart(2, "0")}</b><i>${l}</i></span>`).join("");
}
setInterval(() => document.querySelectorAll("[data-cd]").forEach((el) => { el.innerHTML = cdText(el.dataset.cd); }), 1000);

function v6Events(items) {
  if (!items || !items.length) return fill("#eventsList", eventRows(items));
  const mk = (e) => { const d = new Date(isoOf(e.startDate)); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { timeZone: "Europe/Warsaw", month: "long", year: "numeric" }).toUpperCase(); };
  const months = [...new Set(items.map(mk).filter(Boolean))];
  const cities = [...new Set(items.map((e) => (e.city || "").trim()).filter(Boolean))];
  const bar = `<div class="ev-filter"><button class="chip on" data-f="all">ALL EVENTS</button>${months.map((m) => `<button class="chip" data-f="m:${esc(m)}">${esc(m)}</button>`).join("")}${cities.length > 1 ? cities.map((c) => `<button class="chip" data-f="c:${esc(c)}">${esc(c.toUpperCase())}</button>`).join("") : ""}</div><div id="evFiltered"></div>`;
  fill("#eventsList", bar);
  const render = (f) => fill("#evFiltered", eventRows(items.filter((e) => f === "all" || (f.startsWith("m:") && mk(e) === f.slice(2)) || (f.startsWith("c:") && (e.city || "").trim() === f.slice(2)))));
  render("all");
  document.querySelector(".ev-filter").addEventListener("click", (ev) => {
    const b = ev.target.closest(".chip"); if (!b) return;
    document.querySelectorAll(".ev-filter .chip").forEach((x) => x.classList.toggle("on", x === b));
    render(b.dataset.f);
  });
}

function icsFor(e) {
  const s = new Date(isoOf(e.startDate)); const en = e.endDate ? new Date(isoOf(e.endDate)) : new Date(s.getTime() + 5 * 3600e3);
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const loc = [e.venue, e.city, e.country].filter(Boolean).join(", ");
  const esc2 = (t) => String(t || "").replace(/[,;\\]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Desi Vibes//Events//EN", "BEGIN:VEVENT", "UID:" + e._id + "@desivibes", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(s), "DTEND:" + f(en), "SUMMARY:" + esc2(e.title), "LOCATION:" + esc2(loc), "URL:" + location.href, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
function v6Event(e) {
  const iso = isoOf(e.startDate);
  const loc = [e.venue, e.city, e.country].filter(Boolean).join(", ");
  const s = iso ? new Date(iso) : null;
  const gcal = s ? "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.title) + "&dates=" + s.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "") + "/" + new Date(s.getTime() + 5 * 3600e3).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "") + "&location=" + encodeURIComponent(loc) + "&details=" + encodeURIComponent(location.href) : "";
  const copy = document.querySelector("#eventDetail .copy");
  if (copy) {
    const box = document.createElement("div");
    box.className = "ev-extras";
    box.innerHTML = `${iso && new Date(iso) > new Date() ? `<div class="cd-wrap"><span class="eyebrow">STARTS IN</span><div class="cd" data-cd="${iso}">${cdText(iso)}</div></div>` : ""}<div class="ev-tools">${s ? `<button class="btn small" id="icsBtn">ADD TO CALENDAR ↓</button><a class="btn small" target="_blank" rel="noopener" href="${esc(gcal)}">GOOGLE CALENDAR ↗</a>` : ""}<button class="btn small" id="shareBtn">SHARE ↗</button><a class="btn small" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(e.title + " " + location.href)}">SEND ON WHATSAPP ↗</a></div>`;
    copy.appendChild(box);
    const ib = box.querySelector("#icsBtn");
    if (ib) ib.addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([icsFor(e)], { type: "text/calendar" })); a.download = (e.slug || "desi-vibes-event") + ".ics"; a.click(); });
    box.querySelector("#shareBtn").addEventListener("click", async (ev) => {
      try { if (navigator.share) { await navigator.share({ title: e.title, url: location.href }); return; } await navigator.clipboard.writeText(location.href); ev.target.textContent = "LINK COPIED ✓"; } catch (x) {}
    });
  }
  const det = document.querySelector("#eventDetail");
  if (det && loc) det.insertAdjacentHTML("beforeend", `<div class="ev-map rv"><div class="ev-map-head"><span class="eyebrow">VENUE</span><h3>${esc(loc)}</h3><a class="textlink" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}">OPEN IN GOOGLE MAPS ↗</a></div><iframe title="Map of ${esc(loc)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(loc)}&output=embed"></iframe></div>`);
  const t = ticketUrl(e.ticketUrl);
  const ld = { "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: iso || undefined, endDate: e.endDate ? isoOf(e.endDate) : undefined, eventStatus: /cancel/i.test(e.status || "") ? "https://schema.org/EventCancelled" : /postpon/i.test(e.status || "") ? "https://schema.org/EventPostponed" : "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", location: { "@type": "Place", name: e.venue || e.city || "Poland", address: { "@type": "PostalAddress", addressLocality: e.city || "", addressCountry: e.country || "PL" } }, image: [pic(e.poster, 1200, 1200, PIC.party)], description: String(e.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300) || e.title, organizer: { "@type": "Organization", name: "Desi Vibes", url: location.origin }, performer: e.artists ? { "@type": "PerformingGroup", name: e.artists } : undefined, offers: t ? { "@type": "Offer", url: t, availability: /sold/i.test(e.status || "") ? "https://schema.org/SoldOut" : "https://schema.org/InStock" } : undefined };
  const sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
}

const WZ_TYPES = [["Club night / party", "✦"], ["Wedding / Mehndi / Sangeet", "♥"], ["Corporate event / gala", "◆"], ["Birthday / private celebration", "★"], ["Concert / festival", "♪"], ["Something else", "+"]];
const WZ_SERVICES = ["DJ", "Singer / live band", "MC / host", "Dhol / dancers", "Sound & lighting", "Stage & LED screens", "Photography & video", "Décor", "Catering", "Bar / cocktails", "Venue", "Full event planning"];
function v6Contact() {
  const pre = [qs.get("artist"), qs.get("service")].filter(Boolean).join(" · ");
  app.innerHTML = head("MAKE IT HAPPEN", "PLAN YOUR EVENT", "Answer four quick questions and get a tailored proposal from the Desi Vibes team.", PIC.wedding) + `<section class="section wrap"><div class="wz" id="wz">
  <div class="wz-progress"><span style="width:25%"></span></div><div class="wz-steps-label"><span class="on">EVENT</span><span>DETAILS</span><span>SERVICES</span><span>CONTACT</span></div>
  <form id="quoteWizard" novalidate>
  <div class="wz-step on" data-s="1"><h2>WHAT ARE YOU <em>CELEBRATING?</em></h2><div class="wz-types">${WZ_TYPES.map(([t, i]) => `<label class="wz-type"><input type="radio" name="eventType" value="${esc(t)}"><span class="wz-ico">${i}</span><span>${esc(t)}</span></label>`).join("")}</div></div>
  <div class="wz-step" data-s="2"><h2>TELL US THE <em>DETAILS</em></h2><div class="formgrid"><label class="field">EVENT DATE<input type="date" name="eventDate"></label><label class="field">CITY *<input name="city" placeholder="Warsaw" maxlength="80"></label><label class="field">NUMBER OF GUESTS<input type="number" name="guests" min="1" max="100000" placeholder="150"></label><label class="field">BUDGET (OPTIONAL)<span style="display:flex;gap:8px"><input name="budget" maxlength="40" style="flex:1" placeholder="e.g. 20 000"><select name="currency" style="width:96px"><option>PLN</option><option>EUR</option><option>GBP</option><option>USD</option></select></span></label></div></div>
  <div class="wz-step" data-s="3"><h2>WHAT DO YOU <em>NEED?</em></h2><p class="muted">Choose everything that applies. We can handle one service or the whole event.</p><div class="wz-chips">${WZ_SERVICES.map((x) => `<label class="wz-chip"><input type="checkbox" name="svc" value="${esc(x)}"><span>${esc(x)}</span></label>`).join("")}</div>${pre ? `<p class="notice" style="margin-top:18px">Selected: ${esc(pre)}</p>` : ""}</div>
  <div class="wz-step" data-s="4"><h2>WHERE CAN WE <em>REACH YOU?</em></h2><div class="formgrid"><label class="field">FULL NAME *<input name="name" autocomplete="name" maxlength="120"></label><label class="field">EMAIL *<input name="email" type="email" autocomplete="email" maxlength="160"></label><label class="field">PHONE / WHATSAPP *<input name="phone" autocomplete="tel" maxlength="40"></label><label class="field">VENUE (IF KNOWN)<input name="venue" maxlength="160"></label><label class="field full">ANYTHING ELSE?<textarea name="message" maxlength="3000" placeholder="Timings, theme, special requests…"></textarea></label><label class="checkrow field full"><input type="checkbox" name="consent"> I agree that Desi Vibes may store my details to answer this enquiry (<a class="textlink" href="privacy.html">privacy policy</a>).</label><input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"></div></div>
  <p class="wz-err" aria-live="polite"></p>
  <div class="wz-nav"><button type="button" class="btn" id="wzBack" hidden>← BACK</button><button type="button" class="btn gold" id="wzNext">CONTINUE →</button><button type="submit" class="btn gold" id="wzSend" hidden>SEND MY REQUEST ↗</button></div>
  </form>
  <div class="wz-done" hidden><span class="wz-ico big">✓</span><h2>THANK <em>YOU!</em></h2><p>Your request is with the Desi Vibes team. We usually reply within one working day by email or phone.</p><a class="btn gold" href="${CHAT.url}" target="_blank" rel="noopener">CHAT ON ${CHAT.up} NOW ↗</a> <a class="btn" href="events.html">SEE UPCOMING EVENTS ↗</a></div>
  </div><p class="muted" style="text-align:center;margin-top:28px">Prefer to talk? <a class="textlink" href="${CHAT.url}" target="_blank" rel="noopener">${CHAT_TXT}</a> · <a class="textlink" href="mailto:${EMAIL}">${EMAIL}</a></p></section>`;
  let step = 1;
  const f = $("#quoteWizard"), err = $(".wz-err");
  const show = () => {
    f.querySelectorAll(".wz-step").forEach((s) => s.classList.toggle("on", Number(s.dataset.s) === step));
    document.querySelectorAll(".wz-steps-label span").forEach((s, i) => s.classList.toggle("on", i < step));
    $(".wz-progress span").style.width = step * 25 + "%";
    $("#wzBack").hidden = step === 1; $("#wzNext").hidden = step === 4; $("#wzSend").hidden = step !== 4; err.textContent = "";
    const top = $("#wz").getBoundingClientRect().top + scrollY - 120; if (scrollY > top) scrollTo({ top, behavior: "smooth" });
  };
  const check = () => {
    const d = new FormData(f);
    if (step === 1 && !d.get("eventType")) return "Please choose the type of event.";
    if (step === 2 && !String(d.get("city") || "").trim()) return "Please tell us the city.";
    if (step === 4) {
      if (!String(d.get("name") || "").trim()) return "Please enter your name.";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.get("email") || ""))) return "Please enter a valid email.";
      if (String(d.get("phone") || "").trim().length < 6) return "Please enter your phone or WhatsApp number.";
      if (!d.get("consent")) return "Please tick the consent box.";
    }
    return "";
  };
  const pt = qs.get("type"); if (pt) { const r = [...f.querySelectorAll('input[name="eventType"]')].find((x) => x.value === pt); if (r) { r.checked = true; step = 2; show(); } }
  f.addEventListener("change", (e) => { if (e.target.name === "eventType" && step === 1) { step = 2; show(); } });
  $("#wzNext").addEventListener("click", () => { const m = check(); if (m) { err.textContent = m; return; } step++; show(); });
  $("#wzBack").addEventListener("click", () => { step--; show(); });
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = check(); if (m) { err.textContent = m; return; }
    const d = new FormData(f);
    if (d.get("website")) return;
    const svcs = d.getAll("svc");
    const rec = { title: String(d.get("name")).trim(), email: String(d.get("email")).trim(), phone: String(d.get("phone")).trim(), city: String(d.get("city") || "").trim(), country: "Poland", eventType: String(d.get("eventType") || ""), selectedItem: [pre, svcs.join(", ")].filter(Boolean).join(" | "), message: [d.get("venue") ? "Venue: " + d.get("venue") : "", String(d.get("message") || "")].filter(Boolean).join("\n"), consent: true, status: "New", source: "Quote wizard (contact.html)" };
    if (d.get("eventDate")) rec.eventDate = String(d.get("eventDate"));
    if (d.get("guests")) rec.guests = Number(d.get("guests"));
    if (d.get("budget")) { rec.budget = String(d.get("budget")); rec.currency = String(d.get("currency") || ""); }
    const b = $("#wzSend"); b.disabled = true; b.textContent = "SENDING…";
    try {
      await insertItem("BookingEnquiries", rec);
      f.hidden = true; document.querySelector(".wz-progress span").style.width = "100%"; $(".wz-done").hidden = false;
    } catch (x) {
      console.error(x); err.textContent = "Sorry, it could not be sent. Please try again or message us on " + CHAT_TXT + "."; b.disabled = false; b.textContent = "SEND MY REQUEST ↗";
    }
  });
}

const FAQS = [
  ["EVENTS & TICKETS", [["Where do I buy tickets?", "Every event page has a Buy Tickets button that opens our official Fienta ticket page. Tickets are only sold there or at the door if stated on the event page."], ["Is there an age limit?", "Most club nights are 18+ and a valid ID may be checked at the entrance. The event page states any different age rule."], ["Is there a dress code?", "Smart and stylish. Many guests love to dress up in Indo-western or festive outfits. Sportswear may be refused at some venues."], ["Can I get a refund?", "Refunds follow the terms on the Fienta ticket page. If an event is cancelled you will be refunded through Fienta."]]],
  ["BOOKINGS & SERVICES", [["Which cities do you cover?", "We are based in Warsaw and work across Poland. Events in other European countries are possible on request."], ["How far ahead should I book?", "For weddings and large events, 2–6 months ahead is ideal. For DJs and smaller events, a few weeks is often enough, so just ask."], ["Do you have fixed prices?", "Every event is different, so we send a tailored quote based on date, city, guests and services. Use the Plan Your Event form or send us a message."], ["Can you organise the whole event?", "Yes. We can handle artists, DJs, sound, lighting, stage, décor, photography and coordination as one team."]]]
];
function v6Faq() {
  app.innerHTML = head("GOOD TO KNOW", "FAQ", "Answers to the questions we hear most about our events and services.", PIC.crowd) + `<section class="section wrap faq">${FAQS.map(([g, qs2]) => `<div class="faq-group rv"><span class="eyebrow">${g}</span>${qs2.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`).join("")}<div class="faq-more rv"><h3>STILL HAVE A QUESTION?</h3><a class="btn gold" href="${CHAT.url}" target="_blank" rel="noopener">ASK ON ${CHAT.up} ↗</a> <a class="btn" href="contact.html">PLAN YOUR EVENT ↗</a></div></section>`;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.flatMap(([, l]) => l.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))) };
  const sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
}
function v6Privacy() {
  const upd = "12 November 2026";
  app.innerHTML = head("YOUR DATA", "PRIVACY POLICY", "How Desi Vibes handles personal data sent through this website.", PIC.lights) + `<section class="section wrap legal"><p class="muted">Last updated: ${upd}</p>
  <h3>Who we are</h3><p>This website is run by Desi Vibes, Warsaw, Poland. Contact: <a class="textlink" href="mailto:${EMAIL}">${EMAIL}</a>${SHOW_WA ? ", " + PHONE : ""}.</p>
  <h3>What we collect</h3><p>When you send an enquiry or partner application we receive the details you enter: name, email, phone, city, event information and your message. We do not sell your data.</p>
  <h3>Why we use it</h3><p>Only to answer your enquiry, prepare a quote and organise the event you ask about (GDPR Art. 6(1)(b) and your consent, Art. 6(1)(a)).</p>
  <h3>Where it is stored</h3><p>Enquiries are stored in our private Wix database, which only our team can access. Ticket purchases are handled by Fienta under their own privacy policy.</p>
  <h3>How long we keep it</h3><p>Up to 24 months after our last contact, unless the law requires longer (for example invoices).</p>
  <h3>Your rights</h3><p>You can ask to see, correct or delete your data, withdraw consent, or object at any time by emailing us. You can also complain to the Polish data protection authority (UODO).</p>
  <h3>Cookies</h3><p>This site uses only technical cookies and storage needed for it to work. Embedded maps and the Fienta ticket window may set their own cookies when you use them.</p></section>`;
}

if (page === "faq") v6Faq();
if (page === "privacy") v6Privacy();

(function v6Global() {
  if (!document.querySelector(".mbar")) document.body.insertAdjacentHTML("beforeend", `<nav class="mbar" aria-label="Quick actions"><a href="events.html"><span>◆</span>TICKETS</a><a href="${CHAT.url}" target="_blank" rel="noopener"><span>${socialIcon(CHAT.icon)}</span>${CHAT.up}</a><a class="mbar-gold" href="contact.html"><span>✉</span>GET A QUOTE</a></nav>`);
  const fc = document.querySelectorAll(".footergrid > div");
  const last = fc[fc.length - 1];
  if (last && !last.querySelector('a[href="faq.html"]')) last.insertAdjacentHTML("beforeend", `<a href="faq.html">FAQ</a><a href="privacy.html">Privacy Policy</a>`);
})();
if (page === "contact") v6Contact();

// ===== One Events page: upcoming events on top, then every past event (newest first) =====
function renderEventsPage() {
  app.innerHTML = head("DESI VIBES / WHAT'S ON", "EVENTS", "Upcoming Desi Vibes nights with official ticket links, and every event we have hosted so far.", PIC.party) + `<section class="section wrap" id="upcoming">${section("COMING UP", "UPCOMING <em>EVENTS</em>", "")}<div id="eventsList">${loading("Loading events…")}</div></section><section class="section wrap past-wrap" id="past">${section("THE STORY SO FAR", "PAST <em>EVENTS</em>", "Every Desi Vibes night, newest first. Open one to see photos and videos.")}<div id="pastList">${loading()}</div></section>` + cta();
  loadEvents(50).then((i) => { v6Events(i); tagLong(); });
  loadAllPast().then((i) => { fill("#pastList", i === null ? failed() : i.length ? pastCards(i) : `<div class="empty"><p>Photos from our events are coming soon.</p></div>`); tagLong(); });
}
async function loadAllPast() {
  const now = Date.now() - 6 * 3600e3;
  const [p, u] = await Promise.all([loadPast(200), q("UpcomingEvents", { filters: [PUB], sort: [{ field: "startDate", direction: "desc" }], limit: 100 })]);
  if (p === null && u === null) return null;
  const norm = (s) => String(s || "").trim().toLowerCase();
  const list = (p || []).map((x) => ({ ...x, _kind: "past", _t: new Date((x.eventDate || "") + "T12:00:00Z").getTime() || 0 }));
  (u || []).forEach((x) => {
    const t = new Date(isoOf(x.startDate)).getTime();
    if (!t || t >= now) return;
    const day = new Date(t).toISOString().slice(0, 10);
    if (!list.some((y) => norm(y.title) === norm(x.title) || y.eventDate === day)) list.push({ ...x, _kind: "up", _t: t });
  });
  return list.sort((a, b) => b._t - a._t);
}
function pastRows(items) {
  return `<div class="ev-list">` + items.map((g, i) => {
    const link = g._kind === "up" ? `event.html?id=${encodeURIComponent(g._id)}` : `gallery.html?id=${encodeURIComponent(g._id)}`;
    const d = new Date(g._t);
    const day = g._t ? d.toLocaleDateString("en-GB", { timeZone: "Europe/Warsaw", day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, ".") : "";
    const place = [g.venue, g.city].filter(Boolean).join(" · ");
    const photo = g.coverImage || g.poster || (Array.isArray(g.photos) && g.photos[0]);
    return `<article class="ev past${i % 2 ? " flip" : ""}" style="--i:${Math.min(i, 6)}"><a class="ev-media" href="${link}" aria-label="${esc(g.title)}">${img(photo, 1400, 800, PIC.crowd, g.title)}</a><div class="ev-frame"><span class="ev-status off">PAST EVENT</span><div class="ev-meta">DATE <b>${esc(day || "—")}</b></div><h3><a href="${link}">${esc(g.title)}</a></h3><p class="ev-lines">${esc(place)}</p><div class="ev-actions"><a class="btn small" href="${link}">${g._kind === "up" ? "EVENT DETAILS" : "PHOTOS &amp; DETAILS"} ↗</a></div></div></article>`;
  }).join("") + `</div>`;
}
function tagLong() { document.querySelectorAll(".ev h3").forEach((h) => { if (h.textContent.length > 34) h.classList.add("long"); }); }
document.addEventListener("click", (e) => { if (e.target.closest(".ev-filter .chip")) setTimeout(tagLong, 0); });

// ===== Event Planning: one section per event type, each with its own quotation button =====
const PLAN_TYPES = [
  { id: "club", type: "Club night / party", title: "CLUB EVENTS", pic: () => PIC.dj, text: "Bollywood, Punjabi and international club nights, from a single DJ set to a full themed night like the ones we run in Warsaw.", items: ["DJs, MCs and live dhol", "Venue booking and promotion", "Sound, lights and LED screens", "Ticketing and guest list", "Themed décor and photo zones"] },
  { id: "corporate", type: "Corporate event / gala", title: "CORPORATE EVENTS", pic: () => PIC.lights, text: "Company parties, Diwali celebrations for teams, galas, product launches and conferences with Indian entertainment.", items: ["Host / MC in English, Polish or Hindi", "Stage, sound and lighting", "Bollywood dancers and live acts", "Catering and bar service", "Photo and video coverage"] },
  { id: "wedding", type: "Wedding / Mehndi / Sangeet", title: "WEDDING EVENTS", pic: () => PIC.wedding, text: "Mehndi, sangeet, haldi, baraat and reception. We plan the music and entertainment so your family can enjoy every moment.", items: ["DJ and live singers for every function", "Dhol for the baraat", "Sangeet choreography and dancers", "Décor, stage and mandap partners", "Photography, video and catering partners"] },
  { id: "private", type: "Birthday / private celebration", title: "BIRTHDAYS & PRIVATE PARTIES", pic: () => PIC.party, text: "Birthdays, anniversaries, engagements and house parties with the same energy as our club nights.", items: ["DJ or live music", "Sound and party lighting", "Décor and cake table setup", "Catering, bar and shisha partners", "Photographer on request"] },
  { id: "concert", type: "Concert / festival", title: "CONCERTS & FESTIVALS", pic: () => PIC.concert, text: "Concerts with Indian and Punjabi artists, cultural festivals and Holi or Diwali open-air events.", items: ["Artist booking and logistics", "Stage, LED and concert sound", "Ticketing and promotion", "Security and crew coordination", "Food and vendor partners"] },
  { id: "other", type: "Something else", title: "SOMETHING ELSE?", pic: () => PIC.crowd, text: "Religious celebrations, community events, restaurant nights or an idea of your own. Tell us what you need and we will put it together.", items: ["Any single service or the full event", "Warsaw and all of Poland", "One contact from start to finish"] }
];
function renderPlanning() {
  app.innerHTML = head("TAILORED TO YOUR EVENT", "EVENT PLANNING", "Club nights, corporate events, weddings and private celebrations. Choose your event and get a quotation.", PIC.wedding) +
    `<section class="section wrap"><div class="plan-nav"><a class="chip chip-gold" href="#weddings">WEDDING PACKAGES</a>${PLAN_TYPES.map((t) => `<a class="chip" href="#${t.id}">${t.title}</a>`).join("")}</div>
    <div class="plan-list">${PLAN_TYPES.map((t, i) => `<article class="plan rv${i % 2 ? " flip" : ""}" id="${t.id}"><div class="plan-media">${img("", 0, 0, t.pic(), t.title)}</div><div class="plan-body"><span class="eyebrow">EVENT TYPE</span><h2>${t.title}</h2><p>${t.text}</p><ul>${t.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><div class="plan-cta"><a class="btn gold" href="contact.html?type=${encodeURIComponent(t.type)}">GET A QUOTATION ↗</a>${/^wedding/.test(t.id) ? `<a class="btn" href="#weddings">SEE WEDDING PACKAGES ↗</a>` : `<a class="btn" href="${CHAT.url}" target="_blank" rel="noopener">ASK ON ${CHAT.up} ↗</a>`}</div></div></article>`).join("")}</div></section>
    <section class="section wrap" id="weddings" style="scroll-margin-top:110px" hidden>${section("WEDDINGS", "WEDDING <em>PACKAGES</em>", "Two DJs, live dhol and an English-speaking host in every package, with music for Polish and Indian guests alike. Prices are starting points, confirmed once we know your date, venue, guest count and final setup.")}<div id="weddingList"></div></section>
    <section class="section wrap">${section("PACKAGES", "SIGNATURE <em>PACKAGES</em>", "Ready-made starting points. Every package is quoted to your event.")}<div id="packageList">${loading()}</div></section>`;
  loadPackages().then((i) => {
    if (!i) { fill("#packageList", packageCards(i)); return; }
    const isWed = (p) => /wedding/i.test(p.eventType || "") && (p.price || /add|extra/i.test(p.eventType || ""));
    const wed = i.filter(isWed);
    if (wed.length) { document.getElementById("weddings").hidden = false; fill("#weddingList", packageCards(wed, "wed")); }
    fill("#packageList", packageCards(i.filter((p) => !isWed(p))));
    if (location.hash === "#weddings") document.getElementById("weddings").scrollIntoView();
  });
}
if (page === "packages") renderPlanning();

// ===== v11 event page: clear headings for every detail, booking box, FAQ and photos =====
const EV_DEFAULTS = {
  music: "Bollywood · Punjabi · Desi hits",
  ageLimit: "18+ · valid ID required",
  dressCode: "Dress to impress · Desi or party outfits welcome",
  about: "<p>Desi Vibes brings the biggest Bollywood, Punjabi and Desi party energy to Poland. Expect a packed dance floor, the songs you know by heart and a warm crowd of Desi friends and people from all over the world. Come with your friends, or come alone and leave with new ones.</p>",
  highlights: ["Bollywood, Punjabi and Desi hits all night", "DJs who know how to keep the dance floor full", "A friendly, international crowd", "Great photo moments to share with friends", "Easy online tickets with QR entry", "Hosted by the Desi Vibes team since 2023"],
  goodToKnow: ["Buy your ticket online on Fienta. It arrives by email with a QR code.", "Show the QR code on your phone at the door. No printing needed.", "Bring a valid ID. You may be asked to show it at entry.", "Questions before the night? Message us on " + CHAT_TXT + "."],
  faq: [["How do I get my ticket?", "Click BUY TICKETS. You pay securely on Fienta and your ticket is emailed to you straight away with a QR code."], ["Can I buy a ticket at the door?", "Buy online to be sure of your place. Door sales depend on availability on the night."], ["Can I book a table or come with a big group?", "Yes. Message us with the number of guests and we will help you plan it."], ["Who can I contact if I have a question?", (SHOW_WA ? "Our team answers on WhatsApp at " + PHONE + " and" : "Our team answers") + " on Instagram @desivibez.warsaw."]]
};
const evLines = (v) => String(v || "").split(/\r?\n/).map((x) => x.replace(/^[-•*✦\s]+/, "").trim()).filter(Boolean);
function evFaq(v) {
  const out = []; let cur = null;
  evLines(v).forEach((l) => {
    const qm = l.match(/^q[:.)-]\s*(.+)$/i), am = l.match(/^a[:.)-]\s*(.+)$/i);
    if (qm) { cur = [qm[1], ""]; out.push(cur); } else if (am && cur) cur[1] = (cur[1] + " " + am[1]).trim(); else if (cur) cur[1] = (cur[1] + " " + l).trim();
  });
  return out.filter((x) => x[0] && x[1]);
}
const evTime = (v) => { const p = evParts(v); return p ? p.time : ""; };
const evLongDate = (v) => { const iso = isoOf(v); if (!iso) return ""; return new Date(iso).toLocaleDateString("en-GB", { timeZone: "Europe/Warsaw", weekday: "long", day: "numeric", month: "long", year: "numeric" }); };
function renderEventV11() {
  app.innerHTML = `<section class="evx-hero" id="evxHero"><div class="wrap">${loading("Loading event…")}</div></section><div id="eventDetail"></div>`;
  const id = qs.get("id") || "";
  Promise.all([id ? getEvent(id) : Promise.resolve(null), loadHighlights(8)]).then(([e, hl]) => {
    if (!e || e.published !== true) { fill("#evxHero", `<div class="wrap"><div class="empty"><h3>This event was not found</h3><p>It may have finished or moved.</p><a class="btn gold" href="events.html">SEE ALL EVENTS ↗</a></div></div>`); return; }
    document.title = e.title + " | Desi Vibes Warsaw";
    const iso = isoOf(e.startDate), ended = iso && new Date(iso).getTime() < Date.now() - 6 * 3600e3;
    const t = ticketUrl(e.ticketUrl), st = String(e.status || ""), off = /cancel|sold|postpon/i.test(st);
    const canBuy = t && !off && !ended;
    const place = [e.venue, e.city].filter(Boolean).join(" · ");
    const loc = [e.venue, e.address, e.city, e.country].filter(Boolean).join(", ");
    const posterSrc = picFit(e.poster, 1400, 1400, PIC.party);
    const waMsg = chatLink("Hi Desi Vibes! I have a question about " + e.title + (iso ? " on " + evLongDate(e.startDate) : "") + ".");
    const waTable = chatLink("Hi Desi Vibes! I would like to book a table / group for " + e.title + ". We are __ people.");
    const buyBtn = (cls) => canBuy ? `<a class="btn gold ${cls || ""}" target="_blank" rel="noopener" href="${esc(t)}">BUY TICKETS ↗</a>` : `<span class="btn evx-disabled ${cls || ""}">${ended ? "EVENT HAS ENDED" : off ? esc(st.toUpperCase()) : "TICKETS COMING SOON"}</span>`;
    const chip = (ic, label, val) => val ? `<div class="evx-chip"><span class="evx-ic" aria-hidden="true">${ic}</span><span><small>${label}</small><b>${esc(val)}</b></span></div>` : "";
    // Hero
    fill("#evxHero", `<div class="evx-bg" style="background-image:url('${esc(posterSrc)}')"></div><div class="wrap evx-hero-in"><div class="evx-hero-copy"><a class="back" href="events.html">← ALL EVENTS</a><span class="eyebrow">DESI VIBES PRESENTS</span>${st && !/^scheduled$/i.test(st) ? `<span class="ev-status${off ? " off" : ""}">${esc(st)}</span>` : ended ? `<span class="ev-status off">PAST EVENT</span>` : ""}<h1>${esc(e.title)}</h1>${e.tagline ? `<p class="evx-tagline">${esc(e.tagline)}</p>` : `<p class="evx-tagline">Feel the vibes in Poland! One night, one dance floor, one Desi family.</p>`}<div class="evx-chips">${chip("◷", "DATE", evLongDate(e.startDate) || "To be announced")}${chip("♪", "START", evTime(e.startDate))}${chip("⌖", "VENUE", place || "To be announced")}${chip("◆", "TICKETS FROM", e.priceFrom)}</div><div class="evx-cta">${buyBtn()}<a class="btn" target="_blank" rel="noopener" href="${esc(waMsg)}">ASK ON ${CHAT.up} ↗</a></div>${iso && !ended ? `<div class="evx-cd"><span class="eyebrow">THE PARTY STARTS IN</span><div class="cd" data-cd="${iso}">${cdText(iso)}</div></div>` : ""}</div>${e.poster ? `<figure class="evx-poster"><img src="${esc(posterSrc)}" alt="${esc(e.title)} poster" onload="if(this.naturalWidth>this.naturalHeight*1.05)this.closest('.evx-hero-in').classList.add('wide')"></figure>` : `<figure class="evx-poster evx-poster-art" aria-label="${esc(e.title)}"><div class="pa-glow"></div><img class="pa-logo" src="${LOGO}" alt=""><span class="pa-kicker">DESI VIBES PRESENTS</span><b class="pa-title">${esc(e.title)}</b>${e.tagline ? `<span class="pa-sub">${esc(e.tagline)}</span>` : ""}<span class="pa-rule"></span><span class="pa-date">${esc(evLongDate(e.startDate) || "")}</span><span class="pa-place">${esc(place || "")}</span>${canBuy ? `<a class="btn gold pa-buy" target="_blank" rel="noopener" href="${esc(t)}">BUY TICKETS ↗</a>` : ""}</figure>`}</div>`);
    // At a glance
    const glance = [["◷", "DATE", evLongDate(e.startDate)], ["♪", "START TIME", evTime(e.startDate)], ["⚑", "DOORS OPEN", e.doorsOpen], ["☾", "ENDS", evTime(e.endDate)], ["⌖", "VENUE", e.venue], ["✉", "ADDRESS", e.address], ["◎", "CITY", [e.city, e.country].filter(Boolean).join(", ")], ["♫", "MUSIC", e.music || EV_DEFAULTS.music], ["★", "LINE-UP", e.artists], ["◆", "TICKETS FROM", e.priceFrom], ["⚠", "AGE", e.ageLimit || EV_DEFAULTS.ageLimit], ["✧", "DRESS CODE", e.dressCode || EV_DEFAULTS.dressCode]].filter(([, , v]) => v);
    const hi = evLines(e.highlights); const gtk = evLines(e.goodToKnow); const fq = evFaq(e.eventFaq);
    const artists = String(e.artists || "").split(/\s*[,&+|\/]\s*|\s+x\s+/i).map((x) => x.trim()).filter(Boolean);
    const norm = (x) => String(x || "").replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
    const desc = clean(e.description).trim()
      .replace(/^(\s*<(h[1-6]|p)[^>]*>([\s\S]*?)<\/\2>)/i, (m, all, tag, inner) => (norm(inner) && norm(e.title) && norm(inner).startsWith(norm(e.title)) ? "" : m))
      .replace(/<(h[1-6])([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, at, inner) => `<h3 class="evx-dh">${inner.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").trim()}</h3>`).trim();
    const block = (eyebrow, title, body, cls) => `<section class="evx-block rv ${cls || ""}"><span class="eyebrow">${eyebrow}</span><h2>${title}</h2>${body}</section>`;
    const main = [
      block("ALL THE DETAILS", "EVENT AT A <em>GLANCE</em>", `<dl class="evx-glance">${glance.map(([ic, k, v]) => `<div><span class="evx-ic" aria-hidden="true">${ic}</span><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`),
      block("THE NIGHT", "ABOUT THIS <em>EVENT</em>", `<div class="rich evx-about">${desc || EV_DEFAULTS.about}</div>`),
      block("WHY YOU SHOULD COME", "WHAT TO <em>EXPECT</em>", `<ul class="evx-hi">${(hi.length ? hi : EV_DEFAULTS.highlights).map((x) => `<li><span aria-hidden="true">✦</span>${esc(x)}</li>`).join("")}</ul>`),
      artists.length ? block("ON STAGE", "THE <em>LINE-UP</em>", `<div class="evx-lineup">${artists.map((a) => `<span>${esc(a)}</span>`).join("")}</div>`) : "",
      block("EASY BOOKING", "HOW TO GET YOUR <em>TICKET</em>", `<div class="evx-steps"><div><span class="evx-ic">✦</span><b>CHOOSE YOUR TICKET</b><p>Tap BUY TICKETS and pick your ticket type on Fienta.</p></div><div><span class="evx-ic">◆</span><b>PAY SECURELY</b><p>Pay online by card or bank link. Your ticket arrives by email in seconds.</p></div><div><span class="evx-ic">♪</span><b>SHOW YOUR QR CODE</b><p>Show the QR code on your phone at the door and walk straight in.</p></div></div>`),
      block("BEFORE YOU GO", "GOOD TO <em>KNOW</em>", `<ul class="evx-gtk">${(gtk.length ? gtk : EV_DEFAULTS.goodToKnow).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`),
      block("QUESTIONS & ANSWERS", "EVENT <em>FAQ</em>", `<div class="evx-faq">${(fq.length ? fq : EV_DEFAULTS.faq).map(([qq, aa], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(qq)}</summary><p>${esc(aa)}</p></details>`).join("")}</div><p class="evx-more">More questions? <a class="textlink" href="faq.html">READ ALL FAQ ↗</a></p>`)
    ].join("");
    const side = `<aside class="evx-side"><div class="evx-book"><span class="eyebrow">TICKETS</span><h3>${esc(e.title)}</h3><p class="evx-when">${esc(evLongDate(e.startDate) || "Date to be announced")}${evTime(e.startDate) ? " · " + esc(evTime(e.startDate)) : ""}</p>${e.priceFrom ? `<div class="evx-price"><small>FROM</small><b>${esc(e.priceFrom)}</b></div>` : ""}${buyBtn("evx-full")}${canBuy ? `<p class="evx-secure">✓ Secure checkout by Fienta · ticket by email with QR code</p>` : ""}<div class="evx-sep"></div><p class="evx-q"><b>Questions or group booking?</b>${e.tableBooking ? " " + esc(e.tableBooking) : " We reply fast on " + CHAT.name + "."}</p><a class="btn evx-full" target="_blank" rel="noopener" href="${esc(e.tableBooking ? waTable : waMsg)}">${e.tableBooking ? "BOOK A TABLE ON " + CHAT.up + " ↗" : "MESSAGE US ↗"}</a><div class="evx-tools">${iso ? `<button class="evx-tool" id="icsBtn">＋ ADD TO CALENDAR</button>` : ""}<button class="evx-tool" id="shareBtn">↗ SHARE WITH FRIENDS</button></div>${[safeUrl(e.facebookUrl) ? `<a class="textlink" target="_blank" rel="noopener" href="${esc(safeUrl(e.facebookUrl))}">FACEBOOK EVENT ↗</a>` : "", safeUrl(e.instagramUrl) ? `<a class="textlink" target="_blank" rel="noopener" href="${esc(safeUrl(e.instagramUrl))}">INSTAGRAM POST ↗</a>` : ""].filter(Boolean).join(" ")}</div></aside>`;
    const photos = toPhotos(hl).slice(0, 6);
    const vibe = photos.length ? `<section class="section wrap evx-vibe">${section("REAL PEOPLE · REAL NIGHTS", "THIS IS THE <em>VIBE</em>", "Photos from our last Desi Vibes night in Warsaw. Tap any photo to view it full screen.")}${mosaic(photos, { cls: "short" })}<p style="text-align:center;margin-top:28px"><a class="btn" href="gallery.html">SEE THE FULL GALLERY ↗</a></p></section>` : "";
    const map = loc ? `<section class="wrap"><div class="ev-map rv"><div class="ev-map-head"><span class="eyebrow">HOW TO GET THERE</span><h3>${esc(loc)}</h3><a class="textlink" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}">OPEN IN GOOGLE MAPS ↗</a></div><iframe title="Map of ${esc(loc)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(loc)}&output=embed"></iframe></div></section>` : "";
    const final = `<section class="evx-final"><div class="wrap"><span class="eyebrow">SEE YOU ON THE DANCE FLOOR</span><h2>READY TO <em>FEEL THE VIBES?</em></h2><p>${esc(e.title)}${iso ? " · " + esc(evLongDate(e.startDate)) : ""}${place ? " · " + esc(place) : ""}</p><div class="evx-cta">${buyBtn()}<a class="btn" target="_blank" rel="noopener" href="${esc(waMsg)}">ASK ON ${CHAT.up} ↗</a></div></div></section>`;
    fill("#eventDetail", `<div class="wrap evx-grid"><div class="evx-main">${main}</div>${side}</div>${vibe}${map}${final}`);
    // tools
    const ib = $("#icsBtn");
    if (ib) {
      // Calendar menu: Google / Apple (iPhone, Mac) / Outlook. Opens the calendar directly instead of only downloading a file.
      const st = new Date(isoOf(e.startDate)); const en = e.endDate ? new Date(isoOf(e.endDate)) : new Date(st.getTime() + 5 * 3600e3);
      const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const where = [e.venue, e.address || e.city].filter(Boolean).join(", ");
      const g = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.title) + "&dates=" + z(st) + "/" + z(en) + "&location=" + encodeURIComponent(where) + "&details=" + encodeURIComponent((e.tagline ? e.tagline + "\n" : "") + location.href);
      const o = "https://outlook.live.com/calendar/0/action/compose?rru=addevent&subject=" + encodeURIComponent(e.title) + "&startdt=" + encodeURIComponent(st.toISOString()) + "&enddt=" + encodeURIComponent(en.toISOString()) + "&location=" + encodeURIComponent(where) + "&body=" + encodeURIComponent(location.href);
      const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
      const items = [["google", "Google Calendar", g], ["apple", "Apple Calendar (iPhone, Mac)", ""], ["outlook", "Outlook", o]];
      if (apple) items.unshift(items.splice(1, 1)[0]);
      const menu = document.createElement("div"); menu.className = "cal-menu"; menu.hidden = true;
      menu.innerHTML = items.map(([k, label, href]) => href ? `<a target="_blank" rel="noopener" href="${esc(href)}" data-k="${k}">${label}</a>` : `<button type="button" data-k="${k}">${label}</button>`).join("");
      ib.parentNode.style.position = "relative"; ib.after(menu);
      ib.addEventListener("click", (ev) => { ev.stopPropagation(); menu.hidden = !menu.hidden; });
      menu.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-k]"); if (!b) return;
        if (b.dataset.k === "apple") { const a = document.createElement("a"); a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(icsFor(e)); a.download = (e.slug || "desi-vibes-event") + ".ics"; document.body.appendChild(a); a.click(); a.remove(); }
        menu.hidden = true;
      });
      document.addEventListener("click", () => { menu.hidden = true; });
    }
    const share = async (btn) => { try { if (navigator.share) { await navigator.share({ title: e.title, text: e.title + " · Desi Vibes", url: location.href }); return; } await navigator.clipboard.writeText(location.href); if (btn) btn.textContent = "✓ LINK COPIED"; } catch (x) {} };
    const sb = $("#shareBtn"); if (sb) sb.addEventListener("click", () => share(sb));
    // event-specific mobile bar
    const bar = document.querySelector(".mbar");
    if (bar) { bar.classList.add("evx-mbar"); bar.innerHTML = `<a href="${esc(waMsg)}" target="_blank" rel="noopener"><span>${socialIcon(CHAT.icon)}</span>${CHAT.up}</a><a href="#" id="mbShare"><span>↗</span>SHARE</a>${canBuy ? `<a class="mbar-gold" href="${esc(t)}" target="_blank" rel="noopener"><span>◆</span>BUY TICKETS</a>` : `<a class="mbar-gold" href="events.html"><span>✦</span>ALL EVENTS</a>`}`; const ms = $("#mbShare"); if (ms) ms.addEventListener("click", (x) => { x.preventDefault(); share(); }); }
    // search engines
    const ld = { "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: iso || undefined, endDate: e.endDate ? isoOf(e.endDate) : undefined, eventStatus: /cancel/i.test(st) ? "https://schema.org/EventCancelled" : /postpon/i.test(st) ? "https://schema.org/EventPostponed" : "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", location: { "@type": "Place", name: e.venue || e.city || "Poland", address: { "@type": "PostalAddress", streetAddress: e.address || undefined, addressLocality: e.city || "", addressCountry: e.country || "PL" } }, image: [pic(e.poster, 1200, 1200, PIC.party)], description: String(e.tagline || e.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300) || e.title, organizer: { "@type": "Organization", name: "Desi Vibes", url: location.origin }, performer: e.artists ? { "@type": "PerformingGroup", name: e.artists } : undefined, offers: t ? { "@type": "Offer", url: t, availability: /sold/i.test(st) ? "https://schema.org/SoldOut" : "https://schema.org/InStock" } : undefined };
    const sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
  });
}
if (page === "event") renderEventV11();
// Menu links with #anchors (Past Events, Event Albums): scroll once the content has loaded
(function hashScroll() {
  if (!location.hash) return;
  let n = 0;
  const tick = () => { const el = document.getElementById(location.hash.slice(1)); if (el && (el.offsetHeight > 0 || n > 3)) { el.scrollIntoView({ behavior: "smooth", block: "start" }); if (n < 6) { n += 3; setTimeout(tick, 600); } return; } if (++n < 25) setTimeout(tick, 200); };
  setTimeout(tick, 300);
})();
// ===== v12 past event cards: full poster, clean short title, equal heights =====
function cleanTitle(raw, venue) {
  let t = String(raw || "").replace(/[\p{Extended_Pictographic}️‍]/gu, " ").replace(/\s+/g, " ").trim();
  const m = t.match(/^(.+?)\s*(?:\s[-–—|]\s|:\s)\s*(.+)$/);
  let main = t, sub = "";
  if (m && m[1].length >= 4) { main = m[1]; sub = m[2]; }
  main = main.replace(/\s*\bDESI VIBES\b\s*$/i, "").trim() || main;
  sub = sub.replace(/^DESI VIBES\s*[|·-]?\s*/i, "").replace(/\s*\|\s*/g, " · ").trim();
  if (/^\d{4}$/.test(sub)) { main = main + " " + sub; sub = ""; }
  const v = String(venue || "").toLowerCase();
  if (sub && v && v.startsWith(sub.toLowerCase())) sub = "";
  return { main, sub };
}
function pastCards(items) {
  return `<div class="pe-grid">${items.map((g, i) => {
    const link = g._kind === "up" ? `event.html?id=${encodeURIComponent(g._id)}` : `gallery.html?id=${encodeURIComponent(g._id)}`;
    const t = g._t || (g.eventDate ? new Date(g.eventDate + "T12:00:00Z").getTime() : g.startDate ? new Date(isoOf(g.startDate)).getTime() : 0);
    const d = t ? new Date(t) : null;
    const o = { timeZone: "Europe/Warsaw" };
    const day = d ? d.toLocaleDateString("en-GB", { ...o, day: "2-digit" }) : "";
    const mon = d ? d.toLocaleDateString("en-GB", { ...o, month: "short" }).toUpperCase() : "";
    const yr = d ? d.toLocaleDateString("en-GB", { ...o, year: "numeric" }) : "";
    const { main, sub } = cleanTitle(g.title, g.venue);
    const photo = pic(g.coverImage || g.poster || (Array.isArray(g.photos) && g.photos[0]), 800, 800, PIC.crowd).replace(/\/v1\/fill\/w_(\d+),h_(\d+),al_c,/, "/v1/fit/w_$1,h_$2,");
    const place = [g.venue, g.city].filter(Boolean).join(" · ");
    return `<article class="pe-card rv" style="--d:${Math.min(i, 8) * 70}ms"><a href="${link}" aria-label="${esc(main)}"><div class="pe-media"><span class="pe-blur" style="background-image:url('${esc(photo)}')"></span><img loading="lazy" src="${esc(photo)}" alt="${esc(main)} poster">${d ? `<span class="pe-date"><b>${esc(day)}</b><i>${esc(mon)}</i><small>${esc(yr)}</small></span>` : ""}</div><div class="pe-body"><h3>${esc(main)}</h3><p class="pe-sub">${esc(sub || "Desi Vibes night")}</p><p class="pe-place"><span aria-hidden="true">⌖</span>${esc(place || "Warsaw")}</p><span class="pe-btn">${g._kind === "up" ? "EVENT DETAILS" : "PHOTOS &amp; DETAILS"} <span aria-hidden="true">→</span></span></div></a></article>`;
  }).join("")}</div>`;
}

// ===== Instagram wall on the homepage: reels/posts chosen in the admin, else the latest event posters =====
const IG_URL = "https://www.instagram.com/desivibez.warsaw/";
async function renderIgFeed() {
  const box = $("#igFeed"); if (!box) return;
  const posts = (await q("InstagramPosts", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: 6 })) || [];
  const links = posts.map((p) => { const m = String(p.url || "").match(/^https:\/\/(www\.)?instagram\.com\/(p|reel|reels|tv)\/([\w-]+)/); return m ? `https://www.instagram.com/${m[2] === "reels" ? "reel" : m[2]}/${m[3]}/` : ""; }).filter(Boolean);
  const head = `<div class="ig-head"><div><span class="eyebrow">@DESIVIBEZ.WARSAW</span><h3>LATEST ON <em>INSTAGRAM</em></h3></div><a class="btn ig-follow small" href="${IG_URL}" target="_blank" rel="noopener"><span class="ig-ic" aria-hidden="true"></span>FOLLOW US</a></div>`;
  if (links.length) {
    box.innerHTML = head + `<div class="ig-embeds">${links.map((u) => `<blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}?utm_source=ig_embed" data-instgrm-version="14" style="background:#0d0b09;border:1px solid rgba(212,175,55,.35);margin:0;min-width:0;width:100%"><a href="${esc(u)}" target="_blank" rel="noopener">View on Instagram</a></blockquote>`).join("")}</div>`;
    if (!document.querySelector('script[src*="instagram.com/embed.js"]')) { const sc = document.createElement("script"); sc.async = true; sc.src = "https://www.instagram.com/embed.js"; document.body.appendChild(sc); }
    else if (window.instgrm) window.instgrm.Embeds.process();
    return;
  }
  const past = (await loadPast(6)) || [];
  const tiles = past.filter((g) => g.coverImage).slice(0, 6);
  if (!tiles.length) return;
  box.innerHTML = head + `<div class="ig-grid">${tiles.map((g) => `<a class="ig-tile" href="${IG_URL}" target="_blank" rel="noopener" aria-label="${esc(cleanTitle(g.title).main)} on Instagram"><img loading="lazy" src="${esc(pic(g.coverImage, 600, 600))}" alt="${esc(cleanTitle(g.title).main)} poster"><span class="ig-over"><span class="ig-ic" aria-hidden="true"></span><b>${esc(cleanTitle(g.title).main)}</b></span></a>`).join("")}</div>`;
}
if (page === "index") renderIgFeed();

// ===== Sponsors strip (scrolls right to left). Shown on the homepage and About page when sponsors exist. =====
async function renderSponsors() {
  let box = $("#sponsorStrip");
  if (!box && page === "index") { const soc = document.querySelector(".social-section"); if (soc) { box = document.createElement("div"); box.id = "sponsorStrip"; soc.before(box); } }
  if (!box) return;
  const list = ((await q("Sponsors", { filters: [PUB], sort: [{ field: "position", direction: "asc" }], limit: 60 })) || []).filter((x) => x.logo);
  if (!list.length) return;
  const one = list.map((x) => { const inner = `<img decoding="async" src="${esc(x.logo.split("?")[0] + "?h=120&fit=max&auto=format")}" alt="${esc(x.title)}" title="${esc(x.title)}">`; return safeUrl(x.url) ? `<a class="sp-logo" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${inner}</a>` : `<span class="sp-logo">${inner}</span>`; }).join("");
  const reps = list.length < 6 ? 3 : 2;
  box.innerHTML = `<section class="sp-strip"><div class="wrap sp-head"><span class="eyebrow">PROUDLY SUPPORTED BY</span><h2>OUR SPONSORS &amp; <em>PARTNERS</em></h2><p>The brands, venues and artists who make every Desi Vibes night possible.</p></div><div class="sp-track" style="--sp-dur:${Math.max(20, list.length * 4)}s"><div class="sp-row">${one.repeat(reps)}</div><div class="sp-row" aria-hidden="true">${one.repeat(reps)}</div></div><div class="sp-cta"><a class="btn small" href="partner.html">BECOME A SPONSOR ↗</a></div></section>`;
}
if (page === "index" || page === "about") renderSponsors();

// ===== Photo protection: no right-click save, no drag, no long-press save. (Screenshots can't be blocked by any website.) =====
document.addEventListener("contextmenu", (e) => { if (e.target.closest("img, .tile, .lightbox, .mosaic, picture, video, .pe-media, .ev-media, .evx-poster, .ig-tile")) e.preventDefault(); });
document.addEventListener("dragstart", (e) => { if (e.target.closest("img, a.tile")) e.preventDefault(); });
// Photo links carry no image address (no "open in new tab" / "download linked file"): move href to data-full.
const hidePhotoLinks = (root) => (root.querySelectorAll ? root : document).querySelectorAll("a[data-lb][href]").forEach((a) => { a.dataset.full = a.getAttribute("href"); a.removeAttribute("href"); a.setAttribute("role", "button"); a.tabIndex = 0; });
hidePhotoLinks(document);
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && hidePhotoLinks(n)))).observe(document.body, { childList: true, subtree: true });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches && e.target.matches("a[data-lb]")) e.target.click(); });
