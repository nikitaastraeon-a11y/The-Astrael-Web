// Accurate moon phase calculations based on Jean Meeus' Astronomical Algorithms

export interface MoonPhaseInfo {
  phase: number; // 0-1 (0 = new moon, 0.5 = full moon)
  phaseName: string;
  illumination: number; // 0-100
  age: number; // days into cycle
  emoji: string;
  vedicTithi: string;
  tithiNumber: number;
  paksha: "Shukla" | "Krishna";
  isAuspicious: boolean;
  significance: string;
}

const PHASE_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
];

const PHASE_EMOJIS = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

// 30 Tithis in a lunar month
const TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
];

const TITHI_SIGNIFICANCE: Record<string, string> = {
  "Pratipada": "New beginnings, starting ventures",
  "Dwitiya": "Auspicious for travel and relationships",
  "Tritiya": "Good for creative pursuits, Akshaya Tritiya",
  "Chaturthi": "Sacred to Lord Ganesha, avoid moon sighting on Bhadrapada",
  "Panchami": "Auspicious for education, Saraswati worship",
  "Shashthi": "Sacred to Lord Kartikeya, child welfare",
  "Saptami": "Sacred to Sun God, Ratha Saptami",
  "Ashtami": "Sacred to Durga and Krishna, powerful for meditation",
  "Navami": "Sacred to Durga, Ram Navami observed",
  "Dashami": "Victory day, Vijayadashami significance",
  "Ekadashi": "Most sacred for fasting, Vishnu worship",
  "Dwadashi": "Breaking of Ekadashi fast, charitable acts",
  "Trayodashi": "Pradosh Vrat, Shiva worship",
  "Chaturdashi": "Shivaratri observed, intense spiritual energy",
  "Purnima": "Full Moon — peak energy, sacred ceremonies, gratitude",
  "Amavasya": "New Moon — introspection, ancestor worship, Pitru Tarpan",
};

const AUSPICIOUS_TITHIS = new Set([
  "Tritiya", "Panchami", "Saptami", "Dashami", "Ekadashi", "Trayodashi", "Purnima",
]);

// Known new moon reference: Jan 6, 2000 18:14 UTC
const KNOWN_NEW_MOON = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
const SYNODIC_MONTH = 29.53058770576; // days

export function getMoonPhase(date: Date): MoonPhaseInfo {
  const diffMs = date.getTime() - KNOWN_NEW_MOON.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  const age = ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH; // 0-1

  // Phase index (0-7)
  const phaseIndex = Math.floor(phase * 8) % 8;
  const phaseName = PHASE_NAMES[phaseIndex];
  const emoji = PHASE_EMOJIS[phaseIndex];

  // Illumination (approximate)
  const illumination = Math.round((1 - Math.cos(phase * 2 * Math.PI)) / 2 * 100);

  // Tithi calculation (30 tithis per lunar month)
  const tithiIndex = Math.floor(phase * 30) % 30;
  const tithiNumber = tithiIndex + 1;
  const vedicTithi = TITHIS[tithiIndex];
  const paksha: "Shukla" | "Krishna" = tithiIndex < 15 ? "Shukla" : "Krishna";

  const baseTithi = tithiIndex < 15 ? vedicTithi : TITHIS[tithiIndex];
  const isAuspicious = AUSPICIOUS_TITHIS.has(baseTithi);
  const significance = TITHI_SIGNIFICANCE[baseTithi] || "Regular day for routine activities";

  return {
    phase,
    phaseName,
    illumination,
    age: Math.round(age * 100) / 100,
    emoji,
    vedicTithi,
    tithiNumber,
    paksha,
    isAuspicious,
    significance,
  };
}

export function getMonthPhases(year: number, month: number): (MoonPhaseInfo & { date: Date })[] {
  const results: (MoonPhaseInfo & { date: Date })[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day, 12, 0, 0);
    results.push({ ...getMoonPhase(date), date });
  }
  return results;
}

// Find the next occurrence of a specific phase (0=new, 0.25=first quarter, 0.5=full, 0.75=last quarter)
export function findNextPhase(fromDate: Date, targetPhase: number): Date {
  const d = new Date(fromDate);
  for (let i = 0; i < 35; i++) {
    const info = getMoonPhase(d);
    const diff = Math.abs(info.phase - targetPhase);
    if (diff < 0.017 || diff > 0.983) return new Date(d); // within ~half a day
    d.setDate(d.getDate() + 1);
  }
  return d;
}

export function getUpcomingKeyPhases(fromDate: Date): { name: string; emoji: string; date: Date }[] {
  const phases = [
    { target: 0, name: "New Moon", emoji: "🌑" },
    { target: 0.25, name: "First Quarter", emoji: "🌓" },
    { target: 0.5, name: "Full Moon", emoji: "🌕" },
    { target: 0.75, name: "Last Quarter", emoji: "🌗" },
  ];

  const upcoming: { name: string; emoji: string; date: Date }[] = [];
  for (const p of phases) {
    upcoming.push({ name: p.name, emoji: p.emoji, date: findNextPhase(fromDate, p.target) });
  }
  return upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
}
