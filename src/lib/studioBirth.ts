import type { BirthDetails } from "@/lib/demoStore";
import { parseFlexibleDate, parseFlexibleTime } from "@/lib/birthsky/dateTime";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";

/** Translate profile data into the calendar and location controls shared by the studios. */
export function studioBirth(birth?: BirthDetails) {
  if (!birth) return null;
  const birthDate = parseFlexibleDate(birth.date);
  const birthTime = parseFlexibleTime(birth.time);
  if (!birthDate || !birthTime || !Number.isFinite(birth.lat) || !Number.isFinite(birth.lng)) return null;
  try {
    const utc = resolveUtcOffsetHours(birth.date, birth.time, birth.timezone);
    return { ...birth, birthDate, birthTime, utc };
  } catch {
    return null;
  }
}
