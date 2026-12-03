import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";
import { jsonLdFor, NO_PRERENDER, NOT_FOUND, SEO_PATHS, SITEMAP_PATHS, seoFor, shareImageUrl, type Seo } from "./src/lib/seo";
import { listProducts, productPath } from "./src/lib/catalog";

/** The file a route's document lives in: "/" → index.html, "/a/b" → a/b.html. */
export const routeFile = (outDir: string, route: string) => path.join(outDir, route === "/" ? "index.html" : route + ".html");

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Writes one HTML document per route (title, description, robots, canonical, share tags and
 * JSON-LD in <head>), 404.html, robots.txt, sitemap.xml and _redirects. scripts/prerender.mjs
 * later fills these documents with the rendered page.
 */
function routeDocuments(origin: string, production: boolean): Plugin {
  let outDir: string;
  let root: string;
  return {
    name: "astrael-route-documents",
    configResolved(config) { root = config.root; outDir = path.resolve(config.root, config.build.outDir); },
    transformIndexHtml(html) {
      return production ? html : html.replace("</head>", '<meta name="robots" content="noindex, nofollow" /></head>');
    },
    closeBundle() {
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
        .replace(/<title>.*?<\/title>/, "")
        .replace(/<meta (?:name="(?:description|robots|twitter:card)"|property="og:(?:title|description)") [^>]*>/g, "");
      const write = (file: string, route: string, seo: Seo) => {
        const title = escapeHtml(seo.title);
        const description = escapeHtml(seo.description);
        const tags = [
          `<title>${title}</title>`,
          `<meta name="description" content="${description}" />`,
          `<meta name="robots" content="${production && seo.index !== false ? "index, follow" : "noindex, nofollow"}" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${title}" />`,
          `<meta name="twitter:description" content="${description}" />`,
        ];
        if (origin && route) {
          const url = escapeHtml(origin + route);
          const image = escapeHtml(shareImageUrl(route, origin));
          tags.push(
            `<link rel="canonical" href="${url}" />`,
            `<meta property="og:url" content="${url}" />`,
            `<meta property="og:image" content="${image}" />`,
            `<meta name="twitter:image" content="${image}" />`,
            ...jsonLdFor(route, origin).map((block) => `<script type="application/ld+json" data-route>${JSON.stringify(block).replace(/</g, "\\u003c")}</script>`),
          );
        }
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, template.replace("</head>", () => tags.join("\n    ") + "\n  </head>"));
      };
      // /a/b is written as a/b.html, which Cloudflare Pages serves at /a/b with no redirect
      // (a/b/index.html would redirect to /a/b/ and every canonical URL would bounce).
      for (const route of SEO_PATHS) write(routeFile(outDir, route), route, seoFor(route));
      // The Vercel catch-all (vercel.json) until the move to Cloudflare Pages is done.
      write(path.join(outDir, "fallback", "index.html"), "", seoFor("/fallback"));
      // A real 404 for Cloudflare Pages. It turns off Pages' single-page fallback, so every
      // client-only path needs a line in _redirects (below).
      write(path.join(outDir, "404.html"), "", NOT_FOUND);

      // Old product URLs used the Etsy listing id: one permanent redirect per product.
      const productRedirects = listProducts().map((p) => `/shop/${p.etsyId} ${productPath(p)} 301`);
      const base = fs.existsSync(path.join(outDir, "_redirects")) ? fs.readFileSync(path.join(outDir, "_redirects"), "utf8").trimEnd() + "\n" : "";
      fs.writeFileSync(path.join(outDir, "_redirects"), base + "\n# Old product URLs (Etsy listing ids), generated at build time\n" + productRedirects.join("\n") + "\n");

      let robots = "User-agent: *\nAllow: /\n";
      if (production && origin) {
        const urls = SITEMAP_PATHS.map(route => `  <url><loc>${escapeHtml(origin + route)}</loc></url>`);
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
        robots += `Sitemap: ${origin}/sitemap.xml\n`;
      }
      fs.writeFileSync(path.join(outDir, "robots.txt"), production ? robots : "User-agent: *\nDisallow: /\n");

      // What scripts/prerender.mjs renders: every public route except the WebGL skies.
      const manifest = path.join(root, "node_modules", ".cache", "astrael", "prerender.json");
      fs.mkdirSync(path.dirname(manifest), { recursive: true });
      fs.writeFileSync(manifest, JSON.stringify({
        outDir,
        productCount: listProducts().length,
        routes: SITEMAP_PATHS.filter((route) => !NO_PRERENDER.has(route)),
      }, null, 2));
    },
    apply: "build",
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const origin = (env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + env.VERCEL_PROJECT_PRODUCTION_URL : "")).replace(/\/+$/, "");
  return {
    server: { host: "localhost", port: 5173 },
    plugins: [react(), routeDocuments(origin, env.VITE_APP_ENV === "production")],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  };
});
