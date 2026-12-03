import type { MetadataRoute } from "next";
import { IS_PROD, SITE_URL } from "@/lib/env";
import { SITEMAP_PATHS } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!IS_PROD || !SITE_URL) return [];
  return SITEMAP_PATHS.map((path) => ({ url: SITE_URL + (path === "/" ? "/" : path) }));
}
