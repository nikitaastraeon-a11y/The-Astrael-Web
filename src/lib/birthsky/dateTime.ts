/**
 * Universal flexible date and time parsing & formatting utilities for The Astrael.
 * Allows copy-pasting almost any real-world format:
 * - Dates: "27/06/1996", "06/27/1996", "1996-06-27", "June 27, 1996", "27th June 1996", "27 Jun 1996", "27061996", ISO strings, etc.
 * - Times: "09:26 PM", "21:26", "9:26pm", "9.26 pm", "21:26:00", "0926", "9 pm", etc.
 */

export interface DateValue {
  day: number;
  month: number;
  year: number;
}

export interface TimeValue {
  hour12: number;
  minute: number;
  isPM: boolean;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const MONTH_MAP: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

export const pad2 = (n: number): string => String(n).padStart(2, "0");

export const daysInMonth = (month: number, year: number): number => {
  if (!month || !year) return 31;
  return new Date(year, month, 0).getDate();
};

/**
 * Universal date parser that accepts any common string format, Date object, or partial values.
 */
export function parseFlexibleDate(raw: unknown, yearMin = 1900, yearMax = 2100): DateValue | null {
  if (!raw) return null;

  if (typeof raw === "object" && raw !== null) {
    if ("day" in raw && "month" in raw && "year" in raw) {
      const d = raw as DateValue;
      if (d.day >= 1 && d.day <= 31 && d.month >= 1 && d.month <= 12 && d.year >= 1000) {
        return { day: Math.min(d.day, daysInMonth(d.month, d.year)), month: d.month, year: d.year };
      }
    }
    if (raw instanceof Date && !isNaN(raw.getTime())) {
      return { day: raw.getDate(), month: raw.getMonth() + 1, year: raw.getFullYear() };
    }
  }

  const str = String(raw).trim();
  if (!str) return null;

  // Check if string contains month word (e.g. "June 27, 1996" or "27th June 1996" or "27-Jun-1996")
  const wordMonthMatch = str.match(/([a-zA-Z]{3,10})/);
  if (wordMonthMatch) {
    const monthWord = wordMonthMatch[1].toLowerCase();
    const monthNum = MONTH_MAP[monthWord];
    if (monthNum) {
      // Remove ordinal suffixes (1st, 2nd, 3rd, 4th, 27th) and extract numbers
      const cleaned = str.replace(/\b(\d+)(st|nd|rd|th)\b/gi, "$1");
      const nums = cleaned.replace(/[^\d]+/g, " ").trim().split(/\s+/).map(Number).filter(Boolean);
      if (nums.length >= 2) {
        let day = 1;
        let year = 2000;
        if (nums[0] > 31) {
          // Format like "1996 June 27"
          year = nums[0];
          day = nums[1];
        } else if (nums[1] > 31) {
          // Format like "27 June 1996" or "June 27 1996"
          day = nums[0];
          year = nums[1];
        } else if (nums.length >= 3 && nums[2] > 31) {
          day = nums[0];
          year = nums[2];
        } else {
          day = nums[0];
          year = nums[1];
        }

        if (year < 100) year += year > 30 ? 1900 : 2000;
        day = Math.min(Math.max(day, 1), daysInMonth(monthNum, year));
        return { day, month: monthNum, year };
      }
    }
  }

  // Handle ISO format YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = str.match(/^(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { day: Math.min(d, daysInMonth(m, y)), month: m, year: y };
    }
  }

  // Extract all numeric parts
  const cleanedDigits = str.replace(/[^\d]+/g, " ").trim().split(/\s+/).map(Number).filter(Boolean);

  // If 3 numbers (e.g. 27/06/1996 or 06/27/1996 or 27-6-96)
  if (cleanedDigits.length === 3) {
    let [p1, p2, p3] = cleanedDigits;

    let year = p3;
    let day = p1;
    let month = p2;

    if (p1 > 1000) {
      // YYYY-MM-DD
      year = p1;
      month = p2;
      day = p3;
    } else if (p3 < 100) {
      year = p3 + (p3 > 30 ? 1900 : 2000);
    }

    // Disambiguate DD/MM vs MM/DD:
    // If first number > 12 -> it must be Day (DD/MM/YYYY)
    // If second number > 12 -> it must be Day (MM/DD/YYYY)
    if (p1 > 12 && p2 <= 12) {
      day = p1;
      month = p2;
    } else if (p2 > 12 && p1 <= 12) {
      day = p2;
      month = p1;
    }

    if (month >= 1 && month <= 12 && year >= yearMin && year <= yearMax) {
      day = Math.min(Math.max(day, 1), daysInMonth(month, year));
      return { day, month, year };
    }
  }

  // Handle compact 8-digit strings like "27061996" or "19960627"
  const compactDigits = str.replace(/[^\d]/g, "");
  if (compactDigits.length === 8) {
    // Check if starts with year
    const yStart = Number(compactDigits.slice(0, 4));
    if (yStart >= yearMin && yStart <= yearMax) {
      const m = Number(compactDigits.slice(4, 6));
      const d = Number(compactDigits.slice(6, 8));
      if (m >= 1 && m <= 12) {
        return { day: Math.min(Math.max(d, 1), daysInMonth(m, yStart)), month: m, year: yStart };
      }
    }

    // Otherwise DDMMYYYY
    const d = Number(compactDigits.slice(0, 2));
    const m = Number(compactDigits.slice(2, 4));
    const y = Number(compactDigits.slice(4, 8));
    if (m >= 1 && m <= 12 && y >= yearMin && y <= yearMax) {
      return { day: Math.min(Math.max(d, 1), daysInMonth(m, y)), month: m, year: y };
    }
  }

  return null;
}

