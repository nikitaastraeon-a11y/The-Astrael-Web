// All demo records belong to this browser. Version the namespace separately from old live caches.
const prefix = "the-astrael.demo.v1.";
export function readDemo<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(prefix + key) ?? "null") ?? fallback; }
  catch { return fallback; }
}
export function writeDemo<T>(key: string, value: T) {
  localStorage.setItem(prefix + key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("astrael:store", { detail: key }));
}
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export interface BirthDetails {
  date: string;
  time: string;
  city: string;
  lat: number;
  lng: number;
  timezone: string;
}
export interface DemoProfile {
  id: string;
  email: string;
  full_name: string;
  birth?: BirthDetails;
  created_at?: string;
}
export function currentProfile() {
  const email = readDemo<string>("session", "");
  return readDemo<DemoProfile[]>("profiles", []).find(p => p.email === email) ?? null;
}
export function formBirth<T extends { name: string; year: number; month: number; day: number; hour12: number; minute: number; isPM: boolean; city: string; lat: number; lng: number; tz_str: string }>(defaults: T, profile: DemoProfile | null): T {
  const birth = profile?.birth;
  if (!birth) return { ...defaults, name: profile?.full_name ?? defaults.name };
  const [year, month, day] = birth.date.split("-").map(Number);
  const [hour, minute] = birth.time.split(":").map(Number);
  return { ...defaults, name: profile.full_name, year, month, day, hour12: hour % 12 || 12, minute, isPM: hour >= 12, city: birth.city, lat: birth.lat, lng: birth.lng, tz_str: birth.timezone };
}
