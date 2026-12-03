import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { jsonLdFor, seoFor, shareImageUrl } from "@/lib/seo";
import { IS_PROD } from "@/lib/env";

const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || "").replace(/\/+$/, "");

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = content;
}

/** Replaces the route's JSON-LD blocks in <head>. The pre-render keeps them in the static HTML. */
function setJsonLd(blocks: object[]) {
  document.head.querySelectorAll('script[type="application/ld+json"][data-route]').forEach((el) => el.remove());
  for (const block of blocks) {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.dataset.route = "";
    // "<" is escaped so no text in the data can close the script element.
    el.textContent = JSON.stringify(block).replace(/</g, "\\u003c");
    document.head.appendChild(el);
  }
}

/** Applies the route's title, description, canonical URL, share tags, JSON-LD and robots rule. */
export default function RouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const seo = seoFor(pathname);
    const origin = SITE_URL || window.location.origin;
    const path = pathname.replace(/\/+$/, "") || "/";
    const url = origin + path;
    const image = shareImageUrl(path, origin);
    document.title = seo.title;
    setMeta("name", "description", seo.description);
    setMeta("name", "robots", seo.index === false || !IS_PROD ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:title", seo.title);
    setMeta("property", "og:description", seo.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", seo.title);
    setMeta("name", "twitter:description", seo.description);
    setMeta("name", "twitter:image", image);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
    setJsonLd(jsonLdFor(path, origin));
  }, [pathname]);
  return null;
}