/**
 * Universal time parser that accepts any common 12h/24h string format or partial values.
 */
export function parseFlexibleTime(raw: unknown): (TimeValue & { hour24: number }) | null {
  if (!raw) return null;

  if (typeof raw === "object" && raw !== null) {
    if ("hour12" in raw && "minute" in raw && "isPM" in raw) {
      const t = raw as TimeValue;
      const h12 = Math.min(Math.max(t.hour12 || 12, 1), 12);
      const min = Math.min(Math.max(t.minute || 0, 0), 59);
      const isPM = Boolean(t.isPM);
      const hour24 = isPM ? (h12 === 12 ? 12 : h12 + 12) : (h12 === 12 ? 0 : h12);
      return { hour12: h12, minute: min, isPM, hour24 };
    }
    if (raw instanceof Date && !isNaN(raw.getTime())) {
      const h24 = raw.getHours();
      const min = raw.getMinutes();
      const isPM = h24 >= 12;
      const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
      return { hour12, minute: min, isPM, hour24: h24 };
    }
  }

  const str = String(raw).trim().toLowerCase();
  if (!str) return null;

  const hasPM = /\bpm\b|p\.m\.|pm/i.test(str);
  const hasAM = /\bam\b|a\.m\.|am/i.test(str);

  // Remove am/pm and non-digits
  const digits = str.replace(/[^\d:]/g, " ").trim().split(/[:\s]+/).filter(Boolean).map(Number);

  let hour: number | undefined;
  let min = 0;

  if (digits.length >= 2) {
    hour = digits[0];
    min = digits[1];
  } else if (digits.length === 1) {
    const s = String(digits[0]);
    if (s.length <= 2) {
      hour = Number(s);
      min = 0;
    } else if (s.length === 3) {
      hour = Number(s.slice(0, 1));
      min = Number(s.slice(1));
    } else if (s.length >= 4) {
      hour = Number(s.slice(0, 2));
      min = Number(s.slice(2, 4));
    }
  }

  if (hour === undefined || isNaN(hour) || isNaN(min) || min < 0 || min > 59) {
    return null;
  }

  let isPM = false;
  let hour12 = 12;
  let hour24 = 0;

  if (hasPM || hasAM) {
    isPM = hasPM;
    if (hour === 0) {
      hour12 = 12;
      hour24 = isPM ? 12 : 0;
    } else if (hour > 12) {
      hour24 = Math.min(hour, 23);
      hour12 = hour24 - 12;
      isPM = true;
    } else {
      hour12 = Math.min(Math.max(hour, 1), 12);
      hour24 = isPM ? (hour12 === 12 ? 12 : hour12 + 12) : (hour12 === 12 ? 0 : hour12);
    }
  } else {
    // 24-hour interpretation
    hour24 = Math.min(Math.max(hour, 0), 23);
    if (hour24 === 0) {
      hour12 = 12;
      isPM = false;
    } else if (hour24 === 12) {
      hour12 = 12;
      isPM = true;
    } else if (hour24 > 12) {
      hour12 = hour24 - 12;
      isPM = true;
    } else {
      hour12 = hour24;
      isPM = false;
    }
  }

  return { hour12, minute: min, isPM, hour24 };
}

/**
 * Format date for poster display (e.g. "27 JUNE 1996").
 */
export function formatDatePoster(
  date: DateValue | string | Date,
  style: "long" | "short" | "with-weekday" = "long"
): string {
  const d = typeof date === "object" && "day" in date ? date : parseFlexibleDate(date);
  if (!d) return "";

  const monthName = MONTH_NAMES[d.month - 1] || "";
  const monthShort = monthName.slice(0, 3);

  if (style === "short") {
    return `${d.day} ${monthShort.toUpperCase()} ${d.year}`;
  }

  if (style === "with-weekday") {
    const dt = new Date(d.year, d.month - 1, d.day);
    const weekday = dt.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    return `${weekday}, ${d.day} ${monthName.toUpperCase()} ${d.year}`;
  }

  return `${d.day} ${monthName.toUpperCase()} ${d.year}`;
}

/**
 * Format time for poster display (e.g. "9:26 PM").
 */
export function formatTimePoster(
  time: TimeValue | string | Date,
  use24h = false
): string {
  const t = typeof time === "object" && "hour12" in time ? parseFlexibleTime(time) : parseFlexibleTime(time);
  if (!t) return "";

  if (use24h) {
    return `${pad2(t.hour24)}:${pad2(t.minute)}`;
  }
  return `${t.hour12}:${pad2(t.minute)} ${t.isPM ? "PM" : "AM"}`;
}

/**
 * Format date to standard ISO "YYYY-MM-DD".
 */
export function toISODateString(d: DateValue): string {
  return `${d.year}-${pad2(d.month)}-${pad2(d.day)}`;
}

/**
 * Format time to standard 24h "HH:MM".
 */
export function to24hTimeString(t: TimeValue): string {
  const h24 = t.isPM ? (t.hour12 === 12 ? 12 : t.hour12 + 12) : (t.hour12 === 12 ? 0 : t.hour12);
  return `${pad2(h24)}:${pad2(t.minute)}`;
}

/**
 * Accurately compute the UTC Date for astronomical calculations (Swiss Ephemeris / D3 celestial)
 * from local wall-clock birth time and resolved UTC offset in hours.
 */
export function computeUtcDate(
  day: number,
  month: number,
  year: number,
  hour24: number,
  minute: number,
  utcOffsetHours: number
): Date {
  const localWallUtc = Date.UTC(year, month - 1, day, hour24, minute, 0);
  const utcMillis = localWallUtc - utcOffsetHours * 3600000;
  return new Date(utcMillis);
}
