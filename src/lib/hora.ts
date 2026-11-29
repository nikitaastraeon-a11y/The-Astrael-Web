// Planetary Hora calculations based on Vedic astrology
// Hora divides each day/night into planetary hours ruled by specific planets

export interface HoraEntry {
  planet: string;
  symbol: string;
  startTime: Date;
  endTime: Date;
  isDay: boolean;
  significance: string;
  color: string;
}

export interface DayHoraInfo {
  dayRuler: string;
  dayRulerSymbol: string;
  sunrise: Date;
  sunset: Date;
  dayHoras: HoraEntry[];
  nightHoras: HoraEntry[];
}

// Chaldean order of planets (used for hora sequence)
const HORA_SEQUENCE = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];

const PLANET_INFO: Record<string, { symbol: string; color: string; goodFor: string; avoidFor: string }> = {
  Sun:     { symbol: "☉", color: "#f59e0b", goodFor: "Government work, authority matters, leadership, health", avoidFor: "Secret activities, covert operations" },
  Moon:    { symbol: "☽", color: "#94a3b8", goodFor: "Travel, relationships, creativity, public dealings", avoidFor: "Surgery, confrontations" },
  Mars:    { symbol: "♂", color: "#ef4444", goodFor: "Physical activities, courage, property, engineering", avoidFor: "Travel, marriage negotiations, lending money" },
  Mercury: { symbol: "☿", color: "#22c55e", goodFor: "Communication, business, studies, writing, trade", avoidFor: "Long-term commitments without analysis" },
  Jupiter: { symbol: "♃", color: "#eab308", goodFor: "Spiritual activities, education, investments, marriage", avoidFor: "Aggressive actions, disputes" },
  Venus:   { symbol: "♀", color: "#ec4899", goodFor: "Art, music, romance, luxury purchases, celebrations", avoidFor: "Harsh negotiations, legal battles" },
  Saturn:  { symbol: "♄", color: "#6366f1", goodFor: "Discipline, structure, mining, agriculture, meditation", avoidFor: "New ventures, auspicious beginnings" },
};

// Day rulers: Sunday=Sun, Monday=Moon, etc.
const DAY_RULERS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

// The hora sequence starting index for each day ruler
// On any day, the first hora of the day is ruled by the day's ruler
function getHoraStartIndex(dayOfWeek: number): number {
  const ruler = DAY_RULERS[dayOfWeek];
  return HORA_SEQUENCE.indexOf(ruler);
}

// Approximate sunrise/sunset based on date and a default latitude (~28°N for Vedic tradition)
// For accuracy without an API, we use a solar declination formula
function getSunTimes(date: Date): { sunrise: Date; sunset: Date } {
  const dayOfYear = getDayOfYear(date);
  const latitude = 28.6; // Default (Delhi-ish, traditional Vedic reference)

  // Solar declination (simplified)
  const declination = 23.45 * Math.sin((2 * Math.PI / 365) * (dayOfYear - 81));
  const decRad = (declination * Math.PI) / 180;
  const latRad = (latitude * Math.PI) / 180;

  // Hour angle
  const cosH = -Math.tan(latRad) * Math.tan(decRad);
  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const hourAngle = (Math.acos(clampedCosH) * 180) / Math.PI;

  const sunriseHour = 12 - hourAngle / 15;
  const sunsetHour = 12 + hourAngle / 15;

  const sunrise = new Date(date);
  sunrise.setHours(Math.floor(sunriseHour), Math.round((sunriseHour % 1) * 60), 0, 0);

  const sunset = new Date(date);
  sunset.setHours(Math.floor(sunsetHour), Math.round((sunsetHour % 1) * 60), 0, 0);

  return { sunrise, sunset };
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDayHoras(date: Date): DayHoraInfo {
  const { sunrise, sunset } = getSunTimes(date);
  const dayOfWeek = date.getDay();
  const ruler = DAY_RULERS[dayOfWeek];
  const startIdx = getHoraStartIndex(dayOfWeek);

  // Day duration in ms, divided into 12 horas
  const dayDurationMs = sunset.getTime() - sunrise.getTime();
  const dayHoraDurationMs = dayDurationMs / 12;

  // Night duration: from sunset to next sunrise
  const nextSunrise = new Date(sunrise);
  nextSunrise.setDate(nextSunrise.getDate() + 1);
  const { sunrise: nextSunriseTime } = getSunTimes(nextSunrise);
  const nightDurationMs = nextSunriseTime.getTime() - sunset.getTime();
  const nightHoraDurationMs = nightDurationMs / 12;

  const dayHoras: HoraEntry[] = [];
  const nightHoras: HoraEntry[] = [];

  for (let i = 0; i < 12; i++) {
    const planetIdx = (startIdx + i) % 7;
    const planet = HORA_SEQUENCE[planetIdx];
    const info = PLANET_INFO[planet];
    const startTime = new Date(sunrise.getTime() + i * dayHoraDurationMs);
    const endTime = new Date(sunrise.getTime() + (i + 1) * dayHoraDurationMs);

    dayHoras.push({
      planet,
      symbol: info.symbol,
      startTime,
      endTime,
      isDay: true,
      significance: info.goodFor,
      color: info.color,
    });
  }

  for (let i = 0; i < 12; i++) {
    const planetIdx = (startIdx + 12 + i) % 7;
    const planet = HORA_SEQUENCE[planetIdx];
    const info = PLANET_INFO[planet];
    const startTime = new Date(sunset.getTime() + i * nightHoraDurationMs);
    const endTime = new Date(sunset.getTime() + (i + 1) * nightHoraDurationMs);

    nightHoras.push({
      planet,
      symbol: info.symbol,
      startTime,
      endTime,
      isDay: false,
      significance: info.goodFor,
      color: info.color,
    });
  }

  return {
    dayRuler: ruler,
    dayRulerSymbol: PLANET_INFO[ruler].symbol,
    sunrise,
    sunset,
    dayHoras,
    nightHoras,
  };
}

export function getCurrentHora(date: Date): HoraEntry | null {
  const info = getDayHoras(date);
  const now = date.getTime();

  for (const h of [...info.dayHoras, ...info.nightHoras]) {
    if (now >= h.startTime.getTime() && now < h.endTime.getTime()) {
      return h;
    }
  }
  return null;
}

export function getWeekHoraHighlights(startDate: Date): { date: Date; dayRuler: string; symbol: string; bestHora: HoraEntry }[] {
  const results = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const info = getDayHoras(d);
    // Best hora = Jupiter hora (most auspicious) during daytime
    const bestHora = info.dayHoras.find(h => h.planet === "Jupiter") || info.dayHoras[0];
    results.push({
      date: d,
      dayRuler: info.dayRuler,
      symbol: info.dayRulerSymbol,
      bestHora,
    });
  }
  return results;
}

export { PLANET_INFO };
