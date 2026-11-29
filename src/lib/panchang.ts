// Panchang (Hindu almanac) calculations
// Includes: Yoga, Karana, Rahu Kaal, Gulika Kaal, and Abhijit Muhurta

import { getMoonPhase, type MoonPhaseInfo } from "./moonPhase";

// ── Yoga (27 Yogas) ──
// Yoga = (Sun longitude + Moon longitude) / (360/27)
// We approximate Sun & Moon longitudes from the date.

const YOGAS = [
  "Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana",
  "Atiganda", "Sukarma", "Dhriti", "Shoola", "Ganda",
  "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra",
  "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva",
  "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma",
  "Indra", "Vaidhriti",
];

const YOGA_QUALITY: Record<string, "auspicious" | "inauspicious" | "neutral"> = {
  Vishkumbha: "inauspicious", Priti: "auspicious", Ayushman: "auspicious",
  Saubhagya: "auspicious", Shobhana: "auspicious", Atiganda: "inauspicious",
  Sukarma: "auspicious", Dhriti: "auspicious", Shoola: "inauspicious",
  Ganda: "inauspicious", Vriddhi: "auspicious", Dhruva: "auspicious",
  Vyaghata: "inauspicious", Harshana: "auspicious", Vajra: "inauspicious",
  Siddhi: "auspicious", Vyatipata: "inauspicious", Variyan: "auspicious",
  Parigha: "inauspicious", Shiva: "auspicious", Siddha: "auspicious",
  Sadhya: "auspicious", Shubha: "auspicious", Shukla: "auspicious",
  Brahma: "auspicious", Indra: "auspicious", Vaidhriti: "inauspicious",
};

// ── Karana (11 Karanas, 60 per month) ──
// Each tithi has 2 karanas. Karana = half-tithi.

const KARANAS_CYCLE = [
  "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti",
];
const KARANAS_FIXED = ["Shakuni", "Chatushpada", "Naga", "Kimstughna"];

const KARANA_QUALITY: Record<string, "auspicious" | "inauspicious" | "neutral"> = {
  Bava: "auspicious", Balava: "auspicious", Kaulava: "auspicious",
  Taitila: "auspicious", Gara: "auspicious", Vanija: "neutral",
  Vishti: "inauspicious", Shakuni: "inauspicious", Chatushpada: "neutral",
  Naga: "inauspicious", Kimstughna: "neutral",
};

// ── Rahu Kaal & Gulika Kaal ──
// These are inauspicious time windows based on day of the week.
// Each is 1/8th of the day duration. The slot index varies by weekday.

// Rahu Kaal slot (1-indexed from sunrise, each slot = dayDuration/8)
const RAHU_KAAL_SLOTS: Record<number, number> = {
  0: 8, // Sunday
  1: 2, // Monday
  2: 7, // Tuesday
  3: 5, // Wednesday
  4: 6, // Thursday
  5: 4, // Friday
  6: 3, // Saturday
};

const GULIKA_KAAL_SLOTS: Record<number, number> = {
  0: 7, // Sunday
  1: 6, // Monday
  2: 5, // Tuesday
  3: 4, // Wednesday
  4: 3, // Thursday
  5: 2, // Friday
  6: 1, // Saturday
};

// Yamaghanda Kaal slots
const YAMAGHANDA_SLOTS: Record<number, number> = {
  0: 5, // Sunday
  1: 4, // Monday
  2: 3, // Tuesday
  3: 2, // Wednesday
  4: 1, // Thursday
  5: 7, // Friday
  6: 6, // Saturday
};

export interface KaalTime {
  start: Date;
  end: Date;
}

export interface PanchangInfo {
  date: Date;
  moonPhase: MoonPhaseInfo;
  // Yoga
  yoga: string;
  yogaNumber: number;
  yogaQuality: "auspicious" | "inauspicious" | "neutral";
  // Karana
  karana: string;
  karanaQuality: "auspicious" | "inauspicious" | "neutral";
  // Inauspicious times
  rahuKaal: KaalTime;
  gulikaKaal: KaalTime;
  yamaghanda: KaalTime;
  // Auspicious time
  abhijitMuhurta: KaalTime;
  // Sun times
  sunrise: Date;
  sunset: Date;
  // Day ruler
  dayRuler: string;
}

