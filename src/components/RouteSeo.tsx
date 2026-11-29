import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { seoFor } from "@/lib/seo";
import { findProduct } from "@/pages/Shop";
import { IS_PROD } from "@/lib/env";

const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || "").replace(/\/+$/, "");

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = content;
}

/** Applies the route's title, description, canonical URL, Open Graph tags and robots rule. */
export default function RouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const product = pathname.startsWith("/shop/") ? findProduct(pathname.split("/")[2]) : undefined;
    const seo = seoFor(pathname, product?.title, product?.description);
    const url = (SITE_URL || window.location.origin) + pathname;
    document.title = seo.title;
    setMeta("name", "description", seo.description);
    setMeta("name", "robots", seo.index === false || !IS_PROD ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:title", seo.title);
    setMeta("property", "og:description", seo.description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", seo.title);
    setMeta("name", "twitter:description", seo.description);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
  }, [pathname]);
  return null;
}
