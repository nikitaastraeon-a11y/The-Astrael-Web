// Live city search + timezone-aware UTC offset resolution.
// Same Open-Meteo geocoding endpoint the Kundli page (VedicChart.tsx) uses —
// any real place on Earth, not a hardcoded shortlist.

export interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string; // IANA name, e.g. "Africa/Tunis"
  country?: string;
  admin1?: string;
}

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function searchCities(query: string): Promise<GeoResult[]> {
  if (query.trim().length < 2) return [];
  const res = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`
  );
  const data = await res.json();
  return data.results ?? [];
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
