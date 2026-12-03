// After `next build`: adds one permanent redirect per product (old URLs used the Etsy listing
// id) to out/_redirects, which Cloudflare Pages reads. Needs no TypeScript: the id → slug map is JSON.
import fs from "node:fs";

const out = "out";
const file = `${out}/_redirects`;
const { products } = JSON.parse(fs.readFileSync("src/data/productSlugs.json", "utf8"));
const base = fs.existsSync(file) ? fs.readFileSync(file, "utf8").trimEnd() + "\n" : "";
const lines = Object.entries(products).map(([etsyId, slug]) => `/shop/${etsyId} /shop/${slug} 301`);
fs.writeFileSync(file, base + "\n# Old product URLs (Etsy listing ids), generated at build time\n" + lines.join("\n") + "\n");
console.log(`[post-build] ${lines.length} product redirects added to ${file}`);
