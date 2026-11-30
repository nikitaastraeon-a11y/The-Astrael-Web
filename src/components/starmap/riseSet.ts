import { lstDeg } from "@/lib/birthsky/astro";

const D2R = Math.PI / 180;
const SIDEREAL_DAY_MS = 86164090.5;

export type RiseSet =
  | { kind: "circumpolar" }
  | { kind: "never" }
  | { kind: "normal"; up: boolean; rise: Date; set: Date };

/**
 * The rise and set around `date` for an object at RA/Dec (degrees).
 * Above the horizon: the rise it came up at and the set it goes down at.
 * Below: the set it went down at and the next rise.
 * `positionAt` re-evaluates a moving body (the Moon) at each event time.
 */
export function riseSet(
  ra: number, dec: number, lat: number, lon: number, date: Date,
  h0 = -0.5667, positionAt?: (d: Date) => { ra: number; dec: number },
): RiseSet {
  const solve = (r: number, d: number, around: Date) => {
    const cosH0 = (Math.sin(h0 * D2R) - Math.sin(lat * D2R) * Math.sin(d * D2R)) / (Math.cos(lat * D2R) * Math.cos(d * D2R));
    if (cosH0 < -1) return "circumpolar" as const;
    if (cosH0 > 1) return "never" as const;
    const H = ((lstDeg(around, lon) - r + 540) % 360) - 180;      // hour angle now, −180…180
    const transit = around.getTime() - (H / 360) * SIDEREAL_DAY_MS;
    const H0 = Math.acos(cosH0) / D2R;
    return { transit, half: (H0 / 360) * SIDEREAL_DAY_MS, up: Math.abs(H) < H0 };
  };
  const first = solve(ra, dec, date);
  if (typeof first === "string") return { kind: first };
  let rise = first.transit - first.half, set = first.transit + first.half;
  if (!first.up) {
    if (rise < date.getTime()) rise += SIDEREAL_DAY_MS;
    if (set > date.getTime()) set -= SIDEREAL_DAY_MS;
  }
  if (positionAt) {
    // Two refinements per event are plenty for the Moon's ~0.5°/hour drift.
    const refine = (t: number, which: "rise" | "set") => {
      for (let i = 0; i < 2; i++) {
        const p = positionAt(new Date(t));
        const s = solve(p.ra, p.dec, new Date(t));
        if (typeof s === "string") return t;
        const cand = which === "rise" ? s.transit - s.half : s.transit + s.half;
        // keep the event on the same side of `date`
        const k = Math.round((t - cand) / SIDEREAL_DAY_MS);
        t = cand + k * SIDEREAL_DAY_MS;
      }
      return t;
    };
    rise = refine(rise, "rise"); set = refine(set, "set");
  }
  return { kind: "normal", up: first.up, rise: new Date(rise), set: new Date(set) };
}

export function clockTime(d: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(d);
  } catch {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }).format(d);
  }
}