const DAY_RULERS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function getSunTimes(date: Date): { sunrise: Date; sunset: Date } {
  const dayOfYear = getDayOfYear(date);
  const latitude = 28.6;
  const declination = 23.45 * Math.sin((2 * Math.PI / 365) * (dayOfYear - 81));
  const decRad = (declination * Math.PI) / 180;
  const latRad = (latitude * Math.PI) / 180;
  const cosH = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(decRad)));
  const hourAngle = (Math.acos(cosH) * 180) / Math.PI;

  const sunriseHour = 12 - hourAngle / 15;
  const sunsetHour = 12 + hourAngle / 15;

  const sunrise = new Date(date);
  sunrise.setHours(Math.floor(sunriseHour), Math.round((sunriseHour % 1) * 60), 0, 0);
  const sunset = new Date(date);
  sunset.setHours(Math.floor(sunsetHour), Math.round((sunsetHour % 1) * 60), 0, 0);

  return { sunrise, sunset };
}

function getKaalTime(date: Date, sunrise: Date, sunset: Date, slot: number): KaalTime {
  const dayMs = sunset.getTime() - sunrise.getTime();
  const slotMs = dayMs / 8;
  const start = new Date(sunrise.getTime() + (slot - 1) * slotMs);
  const end = new Date(start.getTime() + slotMs);
  return { start, end };
}

// Approximate Sun longitude (degrees 0-360)
function getSunLongitude(date: Date): number {
  const dayOfYear = getDayOfYear(date);
  // Sun moves ~0.9856° per day, starts ~280° at Jan 1
  return (280.46 + 0.9856 * dayOfYear) % 360;
}

// Approximate Moon longitude (degrees 0-360)
function getMoonLongitude(date: Date): number {
  // Moon moves ~13.176° per day
  const J2000 = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
  const days = (date.getTime() - J2000.getTime()) / (1000 * 60 * 60 * 24);
  return (218.32 + 13.176 * days) % 360;
}

function getYoga(date: Date): { yoga: string; yogaNumber: number } {
  const sunLong = getSunLongitude(date);
  const moonLong = getMoonLongitude(date);
  const sum = ((sunLong + moonLong) % 360 + 360) % 360;
  const yogaIndex = Math.floor(sum / (360 / 27)) % 27;
  return { yoga: YOGAS[yogaIndex], yogaNumber: yogaIndex + 1 };
}

function getKarana(date: Date): string {
  const moonPhase = getMoonPhase(date);
  // 60 karanas per lunar month. karana index = floor(phase * 60)
  const karanaIndex = Math.floor(moonPhase.phase * 60) % 60;

  // First karana is Kimstughna (fixed), last 3 are fixed too
  // Karanas 0 = Kimstughna, 1-56 cycle through 7 movable karanas, 57=Shakuni, 58=Chatushpada, 59=Naga
  if (karanaIndex === 0) return "Kimstughna";
  if (karanaIndex === 57) return "Shakuni";
  if (karanaIndex === 58) return "Chatushpada";
  if (karanaIndex === 59) return "Naga";
  return KARANAS_CYCLE[(karanaIndex - 1) % 7];
}

export function getPanchang(date: Date): PanchangInfo {
  const { sunrise, sunset } = getSunTimes(date);
  const moonPhase = getMoonPhase(date);
  const dayOfWeek = date.getDay();

  const { yoga, yogaNumber } = getYoga(date);
  const karana = getKarana(date);

  const rahuKaal = getKaalTime(date, sunrise, sunset, RAHU_KAAL_SLOTS[dayOfWeek]);
  const gulikaKaal = getKaalTime(date, sunrise, sunset, GULIKA_KAAL_SLOTS[dayOfWeek]);
  const yamaghanda = getKaalTime(date, sunrise, sunset, YAMAGHANDA_SLOTS[dayOfWeek]);

  // Abhijit Muhurta: the 8th muhurta of the day (each muhurta = day/15)
  const dayMs = sunset.getTime() - sunrise.getTime();
  const muhurtaMs = dayMs / 15;
  const abhijitStart = new Date(sunrise.getTime() + 7 * muhurtaMs);
  const abhijitEnd = new Date(abhijitStart.getTime() + muhurtaMs);

  return {
    date,
    moonPhase,
    yoga,
    yogaNumber,
    yogaQuality: YOGA_QUALITY[yoga] || "neutral",
    karana,
    karanaQuality: KARANA_QUALITY[karana] || "neutral",
    rahuKaal,
    gulikaKaal,
    yamaghanda,
    abhijitMuhurta: { start: abhijitStart, end: abhijitEnd },
    sunrise,
    sunset,
    dayRuler: DAY_RULERS[dayOfWeek],
  };
}
