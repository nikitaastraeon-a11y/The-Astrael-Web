/** Which deployment this bundle was built for. Set per mode in .env.<mode>. */
export type AppEnv = "production" | "qa" | "dev";

export const APP_ENV: AppEnv = (import.meta.env.VITE_APP_ENV as AppEnv | undefined) ?? "dev";
export const IS_PROD = APP_ENV === "production";
