import { zodiacSigns } from "../data/zodiacData";
import { categoryPath, findCategoryBySlug, findProductBySlug, listCategories, listProducts, productPath, type Product } from "./catalog";
// Per-route SEO: title, description, index rule, share image, breadcrumbs and JSON-LD.
// Used at runtime by <RouteSeo/> and <Breadcrumbs/>, and at build time for the route
// documents, sitemap.xml and the pre-render (vite.config.ts, scripts/prerender.mjs).
// No browser APIs here, so the build can import it.

export interface Seo { title: string; description: string; index?: boolean; image?: string }
export interface Crumb { name: string; path: string }

const SITE = "The Astrael";
const t = (page: string) => `${page} · ${SITE}`;

export const ROUTE_SEO: Record<string, Seo> = {
  "/": { title: `${SITE} · Vedic astrology, art and letters`, description: "A Vedic sky atlas: your birth chart, today's horoscope by Moon sign, a live star map, keepsake sky art and letters from Nikita." },
  "/horoscope": { title: t("Vedic horoscope by Moon sign"), description: "Choose your Vedic Moon sign (rashi) and read today's horoscope, from Mesha to Meena." },
  "/design-library": { title: t("Design library"), description: "Compare animated print studies, original skies and Astrael star marks.", index: false },
  "/sky-now": { title: t("The sky now"), description: "Where the nine grahas stand in the sidereal zodiac right now: rashi, nakshatra, tithi and retrogrades." },
  "/star-map": { title: t("Live star map"), description: "An interactive star map. Set any time and place and see the stars, constellations and planets above your horizon." },
  "/today": { title: t("Today's sky"), description: "Today's Vedic transits and what they mean for each Moon sign." },
  "/transits": { title: t("Vedic transits (gochar)"), description: "Follow planetary transits through the sidereal zodiac, with dates for sign changes and retrogrades." },
  "/moon-calendar": { title: t("Vedic Moon calendar"), description: "A monthly Moon calendar with tithis, nakshatras, new moons and full moons." },
  "/vedic-chart": { title: t("Free Vedic birth chart (Kundli)"), description: "Create your Vedic birth chart with D-1 and D-9 charts and your Vimshottari dasha timeline, in diamond, square or circular style." },
  "/charts": { title: t("Navamsa chart studio"), description: "Learn the Navamsa (D-9) through example charts, and download it as artwork." },
  "/chart-studio": { title: t("Chart studio"), description: "Turn a Vedic chart into a museum-grade chart wheel." },
  "/human-design": { title: t("Human Design bodygraph"), description: "Generate your Human Design bodygraph: type, strategy, authority and defined centres." },
  "/rectification": { title: t("Birth time rectification"), description: "Find your accurate birth time from life events. Pay once and reveal your rectified birth time." },
  "/museum": { title: t("The Astrael Museum"), description: "Make a keepsake of your sky: birth sky, first sky, moon phase, couple and family posters, astrocartography and aura art." },
  "/birth-sky": { title: t("Birth sky poster"), description: "The stars above your birthplace at the moment you were born, as a printable poster." },
  "/first-sky": { title: t("First sky poster"), description: "A keepsake of the sky on the night a child was born." },
  "/moon-phase": { title: t("Moon phase poster"), description: "A lunar portrait of the Moon on any date that matters to you." },
  "/our-story": { title: t("Our story couple poster"), description: "A poster of the sky on the night you met." },
  "/synastry": { title: t("Synastry poster"), description: "Two Vedic charts drawn together as one artwork." },
  "/family-sky": { title: t("Family sky multi-chart"), description: "Every birth sky in your family on one poster." },
  "/zodiac-poster": { title: t("Zodiac art poster"), description: "Your rashi drawn as a constellation art print." },
  "/astro-poster": { title: t("Astrocartography poster"), description: "Your planetary lines on the world map as a printable poster." },
  "/astrocartography": { title: t("Astrocartography map"), description: "Where your planets cross the world map: find your places of luck, love and work." },
  "/aura-studio": { title: t("Aura studio"), description: "A portrait and aura card in the colours of your Vedic chart." },
  "/shop": { title: t("Shop Vedic readings"), description: "Nikita's Vedic readings, forecasts and reports by category: birth charts, relationships, career and more." },
  "/letters": { title: t("Letters from The Astrael"), description: "A fun monthly membership: a digital letter, celestial stickers and a Vedic sky calendar." },
  "/reviews": { title: t("Reviews of Nikita's readings"), description: "Every Etsy review of Nikita's Vedic astrology readings, shown word for word." },
  "/app-waitlist": { title: t("Join the app waitlist"), description: "Get early access to The Astrael app: daily astrology, planetary hours and rituals for your sky." },
  "/about": { title: t("About"), description: "Nikita, the astrologer, and Rounak, the developer and data scientist, behind The Astrael, and the story of its name." },
  "/contact": { title: t("Contact us"), description: "Write to Nikita and Rounak about a reading, an order, a refund or the Letters membership. Replies within two days." },
  "/terms": { title: t("Terms of service"), description: "The terms for using The Astrael and buying readings, Letters memberships and digital downloads." },
  "/privacy": { title: t("Privacy policy"), description: "What The Astrael collects, why, where it is stored and how to have it removed." },
  "/refund-policy": { title: t("Refunds and cancellations"), description: "When you can cancel or get a refund for a reading, a Letters membership or a digital download." },
  // Private or transactional pages: keep out of search results.
  "/checkout": { title: t("Checkout"), description: "Checkout", index: false },
  "/login": { title: t("Sign in"), description: "Sign in to The Astrael.", index: false },
  "/signup": { title: t("Create your account"), description: "Create your Astrael account.", index: false },
  "/dashboard": { title: t("Your account"), description: "Your Astrael account.", index: false },
  "/admin/newsletter": { title: t("Newsletter"), description: "Newsletter", index: false },
};

