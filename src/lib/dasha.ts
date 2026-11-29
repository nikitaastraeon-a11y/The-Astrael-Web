/**
 * dasha — builds the nested Vimshottari Daśā tree (Mahā → Antar → Pratyantar)
 * from the API's mahadasha list. Sub-periods are derived by the standard
 * proportional rule and anchored so the (partial) first period stays exact.
 */

export const DASHA_YEARS: Record<string, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7,
  Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};
const SEQ = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const TOTAL = 120;
export const YEAR_MS = 365.2425 * 86400 * 1000;

const rotate = (lord: string) => {
  const i = SEQ.indexOf(lord);
  return i < 0 ? SEQ : [...SEQ.slice(i), ...SEQ.slice(0, i)];
};

export interface Period {
  lord: string;
  start: number;   // ms
  end: number;     // ms
  years: number;   // full length of THIS period
  level: number;
  children?: Period[];
}

/** Divide a parent period [startMs, startMs+parentYears] into its sub-periods. */
const subPeriods = (parentLord: string, startMs: number, parentYears: number, level: number): Period[] => {
  const seq = rotate(parentLord);
  let cursor = startMs;
  return seq.map((lord) => {
    const years = (parentYears * DASHA_YEARS[lord]) / TOTAL;
    const start = cursor;
    const end = cursor + years * YEAR_MS;
    cursor = end;
    return { lord, start, end, years, level };
  });
};

export interface DashaRaw { lord: string; start: string; end: string; years?: number; }

export const buildDashaTree = (raw: DashaRaw[]): Period[] => {
  if (!raw.length) return [];
  const birth = new Date(raw[0].start).getTime();

  return raw.map((d) => {
    const start = new Date(d.start).getTime();
    const end = new Date(d.end).getTime();
    const fullYears = DASHA_YEARS[d.lord] ?? d.years ?? 0;
    const spanYears = (end - start) / YEAR_MS;
    const elapsed = Math.max(0, fullYears - spanYears);
    const vStart = start - elapsed * YEAR_MS; // virtual full-period start

    let antars = subPeriods(d.lord, vStart, fullYears, 2).map((a) => ({
      ...a,
      children: subPeriods(a.lord, a.start, a.years, 3).filter((c) => c.end > birth),
    }));
    antars = antars.filter((a) => a.end > birth);

    return { lord: d.lord, start, end, years: fullYears, level: 1, children: antars };
  });
};

/** Compute the next level of sub-periods for any period, on demand. */
export const divide = (p: Period, birth: number): Period[] =>
  subPeriods(p.lord, p.start, p.years, p.level + 1).filter((c) => c.end > birth);

/** Find the active period at each level for a given moment. */
export const activeChain = (tree: Period[], now = Date.now()) => {
  const maha = tree.find((m) => m.start <= now && now < m.end) ?? null;
  const antar = maha?.children?.find((a) => a.start <= now && now < a.end) ?? null;
  const prat = antar?.children?.find((p) => p.start <= now && now < p.end) ?? null;
  return { maha, antar, prat };
};

export const progress = (p: Period, now = Date.now()) =>
  Math.max(0, Math.min(1, (now - p.start) / (p.end - p.start)));
