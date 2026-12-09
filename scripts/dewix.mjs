// One-off: download every image the site still loads from static.wixstatic.com into site/img/
// and point the code at the local copy, so the website no longer depends on Wix.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
const files = [...readdirSync("site").filter((f) => /\.(html|js|css)$/.test(f)).map((f) => "site/" + f), ...readdirSync("site/js").filter((f) => f.endsWith(".js")).map((f) => "site/js/" + f)];
const RE = /https:\/\/static\.wixstatic\.com\/media\/[^"'\s)`]+/g;
mkdirSync("site/img", { recursive: true });
const map = new Map();
for (const f of files) for (const u of readFileSync(f, "utf8").match(RE) || []) map.set(u, null);
console.log("wix urls:", map.size);
for (const u of map.keys()) {
  const ext = (u.match(/\.(png|jpe?g|webp|gif|svg)(?=[/?]|$)/i) || [, "jpg"])[1].toLowerCase().replace("jpeg", "jpg");
  const id = (u.match(/media\/([^~./]+)/) || [, "img"])[1].replace(/^b140ba_/, "").slice(0, 10);
  const name = `img/${id}-${createHash("md5").update(u).digest("hex").slice(0, 6)}.${ext}`;
  if (!existsSync("site/" + name)) {
    const r = await fetch(u);
    if (!r.ok) { console.log("FAILED", r.status, u); continue; }
    writeFileSync("site/" + name, Buffer.from(await r.arrayBuffer()));
  }
  map.set(u, "/" + name);
}
for (const f of files) {
  let s = readFileSync(f, "utf8"); const before = s;
  s = s.replace(RE, (u) => map.get(u) || u);
  if (s !== before) { writeFileSync(f, s); console.log("updated", f); }
}
const left = files.flatMap((f) => readFileSync(f, "utf8").match(RE) || []);
console.log("wix urls left:", left.length);
