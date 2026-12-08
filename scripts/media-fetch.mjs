// Downloads the sponsor logos (MEGA folder) and the Diwali photos (Drive), and makes numbered
// contact sheets so the best photos can be picked. Photos already in the gallery are marked "IN".
import fs from "node:fs/promises";
import sharp from "sharp";
import { File } from "megajs";
const out = "media-out"; await fs.mkdir(`${out}/sponsors`, { recursive: true }); await fs.mkdir(`${out}/sheets`, { recursive: true });
const report = { sponsors: [], photos: [] };

const mega = process.env.MEGA_URL;
if (mega) {
  try {
    const root = File.fromURL(mega); await root.loadAttributes();
    const walk = async (n, pre = "") => {
      if (n.directory) { for (const c of n.children || []) await walk(c, pre + n.name + "/"); return; }
      const buf = await n.downloadBuffer(); const name = (pre + n.name).replace(/[^\w.\-]+/g, "_");
      await fs.writeFile(`${out}/sponsors/${name}`, buf); report.sponsors.push({ name, path: pre + n.name, size: buf.length });
      try { await sharp(buf).resize(600, 300, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).jpeg().toFile(`${out}/sponsors/_preview_${name}.jpg`); } catch {}
    };
    await walk(root);
  } catch (e) { report.megaError = String(e); }
}

const dhash = async (buf) => { const px = await sharp(buf).grayscale().resize(9, 8, { fit: "fill" }).raw().toBuffer(); let h = ""; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h += px[y * 9 + x] > px[y * 9 + x + 1] ? "1" : "0"; return h; };
const dist = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += a[i] !== b[i]; return d; };
const pool = async (items, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } })); };
const get = async (u) => { for (let t = 0; t < 4; t++) { try { const r = await fetch(u, { redirect: "follow" }); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {} await new Promise((r) => setTimeout(r, 1500 * (t + 1))); } throw new Error("download failed " + u); };

const seed = JSON.parse(await fs.readFile("seed/wix-export.json", "utf8"));
const used = [];
await pool(seed.GalleryPhotos, 8, async ([pos, id]) => { const b = await get(`https://static.wixstatic.com/media/${id}/v1/fit/w_400,h_400,q_70/t.jpg`); used.push({ pos, id, h: await dhash(b) }); });

const rows = (await fs.readFile("media/diwali-drive.tsv", "utf8")).trim().split("\n").map((l) => l.split("\t"));
const thumbs = [];
await pool(rows, 6, async ([id, title], k) => {
  try {
    const b = await get(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
    const meta = await sharp(b).metadata(); const rot = sharp(b).rotate();
    const t = await rot.resize(300, 300, { fit: "cover", position: "attention" }).jpeg({ quality: 72 }).toBuffer();
    const h = await dhash(await sharp(b).rotate().toBuffer());
    let best = 99, match = null; for (const u of used) { const d = dist(h, u.h); if (d < best) { best = d; match = u; } }
    const num = (title.match(/(\d+)\.jpg$/i) || [, String(k + 1)])[1];
    thumbs[k] = { num, t, inGallery: best <= 8 };
    report.photos.push({ num, id, title, w: meta.width, h: meta.height, orientation: meta.orientation || 1, inGallery: best <= 8, galleryPos: best <= 8 ? match.pos : null, wixId: best <= 8 ? match.id : null });
  } catch (e) { report.photos.push({ id, title, error: String(e) }); }
});

const list = thumbs.filter(Boolean); const per = 30, cols = 6, S = 300, pad = 6;
for (let p = 0; p * per < list.length; p++) {
  const part = list.slice(p * per, p * per + per); const rowsN = Math.ceil(part.length / cols);
  const comp = part.map((x, i) => {
    const left = (i % cols) * (S + pad), top = Math.floor(i / cols) * (S + pad);
    const lab = Buffer.from(`<svg width="${S}" height="${S}"><rect x="0" y="0" width="${x.inGallery ? 128 : 74}" height="40" fill="${x.inGallery ? "#b00020" : "#000"}" opacity=".85"/><text x="8" y="29" font-family="DejaVu Sans" font-weight="bold" font-size="26" fill="#ffd54a">${x.num}${x.inGallery ? " IN" : ""}</text></svg>`);
    return [{ input: x.t, left, top }, { input: lab, left, top }];
  }).flat();
  await sharp({ create: { width: cols * (S + pad), height: rowsN * (S + pad), channels: 3, background: "#222" } }).composite(comp).jpeg({ quality: 70 }).toFile(`${out}/sheets/sheet-${String(p + 1).padStart(2, "0")}.jpg`);
}
report.photos.sort((a, b) => String(a.num).localeCompare(String(b.num)));
await fs.writeFile(`${out}/report.json`, JSON.stringify(report, null, 1));
console.log("sponsors:", report.sponsors.map((s) => s.path).join(", ") || report.megaError, "| photos:", report.photos.length, "in gallery:", report.photos.filter((p) => p.inGallery).length, "errors:", report.photos.filter((p) => p.error).length);
