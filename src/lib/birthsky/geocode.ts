import { CITIES } from "./cities";
export interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string; // IANA name, e.g. "Africa/Tunis"
  country?: string;
  admin1?: string;
}

const countryZones: Record<string,string> = {India:"Asia/Kolkata",UK:"Europe/London",France:"Europe/Paris",Germany:"Europe/Berlin",Italy:"Europe/Rome",Spain:"Europe/Madrid",Netherlands:"Europe/Amsterdam",Switzerland:"Europe/Zurich",Sweden:"Europe/Stockholm",Greece:"Europe/Athens","Türkiye":"Europe/Istanbul",Russia:"Europe/Moscow",UAE:"Asia/Dubai","Saudi Arabia":"Asia/Riyadh",Singapore:"Asia/Singapore",Malaysia:"Asia/Kuala_Lumpur",Thailand:"Asia/Bangkok",Japan:"Asia/Tokyo","South Korea":"Asia/Seoul",China:"Asia/Shanghai",Australia:"Australia/Sydney","New Zealand":"Pacific/Auckland",USA:"America/New_York",Canada:"America/Toronto",Mexico:"America/Mexico_City",Brazil:"America/Sao_Paulo",Argentina:"America/Argentina/Buenos_Aires","South Africa":"Africa/Johannesburg",Kenya:"Africa/Nairobi",Egypt:"Africa/Cairo",Nigeria:"Africa/Lagos",Nepal:"Asia/Kathmandu","Sri Lanka":"Asia/Colombo",Bangladesh:"Asia/Dhaka",Pakistan:"Asia/Karachi",Afghanistan:"Asia/Kabul"};
const cityZones: Record<string,string> = {"Singapore":"Asia/Singapore","Los Angeles":"America/Los_Angeles","San Francisco":"America/Los_Angeles",Seattle:"America/Los_Angeles",Chicago:"America/Chicago",Houston:"America/Chicago",Vancouver:"America/Vancouver","Hong Kong":"Asia/Hong_Kong",Melbourne:"Australia/Melbourne"};
export async function searchCities(query:string):Promise<GeoResult[]> {
  const q=query.trim().toLowerCase();
  if (q.length<2) return [];
  return CITIES.filter(c=>c.label.toLowerCase().includes(q)).slice(0,8).map(c=>{
    const [name, country] = c.label.split(", ");
    return {name, country, latitude:c.lat, longitude:c.lon, timezone:cityZones[name] ?? countryZones[country] ?? "UTC"};
  });
}

export function labelForGeoResult(r: GeoResult): string {
  return [r.name, r.admin1, r.country].filter(Boolean).join(", ");
}

// The offset a given IANA zone had at a specific real instant (handles DST
// and historical rule changes via the ICU tz database built into Intl).
function tzOffsetMinutesAt(instant: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const parts = Object.fromEntries(dtf.formatToParts(instant).map((p) => [p.type, p.value]));
  const asUTC = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second)
  );
  return (asUTC - instant.getTime()) / 60000;
}

// Resolve the UTC offset (hours, may be fractional, e.g. 5.5 for IST) that
// `timeZone` was actually observing at a given *local wall-clock* birth
// date/time. Two passes is enough to converge except right at a DST
// transition instant, which is an acceptable edge case for a birth-time tool.
export function resolveUtcOffsetHours(dateStr: string, timeStr: string, timeZone: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const wallUTC = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0);

  let guess = wallUTC;
  for (let i = 0; i < 2; i++) {
    const offsetMin = tzOffsetMinutesAt(new Date(guess), timeZone);
    guess = wallUTC - offsetMin * 60000;
  }
  return tzOffsetMinutesAt(new Date(guess), timeZone) / 60;
}
