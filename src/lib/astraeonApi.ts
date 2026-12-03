import { demoChart, demoDasha, demoMap, demoTransits } from "./mockAstrology";
import { searchCities } from "./birthsky/geocode";
/**
 * astraeonApi — the single client for the Astraeon Vedic API (FastAPI / Swiss Ephemeris).
 *
 * Every call to the astrology backend goes through here, so the host lives in
 * exactly one place: NEXT_PUBLIC_ASTRAEON_API_URL. Point that env var at localhost in
 * dev or at the deployed host in prod; migrating Render -> DigitalOcean is a
 * one-line change with no code edits.
 */

export const ASTRAEON_API_URL =
  (process.env.NEXT_PUBLIC_ASTRAEON_API_URL as string | undefined)?.replace(/\/+$/, "") ||
  "https://astraeon-astrology-api.onrender.com";

/** Birth payload the API expects. tz_str "AUTO" lets the server detect the zone. */
export interface BirthPayload {
  name?: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  lat: number;
  lng: number;
  tz_str?: string;
}

/** POST helper with a friendly error surface. */
async function post<T = any>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(`${ASTRAEON_API_URL}/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.error || `Astrology API error (${res.status})`);
  }
  return res.json();
}

export const renderApi = {
  health: () => fetch(`${ASTRAEON_API_URL}/health`).then((r) => r.json()),

  /** Full Kundli: D-1 chart + D-9 navamsa + Vimshottari dasha, in one call. */
  kundli: (birth: BirthPayload) => post("kundli", { tz_str: "AUTO", ...birth }),

  /** D-1 rasi chart only. */
  chart: (birth: BirthPayload) => post("chart", { tz_str: "AUTO", ...birth }),

  /** Vimshottari mahadasha timeline. */
  dasha: (birth: BirthPayload) => post("dasha", { tz_str: "AUTO", ...birth }),

  /** D-9 navamsa chart. */
  navamsa: (birth: BirthPayload) => post("navamsa", { tz_str: "AUTO", ...birth }),

  /** City name -> lat/lng/timezone. */
  geocode: (city: string) => post("geocode", { city }),

  /** Gochar transits over a date range: current positions + event timeline. */
  transits: (req: TransitRequest) => post<TransitResponse>("transits", req),

  /** Astrocartography: 40 angular lines (MC/IC/ASC/DSC × 9 planets + Ketu) as GeoJSON.
   *  Fully in mundo — uses true geocentric RA/Dec + GAST. Supports Western and Vedic modes. */
  astrocartography: (req: AstroCartographyRequest) =>
    post<AstroCartographyResponse>("astrocartography", req),

  /** Sub-second birth time rectification engine. */
  rectification: (req: any) => post("rectification", { tz_str: "AUTO", ...req }),

  /** Human Design BodyGraph calculation engine. */
  humanDesign: (birth: BirthPayload) => post("human-design", { tz_str: "AUTO", ...birth }),
};

// Astrology data comes from the Render API by default. Set NEXT_PUBLIC_ASTRO_DATA_MODE=mock
// to run fully offline on local mock data (see docs/BACKEND_NEEDS.md).
export const mockMode = process.env.NEXT_PUBLIC_ASTRO_DATA_MODE === "mock";
const mockApi: typeof renderApi = {
  health: async () => ({status:"demo"}),
  chart: async birth => demoChart(birth),
  navamsa: async birth => demoChart(birth,9),
  dasha: async birth => demoDasha(birth),
  kundli: async birth => ({chart:demoChart(birth),navamsa:demoChart(birth,9),dasha:demoDasha(birth)}),
  transits: async req => demoTransits(req),
  astrocartography: async req => demoMap(req),
  geocode: async city => (await searchCities(city))[0] ?? null,
  humanDesign: async () => ({chart:null}), // Studio applies its labelled local preset.
  rectification: async () => ({status:"demo"}),
};
// The Render API has no /human-design endpoint yet, so that call always uses the local preset.
export const astraeonApi: typeof renderApi = mockMode ? mockApi : { ...renderApi, humanDesign: mockApi.humanDesign };

export interface AstroCartographyRequest {
  name?: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  lat: number;
  lng: number;
  tz_str?: string;
  mode: "vedic";
  include_parans?: boolean;
  include_dasha_overlay?: boolean;
  include_outer_planets?: boolean; // omit to use mode default (western: on, vedic: off)
}

export interface ACGFeature {
  type: "Feature";
  geometry: { type: "LineString"; coordinates: [number, number][] };
  properties: {
    planet: string;
    angle: "MC" | "IC" | "ASC" | "DSC";
    angle_label: string;
    angle_meaning: string;
    keyword: string;
    theme: string;
    color: string;
    is_dasha_active: boolean;
  };
}

export interface ACGParan {
  latitude: number;
  planet1: string; angle1: string;
  planet2: string; angle2: string;
  detail: string;
}

export interface ACGNatalPosition {
  name: string;
  longitude: number;
  sign: string;
  sign_id: number;
  degree_in_sign: number;
  retrograde: boolean;
}

export interface AstroCartographyResponse {
  type: "FeatureCollection";
  mode: "vedic";
  name: string;
  birth: { year: number; month: number; day: number; hour: number; minute: number; timezone: string };
  gast: number;
  includes_outer_planets: boolean;
  dasha_overlay: { mahadasha?: string; antardasha?: string; active_planets: string[] };
  natal_positions?: ACGNatalPosition[];
  features: ACGFeature[];
  parans: ACGParan[];
  interpretations: Record<string, { keyword: string; theme: string }>;
  angle_meta: Record<string, { label: string; meaning: string }>;
  planet_colors: Record<string, string>;
}

export interface TransitRequest {
  start: string; // "YYYY-MM-DD" or ISO datetime (UTC)
  end: string;
  step_hours?: number;
  natal_ascendant_sign_id?: number; // 1..12
}

export interface TransitEvent {
  type: "ingress" | "retrograde" | "direct" | "moon_phase";
  planet: string;
  date: string; // ISO UTC
  detail: string;
  sign?: string;
  sign_id?: number;
  phase?: string;
}

export interface TransitPosition {
  name: string;
  longitude: number;
  sign: string;
  sign_id: number;
  degree_in_sign: number;
  nakshatra: string;
  is_retrograde: boolean;
  natal_house?: number;
}

export interface TransitResponse {
  range: { start: string; end: string };
  step_hours: number;
  positions: TransitPosition[];
  events: TransitEvent[];
  count: number;
}
