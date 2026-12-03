import type { Metadata } from "next";
import { IS_PROD, SITE_URL } from "@/lib/env";
import { seoFor, shareImageUrl } from "@/lib/seo";

/** Next metadata for a route: title, description, robots, canonical and share tags, all from seo.ts. */
export function metaFor(path: string): Metadata {
  const seo = seoFor(path);
  const index = IS_PROD && seo.index !== false;
  const url = SITE_URL ? SITE_URL + (path === "/" ? "/" : path.replace(/\/+$/, "")) : undefined;
  const image = SITE_URL ? shareImageUrl(path, SITE_URL) : undefined;
  return {
    title: { absolute: seo.title },
    description: seo.description,
    robots: { index, follow: index },
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: "website", siteName: "The Astrael", title: seo.title, description: seo.description, url, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: image ? [image] : undefined },
  };
}
