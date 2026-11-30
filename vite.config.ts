import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";
import { SEO_PATHS, SITEMAP_PATHS, seoFor } from "./src/lib/seo";

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function routeDocuments(origin: string, production: boolean): Plugin {
  let outDir: string;
  return {
    name: "astrael-route-documents",
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    transformIndexHtml(html) {
      return production ? html : html.replace("</head>", '<meta name="robots" content="noindex, nofollow" /></head>');
    },
    closeBundle() {
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
        .replace(/<title>.*?<\/title>/, "")
        .replace(/<meta (?:name="(?:description|robots)"|property="og:(?:title|description)") [^>]*>/g, "");
      for (const route of [...SEO_PATHS, "/fallback"]) {
        const seo = seoFor(route);
        const title = escapeHtml(seo.title);
        const description = escapeHtml(seo.description);
        const url = escapeHtml(origin + route);
        const tags = [
          `<title>${title}</title>`,
          `<meta name="description" content="${description}" />`,
          `<meta name="robots" content="${production && seo.index !== false ? "index, follow" : "noindex, nofollow"}" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta name="twitter:title" content="${title}" />`,
          `<meta name="twitter:description" content="${description}" />`,
        ];
        if (origin && route !== "/fallback") {
          tags.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`);
        }
        const dir = path.join(outDir, route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), template.replace("</head>", () => tags.join("\n    ") + "\n  </head>"));
      }
      let robots = "User-agent: *\nAllow: /\n";
      if (production && origin) {
        const urls = SITEMAP_PATHS.map(route => `  <url><loc>${escapeHtml(origin + route)}</loc></url>`);
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
        robots += `Sitemap: ${origin}/sitemap.xml\n`;
      }
      fs.writeFileSync(path.join(outDir, "robots.txt"), production ? robots : "User-agent: *\nDisallow: /\n");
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
