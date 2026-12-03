import type { MetadataRoute } from "next";
import { IS_PROD, SITE_URL } from "@/lib/env";

export const dynamic = "force-static";

// Production: crawl everything public and point at the sitemap. Every other environment: keep out.
export default function robots(): MetadataRoute.Robots {
  if (!IS_PROD) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/login", "/signup", "/dashboard", "/admin"] },
    sitemap: SITE_URL ? SITE_URL + "/sitemap.xml" : undefined,
  };
}
