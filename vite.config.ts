import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import { SITEMAP_PATHS } from "./src/lib/seo";
import { etsyListings } from "./src/data/etsySnapshot";

/** Writes dist/sitemap.xml (and points robots.txt at it) when VITE_SITE_URL is set. */
function sitemap(siteUrl: string): Plugin {
  return {
    name: "astrael-sitemap",
    apply: "build",
    closeBundle() {
      if (!siteUrl) return;
      const base = siteUrl.replace(/\/+$/, "");
      const paths = [...SITEMAP_PATHS, ...etsyListings.map((x) => `/shop/${x.id}`)];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
        .map((p) => `  <url><loc>${base}${p === "/" ? "/" : p}</loc></url>`)
        .join("\n")}\n</urlset>\n`;
      const out = path.resolve(__dirname, "dist");
      fs.writeFileSync(path.join(out, "sitemap.xml"), xml);
      const robots = path.join(out, "robots.txt");
      if (fs.existsSync(robots)) fs.appendFileSync(robots, `Sitemap: ${base}/sitemap.xml\n`);
    },
  };
}

/** qa/dev builds ship a noindex tag in the initial HTML so crawlers never index them. */
function noindexOutsideProd(appEnv: string | undefined): Plugin {
  return {
    name: "astrael-noindex",
    transformIndexHtml(html) {
      if (appEnv === "production") return html;
      return html.replace("</head>", `  <meta name="robots" content="noindex, nofollow" />\n  </head>`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    server: {
      host: "localhost",
      port: 5173,
    },
    plugins: [react(), sitemap(env.VITE_SITE_URL || ""), noindexOutsideProd(env.VITE_APP_ENV)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
