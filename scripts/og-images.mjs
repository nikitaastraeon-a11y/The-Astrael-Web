// Renders the per-section share images (1200×630 JPEG) into public/og/ from existing art:
// the atmosphere plates, the Milky Way and the museum posters. Run once after art changes:
//   node scripts/og-images.mjs
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pub = (p) => pathToFileURL(path.join(root, "public", p)).href;
const night = ["atmosphere/night-sky.webp", "atmosphere/night-light.webp", "atmosphere/night-land.webp"];
const dawn = ["atmosphere/dawn-sky.webp", "atmosphere/dawn-light.webp", "atmosphere/dawn-land.webp"];

// One share image per section of the site (see shareImageFor in src/lib/seo.ts).
const SECTIONS = {
  home: { layers: night, dark: true, label: "The Astrael", title: "Vedic astrology, art and letters" },
  horoscope: { layers: night, dark: true, label: "Horoscope", title: "Today’s horoscope by Moon sign" },
  sky: { layers: ["sky/milkyway.jpg"], dark: true, label: "The sky", title: "Where the planets stand right now" },
  shop: { layers: dawn, dark: false, label: "Readings", title: "Vedic readings, written by Nikita" },
  studios: { layers: dawn, dark: false, label: "Studios", title: "Free Vedic chart tools" },
  museum: { layers: dawn, dark: false, label: "The Astrael Museum", title: "Keepsakes of your sky", posters: ["museum/birth-sky.webp", "museum/moon-phase.webp", "museum/zodiac-poster.webp"] },
  letters: { layers: night, dark: true, label: "Letters", title: "A letter from the sky, every month" },
};

const html = ({ layers, dark, label, title, posters = [] }) => `<!doctype html><html><head><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: ${dark ? "#0d1420" : "#f5f1ea"};
    font-family: 'SF Pro Display', -apple-system, 'Inter', 'Helvetica Neue', Arial, sans-serif; }
  .layer { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .layer.land { object-position: center bottom; }
  .light { mix-blend-mode: ${dark ? "screen" : "normal"}; }
  .copy { position: absolute; left: 72px; top: 0; bottom: 0; width: ${posters.length ? 560 : 760}px; display: flex; flex-direction: column; justify-content: center; gap: 22px;
    color: ${dark ? "#f6f3ee" : "#1b1d24"}; }
  .copy small { font-size: 22px; letter-spacing: .18em; text-transform: uppercase; font-weight: 600; color: ${dark ? "#c9d3e6" : "#4a5878"}; }
  .copy h1 { font-size: 76px; line-height: 1.02; font-weight: 800; letter-spacing: -.03em; }
  .scrim { position: absolute; inset: 0; background: linear-gradient(90deg, ${dark ? "rgba(8,12,20,.55)" : "rgba(245,241,234,.7)"} 0%, transparent 70%); }
  .posters { position: absolute; right: 64px; top: 85px; display: flex; gap: 18px; align-items: flex-end; }
  .posters img { width: 170px; border: 1px solid rgba(27,29,36,.18); border-radius: 4px; box-shadow: 0 18px 40px rgba(27,29,36,.18); }
  .posters img:nth-child(2) { width: 200px; }
</style></head><body>
  ${layers.map((l, i) => `<img class="layer ${i === 1 ? "light" : ""} ${i === 2 ? "land" : ""}" src="${pub(l)}">`).join("")}
  <div class="scrim"></div>
  ${posters.length ? `<div class="posters">${posters.map((p) => `<img src="${pub(p)}">`).join("")}</div>` : ""}
  <div class="copy"><small>${label}</small><h1>${title}</h1></div>
</body></html>`;

const out = path.join(root, "public/og");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, section] of Object.entries(SECTIONS)) {
  // Written to a file next to public/ so the page may load the art over file://.
  const tmp = path.join(root, "public", ".og-" + name + ".html");
  fs.writeFileSync(tmp, html(section));
  await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
  fs.rmSync(tmp);
  await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 84 });
}
await browser.close();
console.log("wrote", Object.keys(SECTIONS).map((n) => `public/og/${n}.jpg`).join(", "));
