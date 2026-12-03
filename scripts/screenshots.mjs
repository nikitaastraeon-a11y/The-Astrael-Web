// Before/after screenshots for UI reviews: 390px and 1280px, light and dark.
// Usage: node scripts/screenshots.mjs <baseUrl> <outDir> [path ...]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [base = "http://localhost:4173", out = "screenshots", ...paths] = process.argv.slice(2);
const PAGES = paths.length ? paths : ["/", "/shop", "/shop/category/birth-charts", "/shop/detailed-birth-chart", "/checkout", "/zodiac/aries"];
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const theme of ["light", "dark"]) {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    await page.addInitScript((t) => {
      localStorage.setItem("the-astrael-theme", t);
      // An old-format cart (Etsy id) with one reading, so checkout has something to show
      // and the id → slug migration is exercised.
      if (!localStorage.getItem("the-astrael.demo.v1.cart")) localStorage.setItem("the-astrael.demo.v1.cart", JSON.stringify([{ id: "4537609878", quantity: 1 }]));
    }, theme);
    for (const p of PAGES) {
      await page.goto(base + p, { waitUntil: "networkidle" }).catch(() => {});
      await page.addStyleTag({ content: '[style*="opacity: 0"]{opacity:1!important}' }).catch(() => {});
      await page.waitForTimeout(800);
      const name = `${(p === "/" ? "home" : p.slice(1).replace(/[/?=&]+/g, "_"))}-${width}-${theme}.png`;
      await page.screenshot({ path: path.join(out, name), fullPage: true });
    }
    await page.close();
  }
}
await browser.close();
console.log("saved to", out);
