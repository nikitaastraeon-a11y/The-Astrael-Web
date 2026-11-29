// What a signed-in visitor owns: orders, unlocks, saved charts and their own Big Three.
// Demo mode: everything is read from this browser (src/lib/demoStore.ts). The live
// backend replaces these readers one for one (docs/BACKEND_NEEDS.md §2, §3, §6).
import { etsyListings } from "@/data/etsySnapshot";
import { ascendantMc, lahiriAyanamsa } from "@/lib/birthsky/astro";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";
import { readDemo, type BirthDetails, type DemoProfile } from "@/lib/demoStore";
import { regions, type Region } from "@/lib/commerce";
import { grahasAt } from "@/pages/SkyNow";
import { rashiNames } from "@/pages/Horoscope";

// ───────────────────────────── Orders ─────────────────────────────

export interface OrderPerson {
  name: string; date: string; time: string; timeUnknown: boolean; gift?: boolean;
  place: { label: string; lat: number; lon: number; timezone: string } | null;
}
export interface OrderLine { id: string; title: string; answer?: string }
export interface StoredOrder {
  id: string; date: string; currency: string; region: Region;
  name?: string; email?: string; totalUsd: number; items: OrderLine[];
  readingFor?: OrderPerson; partner?: OrderPerson; note?: string;
}
/** Received → prepared → delivered for readings. Digital purchases complete at once. */
export type OrderStatus = "received" | "preparing" | "delivered" | "complete";

export const fmtDate = (d: string) => d ? new Date(d + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "";
export const fmtTime = (t: string) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
/** "Asha · 14 March 1992 · 6:45 AM · New Delhi, India" */
export const personLine = (p: { name: string; date: string; time: string; timeUnknown: boolean; place: { label: string } | null }) =>
  [p.name, fmtDate(p.date), p.timeUnknown ? "birth time unknown" : fmtTime(p.time), p.place?.label].filter(Boolean).join(" · ");

export const isReport = (id: string) => etsyListings.some((l) => l.id === id);
export const listingFor = (id: string) => etsyListings.find((l) => l.id === id);

/** Short, readable order number, stable for an order id. */
export const orderRef = (o: Pick<StoredOrder, "id">) => "ASTR-" + o.id.replace(/-/g, "").slice(0, 6).toUpperCase();

/**
 * There is no fulfilment backend yet, so a reading stays "received" until Nikita marks it.
 * A stored `status` (set by the backend later) always wins.
 */
export function orderStatus(o: StoredOrder & { status?: OrderStatus }): OrderStatus {
  if (o.status) return o.status;
  return o.items.some((i) => isReport(i.id)) ? "received" : "complete";
}
export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: "Received", preparing: "Being prepared", delivered: "Delivered", complete: "Complete",
};

/** Orders placed with this email, newest first. Guest orders with the same email are included. */
export function ordersFor(email: string): StoredOrder[] {
  return readDemo<StoredOrder[]>("orders", [])
    .filter((o) => o && o.email === email && Array.isArray(o.items))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const formatOrderTotal = (o: StoredOrder) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: o.currency || "USD" })
    .format(Math.round(o.totalUsd * (regions[o.region]?.rate ?? 1) * 100) / 100);

// ───────────────────────────── Library ─────────────────────────────

export interface SavedKundli { name: string; city: string; saved_at: string }
export const savedKundli = (profile: DemoProfile) => readDemo<SavedKundli | null>("kundli." + profile.id, null);
export const unlockedIds = (profile: DemoProfile) => readDemo<string[]>("unlocked." + profile.id, []);

// ───────────────────────────── Big Three ─────────────────────────────

export interface Placement { label: string; rashi: string; sign: string; degree: number; nakshatra?: string }
const WESTERN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const NAKSHATRAS = "Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati".split("|");
const rev = (x: number) => ((x % 360) + 360) % 360;
const place = (label: string, lon: number, withNakshatra = false): Placement => ({
  label, rashi: rashiNames[Math.floor(lon / 30)], sign: WESTERN[Math.floor(lon / 30)], degree: lon % 30,
  nakshatra: withNakshatra ? NAKSHATRAS[Math.floor(lon / (360 / 27))] : undefined,
});

/** The birth moment as a real instant, from local wall-clock time in the birth city's zone. */
export function birthInstant(b: Pick<BirthDetails, "date" | "time" | "timezone">): Date {
  const [y, m, d] = b.date.split("-").map(Number);
  const [hh, mm] = b.time.split(":").map(Number);
  const offsetH = b.timezone ? resolveUtcOffsetHours(b.date, b.time, b.timezone) : 0;
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - offsetH * 3_600_000);
}

/**
 * Lagna, Moon and Sun in the sidereal (Lahiri) zodiac, computed in the browser.
 * Uses the same planetary code as Sky Now, which is tested against the live API.
 */
export function bigThree(b: BirthDetails): Placement[] {
  const at = birthInstant(b);
  const grahas = grahasAt(at);
  const lon = (n: string) => grahas.find((g) => g.name === n)!.lon;
  const lagna = rev(ascendantMc(at, b.lat, b.lng).asc - lahiriAyanamsa(at));
  return [place("Lagna", lagna), place("Moon", lon("Moon"), true), place("Sun", lon("Sun"))];
}

/** Which of the profile's details are filled in, for the "complete your profile" nudge. */
export function profileSteps(profile: DemoProfile) {
  return [
    { done: true, label: "Create your account" },
    { done: !!profile.birth, label: "Save your birth details" },
    { done: !!savedKundli(profile), label: "Open your Kundli" },
  ];
}
