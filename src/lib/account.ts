// What a signed-in visitor owns: orders, unlocks, saved charts and their own Big Three.
// Demo mode: everything is read from this browser (src/lib/demoStore.ts). The live
// backend replaces these readers one for one (docs/BACKEND_NEEDS.md §2, §3, §6).
import { findProduct } from "./catalog";
import { ascendantMc, lahiriAyanamsa } from "@/lib/birthsky/astro";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";
import { readDemo, writeDemo, type BirthDetails, type DemoProfile } from "@/lib/demoStore";
import { regions, type Region } from "@/lib/commerce";
import { grahasAt } from "@/views/SkyNow";
import { rashiNames } from "@/views/Horoscope";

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

export const isReport = (id: string) => !!findProduct(id);
/** The product for an order line: new orders store slugs, older ones Etsy ids. */
export const listingFor = (id: string) => findProduct(id);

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

export interface Placement { label: string; rashi: string; sign: string; degree: number; nakshatra?: string; /** Birth time unknown: the day spans two signs (or nakshatras). */ uncertain?: boolean }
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

const lonAt = (b: Pick<BirthDetails, "date" | "timezone">, time: string, name: string) =>
  grahasAt(birthInstant({ ...b, time })).find((g) => g.name === name)!.lon;

/**
 * Lagna, Moon and Sun in the sidereal (Lahiri) zodiac, computed in the browser.
 * Uses the same planetary code as Sky Now, which is tested against the live API.
 *
 * Without a birth time there is no Lagna, and the Moon and Sun are read at noon. If
 * either changes sign (or the Moon its nakshatra) during that day, both are named.
 */
export function bigThree(b: BirthDetails, timeUnknown = false): Placement[] {
  const at = birthInstant(timeUnknown ? { ...b, time: "12:00" } : b);
  const grahas = grahasAt(at);
  const lon = (n: string) => grahas.find((g) => g.name === n)!.lon;
  const moon = place("Moon", lon("Moon"), true);
  const sun = place("Sun", lon("Sun"));
  if (!timeUnknown) return [place("Lagna", rev(ascendantMc(at, b.lat, b.lng).asc - lahiriAyanamsa(at))), moon, sun];
  for (const cell of [moon, sun]) {
    const nak = cell.label === "Moon";
    const [start, end] = ["00:00", "23:59"].map((t) => place(cell.label, lonAt(b, t, cell.label), nak));
    if (start.rashi !== end.rashi) Object.assign(cell, { rashi: `${start.rashi} or ${end.rashi}`, sign: `${start.sign} or ${end.sign}`, nakshatra: undefined, uncertain: true });
    else if (nak && start.nakshatra !== end.nakshatra) Object.assign(cell, { nakshatra: `${start.nakshatra} or ${end.nakshatra}`, uncertain: true });
  }
  return [moon, sun];
}

/** bigThree, or null when the stored details cannot be read (e.g. an unknown time zone), so one bad record never breaks a page. */
export function chartOrNull(b: BirthDetails, timeUnknown = false): Placement[] | null {
  try { return bigThree(b, timeUnknown); } catch { return null; }
}

/** Which of the profile's details are filled in, for the "complete your profile" nudge. */
export function profileSteps(profile: DemoProfile) {
  return [
    { done: true, label: "Create your account" },
    { done: !!profile.birth, label: "Save your birth details" },
    { done: !!savedKundli(profile), label: "Open your Kundli" },
  ];
}

// ───────────────────────────── People ─────────────────────────────
// Charts the visitor keeps for others: family, partner, friends, colleagues.

export const PEOPLE_GROUPS = ["Family", "Partner", "Friends", "Work", "Other"] as const;
export type PeopleGroup = (typeof PEOPLE_GROUPS)[number];
export const RELATIONS: Record<PeopleGroup, string[]> = {
  Family: ["Mother", "Father", "Son", "Daughter", "Brother", "Sister", "Grandparent", "Grandchild", "Aunt or uncle", "Cousin", "In-law"],
  Partner: ["Partner", "Spouse", "Fiancé or fiancée", "Ex-partner", "Crush"],
  Friends: ["Best friend", "Friend"],
  Work: ["Colleague", "Manager", "Client", "Business partner", "Employee"],
  Other: ["Other"],
};
export const groupOf = (relation: string): PeopleGroup =>
  PEOPLE_GROUPS.find((g) => RELATIONS[g].includes(relation)) ?? "Other";

export interface SavedPerson {
  id: string;
  name: string;
  relation: string;
  /** Free text when the relation is "Other", e.g. "Neighbour". */
  label?: string;
  birth: BirthDetails;
  timeUnknown: boolean;
  note?: string;
  created_at: string;
}
const peopleKey = (profile: DemoProfile) => "people." + profile.id;
/** Saved people, grouped in PEOPLE_GROUPS order, then by name. */
export function peopleFor(profile: DemoProfile): SavedPerson[] {
  return readDemo<SavedPerson[]>(peopleKey(profile), [])
    .filter((p) => p && p.birth)
    .sort((a, b) => PEOPLE_GROUPS.indexOf(groupOf(a.relation)) - PEOPLE_GROUPS.indexOf(groupOf(b.relation)) || a.name.localeCompare(b.name));
}
export const relationLabel = (p: Pick<SavedPerson, "relation" | "label">) => (p.relation === "Other" && p.label?.trim()) || p.relation;
export function savePerson(profile: DemoProfile, person: Omit<SavedPerson, "id" | "created_at"> & { id?: string }): SavedPerson {
  const all = readDemo<SavedPerson[]>(peopleKey(profile), []);
  const existing = person.id ? all.find((p) => p.id === person.id) : undefined;
  const saved: SavedPerson = { ...person, id: existing?.id ?? crypto.randomUUID(), created_at: existing?.created_at ?? new Date().toISOString() };
  writeDemo(peopleKey(profile), existing ? all.map((p) => (p.id === saved.id ? saved : p)) : [...all, saved]);
  return saved;
}
export function deletePerson(profile: DemoProfile, id: string) {
  writeDemo(peopleKey(profile), readDemo<SavedPerson[]>(peopleKey(profile), []).filter((p) => p.id !== id));
}
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
