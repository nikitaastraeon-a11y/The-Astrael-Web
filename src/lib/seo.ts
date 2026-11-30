// Per-route SEO: title, description and whether search engines may index it.
// Used at runtime by <RouteSeo/> and at build time for sitemap.xml (vite.config.ts).
// No browser APIs here, so the build can import it.

export interface Seo { title: string; description: string; index?: boolean }

const SITE = "The Astrael";
const t = (page: string) => `${page} · ${SITE}`;

export const ROUTE_SEO: Record<string, Seo> = {
  "/": { title: `${SITE} · Vedic astrology, art and letters`, description: "A Vedic sky atlas: your birth chart, today's horoscope by Moon sign, a live star map, keepsake sky art and letters from Nikita." },
  "/horoscope": { title: t("Vedic horoscope by Moon sign"), description: "Choose your Vedic Moon sign (rashi) and read today's horoscope, from Mesha to Meena." },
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
  "/reviews": { title: t("Reviews of Nikita's readings"), description: "Every verified Etsy review of Nikita's Vedic astrology readings, shown word for word." },
  "/app-waitlist": { title: t("Join the app waitlist"), description: "Hear first when The Astrael app is ready for your phone." },
  "/about": { title: t("About"), description: "Nikita, the astrologer, and Rounak, the developer and data scientist, behind The Astrael, and the story of its name." },
  // Private or transactional pages: keep out of search results.
  "/checkout": { title: t("Checkout"), description: "Checkout", index: false },
  "/login": { title: t("Sign in"), description: "Sign in to The Astrael.", index: false },
  "/signup": { title: t("Create your account"), description: "Create your Astrael account.", index: false },
  "/dashboard": { title: t("Your account"), description: "Your Astrael account.", index: false },
  "/admin/newsletter": { title: t("Newsletter"), description: "Newsletter", index: false },
};

const NOT_FOUND: Seo = { title: t("Page not found"), description: "This page does not exist.", index: false };
const STUDIO_TOOLS = ["/carousel-studio", "/moodboard-studio", "/aura-claude", "/star-universe"];

export function seoFor(path: string, productTitle?: string, productDescription?: string): Seo {
  const p = path.replace(/\/+$/, "") || "/";
  if (ROUTE_SEO[p]) return ROUTE_SEO[p];
  if (p.startsWith("/shop/")) return productTitle ? { title: t(productTitle), description: productDescription ?? "" } : NOT_FOUND;
  if (p.startsWith("/zodiac/")) {
    const sign = decodeURIComponent(p.slice(8));
    return { title: t(`${sign[0]?.toUpperCase()}${sign.slice(1)} horoscope`), description: `Today's Vedic horoscope and traits for ${sign}.` };
  }
  if (p.startsWith("/dashboard/")) return ROUTE_SEO["/dashboard"];
  if (STUDIO_TOOLS.includes(p)) return { title: t("Studio"), description: ROUTE_SEO["/"].description, index: false };
  return NOT_FOUND;
}

/** Public paths for sitemap.xml. */
export const SITEMAP_PATHS = Object.entries(ROUTE_SEO).filter(([, s]) => s.index !== false).map(([p]) => p);
