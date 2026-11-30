import { zodiacSigns } from "../data/zodiacData";
import { etsyListings } from "../data/etsySnapshot";
// Per-route SEO: title, description and whether search engines may index it.
// Used at runtime by <RouteSeo/> and at build time for sitemap.xml (vite.config.ts).
// No browser APIs here, so the build can import it.

export interface Seo { title: string; description: string; index?: boolean }

const SITE = "The Astrael";
const t = (page: string) => `${page} · ${SITE}`;

export const ROUTE_SEO: Record<string, Seo> = {
  "/": { title: `${SITE} · Vedic astrology, art and letters`, description: "A Vedic sky atlas: your birth chart, today's horoscope by Moon sign, a live star map, keepsake sky art and letters from Nikita." },
  "/horoscope": { title: t("Vedic horoscope by Moon sign"), description: "Choose your Vedic Moon sign (rashi) and read today's horoscope, from Mesha to Meena." },
  "/design-library": { title: t("Design library"), description: "Compare animated print studies, original skies and Astrael star marks." },
  "/sky-now": { title: t("The sky now"), description: "Where the nine grahas stand in the sidereal zodiac right now: rashi, nakshatra, tithi and retrogrades." },
  "/star-map": { title: t("Live star map"), description: "An interactive star map. Set any time and place and see the stars, constellations and planets above your horizon." },
  "/today": { title: t("Today's sky"), description: "Today's Vedic transits and what they mean for each Moon sign." },
  "/transits": { title: t("Vedic transits (gochar)"), description: "Follow planetary transits through the sidereal zodiac, with dates for sign changes and retrogrades." },
  "/moon-calendar": { title: t("Vedic Moon calendar"), description: "A monthly Moon calendar with tithis, nakshatras, new moons and full moons." },
  "/vedic-chart": { title: t("Free Vedic birth chart (Kundli)"), description: "Create your Vedic birth chart with D-1 and D-9 charts and your Vimshottari dasha timeline, in diamond, square or circular style." },
  "/charts": { title: t("Navamsa chart studio"), description: "Explore your Navamsa (D-9) chart and download it as artwork." },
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
  "/reviews": { title: t("Reviews of Nikita's readings"), description: "Every verified review of Nikita's Vedic astrology readings, shown word for word." },
  "/app-waitlist": { title: t("Join the app waitlist"), description: "Get early access to The Astrael app: daily astrology, planetary hours and rituals for your sky." },
  "/about": { title: t("About"), description: "Nikita, the astrologer, and Rounak, the developer and data scientist, behind The Astrael, and the story of its name." },
  // Private or transactional pages: keep out of search results.
  "/checkout": { title: t("Checkout"), description: "Checkout", index: false },
  "/login": { title: t("Sign in"), description: "Sign in to The Astrael.", index: false },
  "/signup": { title: t("Create your account"), description: "Create your Astrael account.", index: false },
  "/dashboard": { title: t("Your account"), description: "Your Astrael account.", index: false },
  "/admin/newsletter": { title: t("Newsletter"), description: "Newsletter", index: false },
};

const NOT_FOUND: Seo = { title: t("Page not found"), description: "This page does not exist.", index: false };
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

export function seoFor(path: string): Seo {
  const p = path.replace(/\/+$/, "") || "/";
  if (Object.prototype.hasOwnProperty.call(ROUTE_SEO, p)) return ROUTE_SEO[p];
  if (p.startsWith("/shop/")) {
    const product = etsyListings.find(item => p === "/shop/" + item.id);
    if (product) return { title: t(product.title), description: product.description };
  }
  if (p.startsWith("/zodiac/")) {
    const sign = zodiacSigns.find(item => p === "/zodiac/" + item.id);
    if (sign) return { title: t(sign.name + " Moon sign horoscope"), description: `Read today’s Vedic horoscope for the Moon in ${sign.name}, ruled by ${sign.rulingPlanet}.` };
  }
  if (/^\/dashboard\/people\/[^/]+$/.test(p)) return { title: t("Saved birth details"), description: "Review a saved person’s details.", index: false };
  if (/^\/dashboard\/orders\/[^/]+$/.test(p)) return { title: t("Order details"), description: "View the details of your order.", index: false };
  return NOT_FOUND;
}

export const SEO_PATHS = [...Object.keys(ROUTE_SEO), ...zodiacSigns.map(sign => "/zodiac/" + sign.id), ...etsyListings.map(item => "/shop/" + item.id)];
export const SITEMAP_PATHS = SEO_PATHS.filter(path => seoFor(path).index !== false);
