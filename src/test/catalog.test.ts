import { beforeEach, describe, expect, it } from "vitest";
import slugFile from "@/data/productSlugs.json";
import { etsyListings } from "@/data/etsySnapshot";
import { categorySlug, findProduct, findProductByEtsyId, listCategories, listProducts } from "@/lib/catalog";
import { cartItems, setQuantity } from "@/lib/commerce";
import { breadcrumbsFor, jsonLdFor, SEO_PATHS, SITEMAP_PATHS, seoFor, shareImageFor } from "@/lib/seo";

const CART_KEY = "the-astrael.demo.v1.cart";

describe("catalogue", () => {
  it("gives every listing a unique slug from productSlugs.json", () => {
    expect(listProducts()).toHaveLength(etsyListings.length);
    const slugs = listProducts().map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of listProducts()) expect(p.slug).toBe((slugFile.products as Record<string, string>)[p.etsyId]);
  });

  it("derives category slugs with the same rule as the file", () => {
    for (const [name, slug] of Object.entries(slugFile.categories)) expect(categorySlug(name)).toBe(slug);
    expect(listCategories().map((c) => c.slug)).toContain("career-and-money");
  });

  it("finds a product by slug or by its old Etsy id", () => {
    expect(findProduct("detailed-birth-chart")?.etsyId).toBe("4537609878");
    expect(findProduct("4537609878")?.slug).toBe("detailed-birth-chart");
    expect(findProductByEtsyId("nope")).toBeUndefined();
  });
});

describe("cart", () => {
  beforeEach(() => localStorage.clear());

  it("reads an old cart stored by Etsy id and saves it back by slug", () => {
    localStorage.setItem(CART_KEY, JSON.stringify([{ id: "4537609878", quantity: 1 }, { id: "gone", quantity: 1 }]));
    expect(cartItems().map((i) => i.id)).toEqual(["detailed-birth-chart"]);
    expect(JSON.parse(localStorage.getItem(CART_KEY)!)).toEqual([{ id: "detailed-birth-chart", quantity: 1 }]);
  });

  it("stores slugs and keeps each reading once", () => {
    setQuantity("synastry-reading", 1);
    setQuantity("4538415737", 1); // the same product by Etsy id
    expect(JSON.parse(localStorage.getItem(CART_KEY)!)).toEqual([{ id: "synastry-reading", quantity: 1 }]);
    setQuantity("synastry-reading", 0);
    expect(cartItems()).toEqual([]);
  });
});

describe("seo", () => {
  const origin = "https://example.com";

  it("lists slug product pages and category pages, not Etsy ids", () => {
    expect(SEO_PATHS).toContain("/shop/detailed-birth-chart");
    expect(SEO_PATHS).toContain("/shop/category/birth-charts");
    expect(SEO_PATHS).not.toContain("/shop/4537609878");
    expect(SITEMAP_PATHS).not.toContain("/checkout");
  });

  it("gives each category page its own title and description", () => {
    const pages = listCategories().map((c) => seoFor("/shop/category/" + c.slug));
    expect(new Set(pages.map((s) => s.title)).size).toBe(pages.length);
    expect(new Set(pages.map((s) => s.description)).size).toBe(pages.length);
  });

  it("marks up a product with an Offer and breadcrumbs, and no rating", () => {
    const blocks = jsonLdFor("/shop/detailed-birth-chart", origin) as Record<string, unknown>[];
    const product = blocks.find((b) => b["@type"] === "Product")!;
    expect(product.offers).toMatchObject({ priceCurrency: "USD", availability: "https://schema.org/InStock", url: origin + "/shop/detailed-birth-chart" });
    expect(product).not.toHaveProperty("aggregateRating");
    expect(product).not.toHaveProperty("review");
    const crumbs = blocks.find((b) => b["@type"] === "BreadcrumbList") as { itemListElement: { name: string }[] };
    expect(crumbs.itemListElement.map((c) => c.name)).toEqual(["Shop", "Birth charts", "Detailed Birth Chart"]);
  });

  it("uses the same trail for the visible breadcrumbs", () => {
    expect(breadcrumbsFor("/zodiac/aries").map((c) => c.name)).toEqual(["Horoscope", "Aries"]);
    expect(breadcrumbsFor("/shop/category/forecasts").map((c) => c.path)).toEqual(["/shop", "/shop/category/forecasts"]);
  });

  it("marks the home page, free tools and private pages correctly", () => {
    expect(jsonLdFor("/", origin).map((b) => (b as { "@type": string })["@type"])).toEqual(["Organization", "WebSite"]);
    expect(jsonLdFor("/astrocartography", origin)).toEqual([expect.objectContaining({ "@type": "WebApplication", applicationCategory: "LifestyleApplication" })]);
    expect(jsonLdFor("/checkout", origin)).toEqual([]);
  });

  it("uses the product photo or the section's share image", () => {
    expect(shareImageFor("/shop/detailed-birth-chart")).toMatch(/^https:\/\/i\.etsystatic\.com\//);
    expect(shareImageFor("/shop/category/forecasts")).toBe("/og/shop.jpg");
    expect(shareImageFor("/zodiac/leo")).toBe("/og/horoscope.jpg");
    expect(shareImageFor("/about")).toBe("/og/home.jpg");
  });
});
