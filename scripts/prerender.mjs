// Pre-renders every public route to static HTML after `vite build`, with headless Chromium.
// Runs in GitHub Actions (Cloudflare Pages' build image lacks Playwright's system libraries).
//   node scripts/prerender.mjs
// Reads the route list the build wrote (vite.config.ts → node_modules/.cache/astrael/prerender.json),
// serves dist/ the way Cloudflare Pages does, and replaces each route's document with the
// rendered page. Also writes dist/404.html from the NotFound page. Fails the build if the
// catalogue is empty or any page does not render (after one retry).
import { chromium } from "playwright";
import Beasties from "beasties";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const manifestPath = path.join(root, "node_modules/.cache/astrael/prerender.json");
if (!fs.existsSync(manifestPath)) fail("No route list. Run `vite build` first.");
const { outDir, routes, productCount } = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (!productCount) fail("The catalogue is empty: refusing to publish a shop with no products.");
if (!routes.length) fail("No routes to pre-render.");

function fail(message) {
  console.error("[prerender] " + message);
  process.exit(1);
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".mjs": "text/javascript" };

// A static server shaped like Cloudflare Pages: /a/b → dist/a/b, dist/a/b.html or dist/a/b/index.html, else dist/404.html (404).
// The route documents are read once at start, so pages written during the run are not served back.
const originals = new Map();
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(outDir, url);
  const candidates = [file, file + ".html", path.join(file, "index.html")];
  for (const candidate of candidates) {
    if (!candidate.startsWith(outDir)) break;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      res.writeHead(200, { "Content-Type": TYPES[path.extname(candidate)] ?? "application/octet-stream" });
      return res.end(originals.get(candidate) ?? fs.readFileSync(candidate));
    }
  }
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  res.end(originals.get(path.join(outDir, "404.html")) ?? "Not found");
});

// Same layout as vite.config.ts (routeFile): "/" → index.html, "/a/b" → a/b.html.
const docFor = (route) => path.join(outDir, route === "/" ? "index.html" : route + ".html");
for (const route of routes) originals.set(docFor(route), fs.readFileSync(docFor(route)));
originals.set(path.join(outDir, "404.html"), fs.readFileSync(path.join(outDir, "404.html")));

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
// Neutral settings: UTC → prices in USD, light theme, desktop width. The browser re-renders
// with the visitor's own theme, currency and width on load.
const context = await browser.newContext({ locale: "en-US", timezoneId: "UTC", viewport: { width: 1280, height: 900 }, colorScheme: "light" });

async function render(route) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await page.goto(base + route, { waitUntil: "load", timeout: 45_000 });
    await page.waitForSelector("#root h1", { timeout: 30_000 });
    // Let data requests settle, but don't wait on slow third parties forever.
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    if (errors.length) throw new Error(errors.join("; "));
    return await page.evaluate(() => {
      const html = document.documentElement;
      // Classes and styles on <html> and <body> belong to the visitor's browser (theme, smooth
      // scroll, cursor): index.html's inline script and the app set them again on load.
      for (const el of [html, document.body]) {
        for (const name of el.getAttributeNames()) if (name !== "lang") el.removeAttribute(name);
      }
      html.setAttribute("data-prerendered", "");
      // Non-blocking stylesheets (index.html: media="print" onload="this.media='all'") have
      // already switched to "all" here. Put them back, or they would block the first paint.
      document.querySelectorAll('link[rel="stylesheet"][onload*="this.media"]').forEach((link) => link.setAttribute("media", "print"));
      return "<!doctype html>\n" + html.outerHTML;
    });
  } finally {
    await page.close();
  }
}

// Inline the CSS each page uses and load the full stylesheet without blocking the first paint.
// Theme rules (.dark …) are always kept: the baked HTML has no theme class, the visitor's does.
const beasties = new Beasties({
  path: outDir,
  publicPath: "/",
  preload: "media",
  pruneSource: false,
  inlineFonts: false,
  compress: true,
  logLevel: "warn",
  allowRules: [/\.dark\b/, /:root/, /^html/, /^body/, /prefers-color-scheme/, /prefers-reduced-motion/],
});

let failed = 0;
let warned = false;
const jobs = [...routes.map((route) => ({ route, file: docFor(route) })), { route: "/__not-found__", file: path.join(outDir, "404.html") }];
const started = Date.now();
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    let html;
    for (let attempt = 1; attempt <= 2 && !html; attempt++) {
      try { html = await render(job.route); }
      catch (e) { console.warn(`[prerender] ${job.route} attempt ${attempt} failed: ${e.message.split("\n")[0]}`); }
    }
    if (!html) { failed++; continue; }
    // Without VITE_SITE_URL, canonical, og:url and JSON-LD would point at this local server.
    if (html.includes(base)) {
      const message = `${job.route}: links point at ${base}. Set VITE_SITE_URL for this build.`;
      if (process.env.CI) { console.error("[prerender] " + message); failed++; continue; }
      if (!warned) { console.warn("[prerender] warning: " + message); warned = true; }
    }
    fs.writeFileSync(job.file, await beasties.process(html));
  }
}));
await browser.close();
server.close();
if (failed) fail(`${failed} of ${jobs.length} pages did not render.`);
console.log(`[prerender] ${jobs.length} pages in ${((Date.now() - started) / 1000).toFixed(1)}s`);
