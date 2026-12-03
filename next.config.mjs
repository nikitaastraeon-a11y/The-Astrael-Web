import fs from "node:fs";

// `next build` writes a static site (out/) for Cloudflare Pages. `next dev` runs the normal
// server, where redirects() below stands in for public/_redirects (Cloudflare applies that file).
const isBuild = process.env.NODE_ENV === "production";

// One timestamp for the whole build. Set on process.env so the build's worker processes (which load this
// file again) inherit it: the server HTML and the browser bundle must agree on it (see src/hooks/useNow.ts).
process.env.NEXT_PUBLIC_BUILD_TIME ||= new Date().toISOString();

/** The permanent redirects in public/_redirects, plus the old product ids (scripts/post-build.mjs adds those in production), as Next redirects (dev only). */
function devRedirects() {
  const products = JSON.parse(fs.readFileSync(new URL("./src/data/productSlugs.json", import.meta.url), "utf8")).products;
  const old = Object.entries(products).map(([etsyId, slug]) => ({ source: `/shop/${etsyId}`, destination: `/shop/${slug}`, permanent: true }));
  return [...fromFile(), ...old];
}
function fromFile() {
  return fs.readFileSync(new URL("./public/_redirects", import.meta.url), "utf8")
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(([from, to, status]) => from?.startsWith("/") && to && status === "301")
    .map(([source, destination]) => ({
      source: source.replace(/\/\*$/, "/:path*"),
      destination,
      permanent: true,
    }));
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_BUILD_TIME: process.env.NEXT_PUBLIC_BUILD_TIME },
  ...(isBuild
    ? { output: "export" }
    : {
        redirects: async () => devRedirects(),
        // Cloudflare serves /dashboard for every /dashboard/... address (public/_redirects); the same here.
        rewrites: async () => [{ source: "/dashboard/:path+", destination: "/dashboard" }],
      }),
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
