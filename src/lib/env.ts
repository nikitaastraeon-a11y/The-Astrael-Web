/** Which deployment this bundle was built for. Set per mode in .env.<mode>. */
export type AppEnv = "production" | "staging" | "qa" | "dev";

export const APP_ENV: AppEnv = (process.env.NEXT_PUBLIC_APP_ENV as AppEnv | undefined) ?? "dev";
export const IS_PROD = APP_ENV === "production";

/**
 * Checkout takes payments only when this is "true". Until then every buy button leads to
 * "Payments are coming soon" (PaymentsComingSoon).
 * The pay step in views/Checkout.tsx is still a demo: no money moves, it only unlocks the item
 * in this browser. So production keeps payments closed whatever the env says, until the real
 * provider (Dodo Payments) is wired in. Remove `!IS_PROD &&` in that same change.
 */
export const PAYMENTS_OPEN = !IS_PROD && process.env.NEXT_PUBLIC_PAYMENTS_OPEN === "true";
/** The Astrael commerce API (waitlist, catalogue, orders). No trailing slash. */
export const API_URL = ((process.env.NEXT_PUBLIC_API_URL as string | undefined) || "").replace(/\/+$/, "");
/**
 * Cloudflare Turnstile site key. Outside production, Cloudflare's public test key
 * (always passes, shows a "testing only" widget) stands in when none is set.
 */
export const TURNSTILE_SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string | undefined) || (IS_PROD ? "" : "1x00000000000000000000AA");

/** The site's canonical origin, no trailing slash. Canonical URLs, share images and the sitemap need it. */
export const SITE_URL = ((process.env.NEXT_PUBLIC_SITE_URL as string | undefined) || "").replace(/\/+$/, "");
