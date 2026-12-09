// Wedding packages, refreshed services and DJ Manali (December 2026).
// STAGE=preview: uploads photos and creates the items as "preview only" (hidden on desivibes.pl,
//   visible on preview addresses). Existing items are never overwritten unless REPLACE=1.
// STAGE=live: shows every "preview only" item on the live site and hides the old items they replace.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("studio/package.json"));
const { createClient } = require("@sanity/client");
const client = createClient({ projectId: "kkp3crlc", dataset: "production", apiVersion: "2025-02-19", token: process.env.SANITY_AUTH_TOKEN, useCdn: false });

let k = 0;
const key = () => "k" + (++k).toString(36);
const para = (text) => ({ _type: "block", _key: key(), style: "normal", markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] });
const bullets = (items) => items.map((text) => ({ ...para(text), listItem: "bullet", level: 1 }));
const MUSIC = "Music for Polish and Indian guests: Bollywood, Punjabi, Polish, Western, R&B, hip-hop, house, 90s and 2000s hits";
const DJS = "DJ VIRU + DJ Manali (5 hours)";
const LA = "Premium L-Acoustics sound: 4 × A10 speakers and 4 × KS21 subwoofers";

const PACKAGES = [
  { id: "wedding-premium", title: "Premium Wedding", price: "18,000 PLN", photo: "sound", replaces: "package-wedding-entertainment",
    summary: "Our full show for couples who want the dance floor to feel like a concert. Two DJs, concert-grade L-Acoustics sound and a big moving-light rig.",
    items: [DJS, LA, "16 moving-head lights", "8 vintage-style lights", "MC / wedding host (English)", "Live Indian dhol player", MUSIC] },
  { id: "wedding-elegant", title: "Elegant Wedding", price: "20,000 PLN", photo: "belly-dance",
    summary: "Softer, warmer and very elegant. The same two DJs and L-Acoustics sound, with beautiful lighting around the dance floor, the DJ booth and the whole room.",
    items: [DJS, LA, "4–6 moving-head lights", "6–8 LED PAR lights", "2–4 vintage-style lights", "Elegant DJ booth lighting", "Warm decorative and ambient lighting", "MC / wedding host (English)", "Live Indian dhol player", MUSIC] },
  { id: "wedding-experience", title: "Wedding Experience", price: "16,500 PLN", photo: "djs",
    summary: "Everything you need for a full dance floor and a night your guests will talk about, without the big production.",
    items: [DJS, "Professional sound system sized for your guest list", "Professional dance-floor lighting", "MC / wedding host (English)", "Live Indian dhol player", MUSIC] },
  { id: "wedding-extras", title: "Wedding Extras", eventType: "Wedding add-ons", photo: "special-effects",
    summary: "Make it yours. Add any of these to your package and we will quote them separately.",
    note: "Working with another lighting company? We happily adjust our setup to fit.",
    items: ["Professional Bollywood dance group", "Interactive Bollywood dance workshop for your guests", "Cold spark effects for the entrance or first dance", "Bubble machines", "Low-lying fog, so you dance on the clouds", "Extra decorative lighting"] }
];

