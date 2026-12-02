import type { Placement } from "@/lib/account";

export const fmtDeg = (d: number) => `${Math.floor(d)}° ${String(Math.floor((d % 1) * 60)).padStart(2, "0")}′`;

/** One cell of the `.al-big3` grid: Lagna, Moon or Sun with sign, degree and nakshatra. */
export function PlacementCell({ p }: { p: Placement }) {
  return (
    <div>
      <small>{p.label}</small>
      <strong>{p.rashi}</strong>
      <span>{p.uncertain ? p.sign : `${p.sign} ${fmtDeg(p.degree)}`}</span>
      {p.nakshatra && <span>{p.nakshatra} nakshatra</span>}
    </div>
  );
}
