// Live site check: every page loads its content without errors; screenshots go to ./shots
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const base = (process.argv[2] || "https://desivibes.pages.dev").replace(/\/$/, "");
mkdirSync("shots", { recursive: true });
const pages = [
  ["index.html", ["DESI VIBES"]], ["events.html", ["DIWALI GLOWFEST 2026"]], ["event.html?id=f221681", []], ["gallery.html", ["DIWALI GLOWFEST"]],
  ["gallery.html?id=past-diwali-glowfest-2026", ["PHOTOS"]], ["artists.html", ["DJ VIRU"]], ["artist.html?id=artist-dj-viru", ["Why book DJ VIRU"]],
  ["services.html", ["Sound Systems", "Live Indian Dhol"]], ["service.html?category=sound", ["L-Acoustics"]], ["service.html?category=dj", ["DJ Manali"]],
  ["service.html?category=wedding", ["16,500 PLN"]], ["artist.html?id=artist-dj-manali", ["DJ Manali"]], ["packages.html", ["Premium Wedding", "18,000 PLN"]],
  ["contact.html", []], ["about.html", []], ["faq.html", []], ["partner.html", []], ["admin/", []]
];
const browser = await chromium.launch();
const report = [];
for (const mobile of [false, true]) {
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  for (const [p, must] of pages) {
    if (mobile && !["index.html", "services.html", "service.html?category=dj", "packages.html", "admin/"].includes(p)) continue;
    const page = await ctx.newPage(); const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    try { await page.goto(`${base}/${p}`, { waitUntil: "networkidle", timeout: 45000 }); } catch (e) { errs.push("load: " + e.message); }
    await page.waitForTimeout(2500);
    const text = (await page.evaluate(() => document.body.innerText).catch(() => "")).toLowerCase();
    const miss = must.filter((s) => !text.includes(s.toLowerCase()));
    const failed = text.includes("content could not be loaded");
    report.push({ page: p, mobile, ok: !miss.length && !failed && !errs.length, miss, failed, errs: errs.slice(0, 4) });
    if (p === "index.html") {
      await page.evaluate(() => document.querySelector("#igFeed")?.scrollIntoView()); await page.waitForTimeout(2500);
      const ig = await page.evaluate(() => [...document.querySelectorAll("#igFeed img")].map((i) => i.naturalWidth > 0));
      console.log((mobile ? "[mobile] " : "") + "instagram wall images loaded: " + ig.filter(Boolean).length + "/" + ig.length);
      const el = await page.$("#igFeed"); if (el) await el.screenshot({ path: `shots/${mobile ? "m" : "d"}-instagram-wall.png` });
      const sp = await page.$(".sp-strip"); if (sp) { await sp.scrollIntoViewIfNeeded(); await page.waitForTimeout(1500); await sp.screenshot({ path: `shots/${mobile ? "m" : "d"}-sponsors.png` }); }
      const ft = await page.$("footer"); if (ft) await ft.screenshot({ path: `shots/${mobile ? "m" : "d"}-footer.png` });
      const sc = await page.$(".social-showcase"); if (sc) { await sc.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200); await sc.screenshot({ path: `shots/${mobile ? "m" : "d"}-social.png` }); }
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    const name = (mobile ? "m-" : "d-") + p.replace(/[^\w]+/g, "_");
    await page.screenshot({ path: `shots/${name}.png`, fullPage: !mobile && ["index.html", "events.html"].includes(p) ? false : false });
    if (!mobile && ["index.html", "events.html", "event.html?id=f221681", "services.html", "packages.html", "service.html?category=dj", "service.html?category=wedding"].includes(p) || (mobile && p === "packages.html")) await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 800)); }).then(() => page.screenshot({ path: `shots/${name}-full.png`, fullPage: true }));
    await page.close();
  }
  await ctx.close();
}
await browser.close();
writeFileSync("shots/report.json", JSON.stringify(report, null, 1));
for (const r of report) console.log((r.ok ? "OK  " : "BAD ") + (r.mobile ? "[mobile] " : "") + r.page + (r.ok ? "" : " " + JSON.stringify(r)));
