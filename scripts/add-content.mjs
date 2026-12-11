// Builds seed/additions.ndjson: new sponsors (logos in media/sponsors) and extra Diwali Glowfest photos
// (downloaded from Drive and resized). Imported with --missing, so items that already exist are left alone.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const root = process.cwd(); const tmp = path.join(root, "media-tmp"); await fs.mkdir(tmp, { recursive: true });
const docs = [];

const SPONSORS = [["coco-lounge", "Coco Lounge", "coco-lounge.png"], ["dj-viru", "DJ VIRU", "dj-viru.png"], ["coco-shisha", "Coco Shisha", "coco-shisha.png"], ["razvi-events", "Razvi Events", "razvi-events.png"], ["tygmont", "Tygmont Live Club", "tygmont.png"], ["kafe-fajka", "Kafe Fajka", "kafe-fajka.png", true]];
const SET = process.env.SET || "all"; // all | diwali-night-2025
if (SET === "all") SPONSORS.forEach(([id, title, file, darkBg], i) => docs.push({ _id: `sponsor-${id}`, _type: "sponsor", title, ...(darkBg ? { darkBg: true } : {}), logo: { _type: "image", _sanityAsset: `image@file://${path.join(root, "media/sponsors", file)}` }, position: i + 1, hidden: false }));

// Best extra Diwali photos, best first (numbers from the Drive file names).
const PICKS = ["023","140","052","208","206","046","015","183","022","065","205","120","152","141","187","190","196","197","033","031","008","088","086","070","069","054","058","039","040","064","063","084","078","099","114","124","127","146","158","171","193","211","220","223","227","238","241","025","007","002","082","098"];
const rows = Object.fromEntries((await fs.readFile("media/diwali-drive.tsv", "utf8")).trim().split("\n").map((l) => l.split("\t")).map(([id, t]) => [(t.match(/(\d+)\.jpg$/i) || [])[1], id]));
const get = async (u) => { for (let t = 0; t < 4; t++) { try { const r = await fetch(u); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {} await new Promise((r) => setTimeout(r, 2000 * (t + 1))); } throw new Error("download failed " + u); };
let pos = 39;
for (const n of process.env.ONLY_SPONSORS || SET !== "all" ? [] : PICKS) {
  const id = rows[n]; if (!id) { console.log("missing", n); continue; }
  const out = path.join(tmp, `diwali-glowfest-${n}.jpg`);
  const b = await get(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
  await sharp(b).rotate().resize(2400, 2400, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  docs.push({ _id: `gallery-diwali-glowfest-2026-${String(pos).padStart(2, "0")}`, _type: "galleryPhoto", image: { _type: "image", _sanityAsset: `image@file://${out}` }, title: `Diwali Glowfest 2026 – photo ${pos}`, altText: "Guests celebrating at Diwali Glowfest 2026, Desi Vibes Warsaw", pastEvent: { _type: "reference", _ref: "past-diwali-glowfest-2026" }, position: pos, hidden: false });
  pos++;
}
// Diwali Night 2025 (Bollywood Lounge, 18 Oct 2025): photographer's photos in media/diwali-night-2025, best first.
const NIGHT25 = ["019","070","017","064","071","018","047","065","002","041","042","048","063","077","069","020","058","059","060","029","033","079","076","008","036","045","030","005","035","026","038","050","066","003","072","006","007","012","013","024","028","027","080","068"];
if (SET !== "all" || !process.env.ONLY_SPONSORS) {
  const dir = path.join(root, "media/diwali-night-2025");
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, 3));
  const order = [...NIGHT25.filter((n) => files.includes(n)), ...files.filter((n) => !NIGHT25.includes(n)).sort()];
  order.forEach((n, i) => docs.push({ _id: `gallery-diwali-night-2025-${String(i + 1).padStart(2, "0")}`, _type: "galleryPhoto", image: { _type: "image", _sanityAsset: `image@file://${path.join(dir, n + ".jpg")}` }, title: `Diwali Night 2025 – photo ${i + 1}`, altText: "Guests celebrating Diwali Night 2025 with sparklers at Bollywood Lounge, Desi Vibes Warsaw", pastEvent: { _type: "reference", _ref: "past-diwali-night-2025" }, position: i + 1, hidden: false }));
}
await fs.writeFile("seed/additions.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log("docs:", docs.length, "photos:", pos - 39);