export const NOT_FOUND: Seo = { title: t("Page not found"), description: "This page does not exist.", index: false };
const privatePages: Record<string, [string, string]> = {
  "/star-universe": ["Star universe", "Explore the celestial sphere in three dimensions."],
  "/carousel-studio": ["Carousel studio", "Compose a series of artwork panels."],
  "/aura-claude": ["Aura portrait studio", "Design a personalised aura portrait."],
  "/dashboard/people": ["Saved people", "Manage the people saved to your account."],
  "/dashboard/people/new": ["Add a person", "Save someone’s birth details."],
  "/dashboard/orders": ["Your orders", "View your reading and artwork orders."],
  "/dashboard/library": ["Your library", "Open your saved letters, readings and artwork."],
  "/dashboard/profile": ["Your profile", "Manage your account and birth details."],
};
for (const [path, [title, description]] of Object.entries(privatePages)) {
  ROUTE_SEO[path] = { title: t(title), description, index: false };
}

/** A unique title and description for each shop category page. */
const CATEGORY_SEO: Record<string, [string, string]> = {
  "birth-charts": ["Vedic birth chart readings", "Personal readings of your Vedic birth chart (Kundli) by Nikita: houses, planets, dashas and the question you bring."],
  "forecasts": ["Vedic astrology forecasts", "Month-by-month and year-ahead Vedic forecasts read from your own chart: work, money, love and timing."],
  "relationships": ["Love and compatibility readings", "Synastry, marriage timing and love readings that compare two charts and read your seventh house."],
  "career-and-money": ["Career and money readings", "Vedic readings on career path, wealth, business timing and financial windows, from your birth chart."],
  "personal-growth": ["Personal growth readings", "Readings on purpose, shadow work, wellness and life decisions, written from your chart."],
  "places-and-maps": ["Astrocartography readings", "Where your planets cross the world map: personal, love, travel and business astrocartography readings."],
  "aura-and-portraiture": ["Aura readings and portraits", "Aura readings, aura photos and hand-made aura portraits in the colours of your chart."],
  "pet-readings": ["Pet astrology readings", "Birth chart readings and aura portraits for your pet."],
};

const clean = (path: string) => path.replace(/\/+$/, "") || "/";
const productFromPath = (p: string) => (p.startsWith("/shop/") && !p.startsWith("/shop/category/") ? findProductBySlug(p.slice(6)) : undefined);
const categoryFromPath = (p: string) => (p.startsWith("/shop/category/") ? findCategoryBySlug(p.slice(15)) : undefined);
const signFromPath = (p: string) => (p.startsWith("/zodiac/") ? zodiacSigns.find((s) => p === "/zodiac/" + s.id) : undefined);

// Share images: one per section of the site (rendered by scripts/og-images.mjs), product photos on product pages.
const SECTION_IMAGE: [RegExp, string][] = [
  [/^\/(horoscope|zodiac\/)/, "horoscope"],
  [/^\/(sky-now|star-map|star-universe|today|transits|moon-calendar)$/, "sky"],
  [/^\/shop(\/category\/|$)/, "shop"],
  [/^\/(vedic-chart|charts|chart-studio|human-design|rectification|aura-studio|aura-claude|astrocartography|carousel-studio)$/, "studios"],
  [/^\/(museum|birth-sky|first-sky|moon-phase|our-story|synastry|family-sky|zodiac-poster|astro-poster|design-library)$/, "museum"],
  [/^\/letters$/, "letters"],
];
/** A path ("/og/shop.jpg") or an absolute URL (a product photo). */
export function shareImageFor(path: string): string {
  const p = clean(path);
  const product = productFromPath(p);
  if (product?.images[0]) return product.images[0].url;
  return `/og/${SECTION_IMAGE.find(([re]) => re.test(p))?.[1] ?? "home"}.jpg`;
}

