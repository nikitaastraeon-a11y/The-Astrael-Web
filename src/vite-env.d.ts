/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV?: "production" | "qa" | "dev";
  readonly VITE_ASTRAEON_API_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_ASTRO_DATA_MODE?: "mock" | "live";
  readonly VITE_MOCK_IP_COUNTRY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
