import { chromium } from "/opt/node-tools/node_modules/playwright/index.mjs";
import { parse, evaluate } from "groq-js";
import { readFileSync, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const ROOT = path.resolve("../site");
// Build a fake dataset from the seed: replace _sanityAsset with asset refs + asset docs
const assets = new Map();
const fix = (v) => {
  if (Array.isArray(v)) return v.map(fix);
  if (v && typeof v === "object") {
    if (v._sanityAsset) { const url = v._sanityAsset.replace(/^image@/, ""); const id = "image-" + Buffer.from(url).toString("hex").slice(-24); assets.set(id, { _id: id, _type: "sanity.imageAsset", url: url.replace("https://static.wixstatic.com/media/", "https://cdn.sanity.io/images/test/production/") }); const { _sanityAsset, ...rest } = v; return { ...rest, asset: { _type: "reference", _ref: id } }; }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)]));
  }
  return v;
};
const docs = readFileSync("../seed/content.ndjson", "utf8").trim().split("\n").map((l) => fix(JSON.parse(l)));
const soon = new Date(Date.now() + 20 * 86400e3); soon.setUTCHours(20, 0, 0, 0);
docs.push({ _id: "up-test", _type: "upcomingEvent", title: "TEST NEW YEAR BOLLYWOOD NIGHT", tagline: "Test tagline", startDate: soon.toISOString(), venue: "Tygmont Live Club", city: "Warsaw", ticketUrl: "https://fienta.com/test", status: "Scheduled", description: [{ _type: "block", _key: "a", style: "normal", markDefs: [], children: [{ _type: "span", _key: "b", text: "Test description", marks: [] }] }], highlights: "DJ VIRU\nLive dhol" });
docs.push({ _id: "drafts.up-test2", _type: "upcomingEvent", title: "DRAFT SHOULD NOT SHOW", startDate: soon.toISOString() });
docs.push({ _id: "hidden-art", _type: "artist", title: "HIDDEN ARTIST", hidden: true });
const dataset = [...docs, ...assets.values()];
let groqCalls = 0, groqErrors = [];

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".xml": "application/xml", ".txt": "text/plain", ".ico": "image/x-icon", ".json": "application/json" };
let enquiries = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/api/enquiry" && req.method === "POST") { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { enquiries.push(JSON.parse(b)); res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"ok":true}'); }); return; }
  let p = path.join(ROOT, decodeURIComponent(u.pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = path.join(p, "index.html");
  if (!existsSync(p) && existsSync(p + ".html")) p += ".html";
  if (!existsSync(p) && u.pathname.startsWith("/admin")) p = path.join(ROOT, "admin/index.html");
  if (!existsSync(p)) { res.writeHead(404); res.end(readFileSync(path.join(ROOT, "404.html"))); return; }
  res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); res.end(readFileSync(p));
}).listen(8765);

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const gray = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk2Lb9PwAFNgK2Gqk6aAAAAABJRU5ErkJggg==", "base64");
await ctx.route(/apicdn\.sanity\.io/, async (route) => {
  const u = new URL(route.request().url()); groqCalls++;
  const params = {}; for (const [k, v] of u.searchParams) if (k.startsWith("$")) params[k.slice(1)] = JSON.parse(v);
  try { const r = await (await evaluate(parse(u.searchParams.get("query")), { dataset, params })).get(); await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ result: r }) }); }
  catch (e) { groqErrors.push(String(e) + " :: " + u.searchParams.get("query")); await route.fulfill({ status: 400, body: "{}" }); }
});
await ctx.route(/fienta\.com\/embed/, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
await ctx.route(/fienta\.com\/api/, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"events":[]}' }));
await ctx.route(/^https:\/\/(cdn\.sanity\.io|static\.wixstatic\.com|images\.unsplash\.com)\//, (r) => r.fulfill({ status: 200, contentType: "image/png", body: gray }));
await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, body: "" }));

const checks = [
  ["index.html", ["TEST NEW YEAR BOLLYWOOD NIGHT"], ["DRAFT SHOULD NOT SHOW"]],
  ["events.html", ["TEST NEW YEAR BOLLYWOOD NIGHT", "DIWALI GLOWFEST 2026", "Chalti hai kya"], ["DRAFT SHOULD NOT SHOW"]],
  ["event.html?id=up-test", ["Test description", "Tygmont Live Club"], []],
  ["gallery.html", ["DIWALI GLOWFEST"], []],
  ["gallery.html?id=past-diwali-glowfest-2026", ["Jednorożec Music Club", "38 PHOTOS", "Event page on Fienta"], []],
  ["artists.html", ["DJ VIRU", "DJ JASSI"], ["HIDDEN ARTIST"]],
  ["artist.html?id=artist-dj-viru", ["Why book DJ VIRU", "14+ years of experience", "Languages:"], []],
  ["services.html", ["Sound & Lighting", "LED Screens & Stages"], []],
  ["service.html?category=sound", ["Sound & Lighting"], []],
  ["packages.html", ["Wedding Entertainment", "Complete Event Production"], []],
  ["contact.html", [], []], ["about.html", [], []], ["faq.html", [], []], ["partner.html", [], []]
];
const results = [];
for (const [p, must, mustNot] of checks) {
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); }); page.on("requestfailed", (r) => errs.push("reqfail: " + r.url().slice(0, 90)));
  await page.goto("http://localhost:8765/" + p, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const text = await page.evaluate(() => document.body.innerText);
  const miss = must.filter((s) => !text.toLowerCase().includes(s.toLowerCase()));
  const bad = mustNot.filter((s) => text.includes(s));
  const failedLoad = /Content could not be loaded/.test(text);
  results.push({ page: p, ok: !miss.length && !bad.length && !failedLoad && !errs.length, miss, bad, failedLoad, errs: errs.slice(0, 3) });
  if (process.env.SHOTS) await page.screenshot({ path: `shots/${p.replace(/[^\w]+/g, "_")}.png`, fullPage: false });
  await page.close();
}
// form test (partner page has the simple enquiry form)
{
  const page = await ctx.newPage();
  await page.goto("http://localhost:8765/partner.html", { waitUntil: "networkidle" });
  await page.fill("[name=name]", "Test Person"); await page.fill("[name=email]", "test@example.com");
  await page.fill("[name=message]", "Hello"); await page.fill("[name=phone]", "+48 500 000 000"); await page.fill("[name=city]", "Warsaw"); await page.fill("[name=selectedItem]", "instagram.com/x"); await page.selectOption("[name=eventType]", { index: 1 }); await page.check("[name=consent]");
  await page.click("#enquiryForm button[type=submit]"); await page.waitForTimeout(800);
  results.push({ page: "partner form submit", ok: enquiries.length === 1 && /thank you/i.test(await page.textContent("#result")), enquiries });
  await page.close();
}
// admin route
{
  const page = await ctx.newPage(); const r = await page.goto("http://localhost:8765/admin/structure/artist", { waitUntil: "domcontentloaded" });
  results.push({ page: "admin deep link", ok: r.status() === 200 && (await page.content()).includes("<div id=\"sanity\"") });
  await page.close();
}
for (const r of results) console.log((r.ok ? "OK  " : "BAD ") + r.page + (r.ok ? "" : " " + JSON.stringify({ miss: r.miss, bad: r.bad, failedLoad: r.failedLoad, errs: r.errs, enq: r.enquiries })));
console.log("groq calls", groqCalls, "groq errors", groqErrors.slice(0, 3));
await browser.close(); server.close();
