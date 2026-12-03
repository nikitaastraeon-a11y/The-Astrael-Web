// Loads every route of a served build in Chromium and reports console errors, page errors and
// hydration mismatches. Usage: node scripts/smoke.mjs http://localhost:4321 [path ...]
import { chromium } from "playwright";
import fs from "node:fs";

const base = process.argv[2] || "http://localhost:4321";
let paths = process.argv.slice(3);
if (!paths.length) {
  paths = fs.readFileSync("out/sitemap.xml", "utf8").match(/<loc>[^<]+/g)?.map((l) => new URL(l.slice(5)).pathname) ?? [];
  paths.push("/checkout", "/login", "/signup", "/dashboard", "/star-map", "/star-universe", "/aura-claude", "/carousel-studio", "/nope");
}
// SMOKE_FUTURE=1: a visitor in another timezone and locale, months after the build. Pages rendered at build
// time must still hydrate (anything that reads the clock or timezone during render shows up here).
const browser = await chromium.launch();
const context = process.env.SMOKE_FUTURE ? { timezoneId: "Pacific/Auckland", locale: "de-DE" } : {};
const bad = [];
for (const path of [...new Set(paths)]) {
  const page = await browser.newPage(context);
  if (process.env.SMOKE_FUTURE) await page.clock.setFixedTime(new Date("2027-06-15T03:00:00Z"));
  const problems = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|favicon|net::ERR|Failed to fetch planetary positions/.test(m.text())) problems.push("console: " + m.text().slice(0, 300)); });
  page.on("pageerror", (e) => problems.push("pageerror: " + String(e.message).slice(0, 300)));
  try {
    await page.goto(base + path, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(700);
  } catch (e) { problems.push("goto: " + e.message.slice(0, 200)); }
  console.log((problems.length ? "✗ " : "✓ ") + path);
  for (const p of problems) console.log("    " + p);
  if (problems.length) bad.push(path);
  await page.close();
}
await browser.close();
console.log(bad.length ? `\n${bad.length} route(s) with problems` : "\nall clean");
process.exit(bad.length ? 1 : 0);
