// The one place the site reads the catalogue from. Pages, SEO and the build import this
// module, never src/data/etsySnapshot.ts directly. Today it reads the Etsy snapshot; later it
// reads the API (GET /v1/catalog/products, GET /v1/reviews) and only this file changes.
// Relative imports and no browser APIs, so vite.config.ts and the pre-render can use it too.
import { etsyListings, type EtsyShopListing } from "../data/etsySnapshot";
import slugFile from "../data/productSlugs.json";
import { reviews, reviewStats, type Review } from "../data/reviews";

/** One encoded size of a product photo (the API's images[].sources[]). */
export interface ImageSource { width: number; avif?: string; webp?: string }
export interface CatalogImage { url: string; width: number; height: number; sources?: ImageSource[] }

export interface Product {
  /** URL slug, from src/data/productSlugs.json (shared with the backend's catalogue). */
  slug: string;
  /** The Etsy listing id: old URLs, old carts and report intake still use it. */
  etsyId: string;
  title: string;
  category: string;
  categorySlug: string;
  description: string;
  priceUsd: number;
  /** How long the PDF takes to arrive by email. */
  readyHours: number;
  images: CatalogImage[];
}

export interface Category { name: string; slug: string }
export type { Review };

/** Lower-case, "&" → "and", every other non-alphanumeric run → "-". Same rule as the file's "categories". */
export const categorySlug = (name: string) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const SLUGS: { products: Record<string, string>; categories: Record<string, string> } = slugFile;
/** Every reading in the current catalogue is delivered within 72 hours. */
const READY_HOURS = 72;
/** Etsy's il_680x540 photos. */
const ETSY_IMAGE = { width: 680, height: 540 };

function fromListing(item: EtsyShopListing): Product | null {
  const slug = SLUGS.products[item.id];
  if (!slug) return null; // A listing without a slug has no URL yet, so it stays off the site.
  return {
    slug,
    etsyId: item.id,
    title: item.title,
    category: item.category,
    categorySlug: SLUGS.categories[item.category] ?? categorySlug(item.category),
    description: item.description,
    priceUsd: item.priceUsd,
    readyHours: READY_HOURS,
    images: [{ url: item.imageUrl, ...ETSY_IMAGE }],
  };
}

const PRODUCTS: Product[] = etsyListings.flatMap((item) => fromListing(item) ?? []);
const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));
const BY_ETSY_ID = new Map(PRODUCTS.map((p) => [p.etsyId, p]));

/** The order categories appear in on /shop. Categories not listed here follow, A–Z by first appearance. */
const CATEGORY_ORDER = ["Birth charts", "Forecasts", "Relationships", "Career & money", "Personal growth", "Places & maps"];
const CATEGORIES: Category[] = [
  ...CATEGORY_ORDER.filter((name) => PRODUCTS.some((p) => p.category === name)),
  ...[...new Set(PRODUCTS.map((p) => p.category))].filter((name) => !CATEGORY_ORDER.includes(name)),
].map((name) => ({ name, slug: SLUGS.categories[name] ?? categorySlug(name) }));

export const listProducts = (): Product[] => PRODUCTS;
export const findProductBySlug = (slug?: string | null) => (slug ? BY_SLUG.get(slug) : undefined);
export const findProductByEtsyId = (etsyId?: string | null) => (etsyId ? BY_ETSY_ID.get(etsyId) : undefined);
/** A slug or, from older links, carts and orders, an Etsy listing id. */
export const findProduct = (key?: string | null) => findProductBySlug(key) ?? findProductByEtsyId(key);
export const listCategories = (): Category[] => CATEGORIES;
export const findCategoryBySlug = (slug?: string | null) => CATEGORIES.find((c) => c.slug === slug);
export const productsInCategory = (name: string) => PRODUCTS.filter((p) => p.category === name);
/** Shop-wide reviews of Nikita's readings, newest first. They are not tied to a product. */
export const listReviews = (): Review[] => reviews;
export { reviewStats };

export const productPath = (p: Pick<Product, "slug">) => "/shop/" + p.slug;
export const categoryPath = (c: Pick<Category, "slug">) => "/shop/category/" + c.slug;