const SERVICES = [
  { id: "djs", slug: "dj", title: "DJs", pos: 1, replaces: "service-dj", artists: ["artist-dj-viru", "artist-dj-manali"],
    desc: "DJ VIRU and DJ Manali, the sound of Desi Vibes. Bollywood, Punjabi and the hits everyone knows.",
    body: ["Our DJs have been filling dance floors in Warsaw since 2023. They read the room and mix Bollywood and Punjabi with Polish, Western, R&B, hip-hop and house, so both families keep dancing until the last song. Book one DJ or both as a duo."],
    items: ["Weddings, mehndi and sangeet", "Club nights and private parties", "Corporate events and galas", "Sound and lighting available as one package"] },
  { id: "sound", slug: "sound", title: "Sound Systems", pos: 1.2, replaces: "service-sound",
    desc: "Premium L-Acoustics sound. Powerful on the dance floor, crystal clear for the speeches.",
    body: ["We bring the kind of sound you hear at big concerts, sized to your room. Our premium wedding setup is four L-Acoustics A10 speakers with four KS21 subwoofers, enough to make a 100-guest party feel huge without ever sounding harsh."],
    items: ["L-Acoustics A10 speakers and KS21 subwoofers", "Systems for intimate dinners up to full ballrooms", "Set up and sound-checked before your guests arrive"] },
  { id: "lighting", slug: "stage", title: "Stage & Event Lighting", pos: 1.4, replaces: "service-stage",
    desc: "Moving heads, warm uplighting and stage looks that turn any hall into a venue.",
    body: ["Lighting changes everything. We design the room around your night: moving-head beams for the dance floor, LED PARs and vintage-style lamps for warmth, and elegant lighting around the DJ booth and the stage."],
    items: ["Moving-head lights and LED PAR uplighting", "Vintage-style lights", "DJ booth and stage lighting", "Warm decorative and ambient lighting", "Stages, truss and LED screens on request"] },
  { id: "weddings", slug: "wedding", title: "Weddings & Gala Events", pos: 1.6, replaces: "service-wedding", price: "Wedding packages from 16,500 PLN",
    desc: "Indian, Polish and mixed weddings, mehndi, sangeet and corporate galas.",
    body: ["We know how to bring two cultures onto one dance floor. Pick one of our wedding packages, or build your own night from DJs, sound, lighting, a host, live dhol and dancers."],
    items: ["Two DJs, an English-speaking host and live dhol", "Premium sound and lighting", "Bollywood dancers, workshops and special effects", "Corporate galas and award nights"] },
  { id: "mc", photo: "mc-host", slug: "mc", title: "MC & Wedding Host", pos: 2.5, replaces: "service-mc",
    desc: "A warm, confident host in English who keeps the whole night flowing.",
    body: ["Your host looks after the timeline so you don't have to: the grand entrance, speeches, first dance, cake and games. Every announcement in English, with a feel for both Indian and Polish traditions."] },
  { id: "dhol", slug: "dhol", title: "Live Indian Dhol", pos: 2.6,
    desc: "The baraat, the entrance, the moment the whole room gets up.",
    body: ["Nothing gets an Indian celebration going like a live dhol. Our dhol player leads the baraat, the couple's entrance or a surprise set on the dance floor, playing live together with our DJs."] },
  { id: "bollywood-dancers", slug: "bollywood-dance", title: "Bollywood Dancers & Workshops", pos: 2.7,
    desc: "A professional dance show, or a fun class where your guests learn the moves.",
    body: ["Book a professional Bollywood dance group for a colourful show, or an interactive workshop where guests learn a few easy steps and then join in. Both work beautifully at weddings, corporate events and birthdays."] },
  { id: "belly-dance", slug: "belly-dance", title: "Belly Dance", pos: 2.8,
    desc: "An elegant, glamorous show for weddings, galas and private parties.",
    body: ["A professional belly dancer adds glamour and a real wow moment to your evening, whether it's a short show between courses or a lively set that pulls guests onto the dance floor."] },
  { id: "special-effects", slug: "special-effects", title: "Special Effects", pos: 3,
    desc: "Cold sparks, low fog and bubbles. The moments that end up in every photo.",
    body: ["Cold spark fountains for the entrance or first dance, low-lying fog so you dance on the clouds, and bubble machines that kids and grown-ups love. We check every effect with your venue first."],
    items: ["Cold spark effects", "Low-lying fog", "Bubble machines", "Extra decorative lighting"] },
  { id: "cocktail-bar", slug: "cocktail", title: "Cocktail Bar & Mixologist", pos: 7.5, replaces: "service-cocktail",
    desc: "A mobile bar with a mixologist, signature cocktails and mocktails.",
    body: ["A mobile cocktail bar with a professional mixologist who makes the drinks part of the show. Signature cocktails named after the couple, classic favourites and alcohol-free options for everyone."] },
  { id: "shisha-lounge", slug: "shisha", title: "Shisha Lounge", pos: 8, replaces: "service-shisha",
    desc: "A relaxed hookah lounge corner, set up to suit your venue.",
    body: ["A stylish shisha lounge where guests can relax away from the dance floor, with premium flavours, clean equipment and someone looking after it all night. We only set up where the venue allows it."] }
];

const MANALI = { _id: "artist-dj-manali", _type: "artist", title: "DJ Manali", slug: { _type: "slug", current: "dj-manali" }, category: "DJ",
  bio: [para("DJ Manali plays alongside DJ VIRU at Desi Vibes weddings, club nights and private parties, blending Bollywood and Punjabi with the international hits everyone knows.")],
  genres: ["Bollywood", "Punjabi", "Commercial", "House"], eventTypes: ["Weddings", "Club nights", "Private parties", "Corporate events"],
  city: "Warsaw", country: "Poland", featured: false, hidden: true, previewOnly: true };

async function preview() {
  const assets = {};
  const photo = async (name) => {
    if (!assets[name]) {
      const a = await client.assets.upload("image", fs.createReadStream(path.resolve("media/services", name + ".jpg")), { filename: `desivibes-${name}.jpg` });
      assets[name] = a._id;
    }
    return { _type: "image", asset: { _type: "reference", _ref: assets[name] } };
  };
  const docs = [MANALI];
  for (const [i, p] of PACKAGES.entries()) docs.push({ _id: `package-${p.id}`, _type: "eventPackage", title: p.title, slug: { _type: "slug", current: p.id },
    eventType: p.eventType || "Wedding package", summary: p.summary, inclusions: bullets(p.items), price: p.price, showFrom: true,
    priceNote: p.note || (p.price ? "Guide price for about 100 guests" : undefined), heroImage: await photo(p.photo), position: (i + 1) / 10,
    hidden: true, previewOnly: true, replaces: p.replaces });
  for (const s of SERVICES) docs.push({ _id: `svc-${s.id}`, _type: "serviceCategory", title: s.title, slug: { _type: "slug", current: s.slug },
    description: s.desc, body: [...s.body.map(para), ...(s.items ? bullets(s.items) : [])], price: s.price, image: await photo(s.photo || s.id),
    artists: (s.artists || []).map((r) => ({ _type: "reference", _key: key(), _ref: r, _weak: true })), position: s.pos,
    hidden: true, previewOnly: true, replaces: s.replaces });
  const tx = client.transaction();
  docs.forEach((d) => (process.env.REPLACE ? tx.createOrReplace(d) : tx.createIfNotExists(d)));
  await tx.commit();
  console.log("preview items:", docs.length, "photos:", Object.keys(assets).length);
}

async function live() {
  const items = await client.fetch(`*[previewOnly == true && !(_id in path("drafts.**"))]{_id, "replaces": select(defined(*[_id == ^.replaces][0]._id) => replaces)}`);
  const tx = client.transaction();
  for (const it of items) {
    tx.patch(it._id, (p) => p.set({ hidden: false }).unset(["previewOnly", "replaces"]));
    if (it.replaces) tx.patch(it.replaces, (p) => p.set({ hidden: true }));
  }
  await tx.commit();
  console.log("now live:", items.map((i) => i._id).join(", "));
}

await (process.env.STAGE === "live" ? live() : preview());
