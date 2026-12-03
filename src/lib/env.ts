/** Which deployment this bundle was built for. Set per mode in .env.<mode>. */
export type AppEnv = "production" | "staging" | "qa" | "dev";

export const APP_ENV: AppEnv = (import.meta.env.VITE_APP_ENV as AppEnv | undefined) ?? "dev";
export const IS_PROD = APP_ENV === "production";

/** Checkout takes payments only when this is "true". Until then checkout collects waitlist emails. */
export const PAYMENTS_OPEN = import.meta.env.VITE_PAYMENTS_OPEN === "true";
/** The Astrael commerce API (waitlist, catalogue, orders). No trailing slash. */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || "").replace(/\/+$/, "");
/**
 * Cloudflare Turnstile site key. Outside production, Cloudflare's public test key
 * (always passes, shows a "testing only" widget) stands in when none is set.
 */
export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || (IS_PROD ? "" : "1x00000000000000000000AA");