export function seoFor(path: string): Seo {
  const p = clean(path);
  if (Object.prototype.hasOwnProperty.call(ROUTE_SEO, p)) return ROUTE_SEO[p];
  const product = productFromPath(p);
  if (product) return { title: t(product.title), description: product.description };
  const category = categoryFromPath(p);
  if (category) {
    const [title, description] = CATEGORY_SEO[category.slug] ?? [`${category.name} readings`, `Nikita's Vedic ${category.name.toLowerCase()} readings.`];
    return { title: t(title), description };
  }
  const sign = signFromPath(p);
  if (sign) return { title: t(sign.name + " Moon sign horoscope"), description: `Read today’s Vedic horoscope for the Moon in ${sign.name}, ruled by ${sign.rulingPlanet}.` };
  if (/^\/dashboard\/people\/[^/]+$/.test(p)) return { title: t("Saved birth details"), description: "Review a saved person’s details.", index: false };
  if (/^\/dashboard\/orders\/[^/]+$/.test(p)) return { title: t("Order details"), description: "View the details of your order.", index: false };
  return NOT_FOUND;
}

/** The visible breadcrumb trail and the BreadcrumbList JSON-LD both come from here. */
export function breadcrumbsFor(path: string): Crumb[] {
  const p = clean(path);
  const shop: Crumb = { name: "Shop", path: "/shop" };
  const product = productFromPath(p);
  if (product) {
    const category = findCategoryBySlug(product.categorySlug);
    return [shop, ...(category ? [{ name: category.name, path: categoryPath(category) }] : []), { name: product.title, path: productPath(product) }];
  }
  const category = categoryFromPath(p);
  if (category) return [shop, { name: category.name, path: categoryPath(category) }];
  const sign = signFromPath(p);
  if (sign) return [{ name: "Horoscope", path: "/horoscope" }, { name: sign.name, path: p }];
  return [];
}

/** Free tools: marked up as WebApplication with a zero-price offer. */
const FREE_TOOLS = new Set(["/vedic-chart", "/charts", "/chart-studio", "/human-design", "/astrocartography", "/sky-now", "/today", "/transits", "/moon-calendar", "/star-map"]);

const absolute = (origin: string, pathOrUrl: string) => (/^https?:\/\//.test(pathOrUrl) ? pathOrUrl : origin + pathOrUrl);
const pageName = (seo: Seo) => seo.title.replace(` · ${SITE}`, "");

function productLd(product: Product, origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.slug,
    category: product.category,
    brand: { "@type": "Brand", name: SITE },
    // No AggregateRating or Review: the reviews we hold are shop-wide, not about this product.
    offers: {
      "@type": "Offer",
      price: product.priceUsd.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: origin + productPath(product),
      seller: { "@type": "Organization", name: SITE },
    },
  };
}

/** The JSON-LD objects for a route. `origin` is the site's absolute origin, no trailing slash. */
export function jsonLdFor(path: string, origin: string): object[] {
  const p = clean(path);
  const seo = seoFor(p);
  if (seo.index === false) return [];
  const out: object[] = [];
  if (p === "/") {
    out.push(
      { "@context": "https://schema.org", "@type": "Organization", name: SITE, url: origin + "/", logo: origin + "/icons/icon-512.png" },
      { "@context": "https://schema.org", "@type": "WebSite", name: SITE, url: origin + "/" },
    );
  }
  const product = productFromPath(p);
  if (product) out.push(productLd(product, origin));
  if (FREE_TOOLS.has(p)) {
    out.push({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: pageName(seo),
      description: seo.description,
      url: origin + p,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    });
  }
  const crumbs = breadcrumbsFor(p);
  if (crumbs.length) {
    out.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: origin + c.path })),
    });
  }
  return out;
}

/** Absolute share image URL for a route. */
export const shareImageUrl = (path: string, origin: string) => absolute(origin, shareImageFor(path));

export const SEO_PATHS = [
  ...Object.keys(ROUTE_SEO),
  ...zodiacSigns.map((sign) => "/zodiac/" + sign.id),
  ...listCategories().map(categoryPath),
  ...listProducts().map(productPath),
];
export const SITEMAP_PATHS = SEO_PATHS.filter((path) => seoFor(path).index !== false);
/** Full-screen WebGL skies: they keep their title/description-only document and are not pre-rendered. */
export const NO_PRERENDER = new Set(["/star-map", "/star-universe"]);
