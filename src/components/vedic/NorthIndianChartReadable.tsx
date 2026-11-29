import React from "react";

interface Planet {
  name: string;
  sign_id: number;
  house: number;
  is_retrograde: boolean;
  degree_in_sign?: number;
}

interface ChartProps {
  planets: Planet[];
  houses: { house: number; sign: string; sign_id: number }[];
  ascendantSignId: number;
  title: string;
}

// Same authentic North-Indian diamond geometry as NorthIndianChart, on a 300×300 grid.
interface House { poly: string; cx: number; cy: number; }
const HOUSES: Record<number, House> = {
  1:  { poly: "150,0 225,75 150,150 75,75",     cx: 150, cy: 72 },
  2:  { poly: "0,0 150,0 75,75",                cx: 73,  cy: 32 },
  3:  { poly: "0,0 75,75 0,150",                cx: 34,  cy: 73 },
  4:  { poly: "0,150 75,75 150,150 75,225",     cx: 75,  cy: 150 },
  5:  { poly: "0,150 75,225 0,300",             cx: 34,  cy: 227 },
  6:  { poly: "0,300 75,225 150,300",           cx: 73,  cy: 268 },
  7:  { poly: "150,300 75,225 150,150 225,225", cx: 150, cy: 228 },
  8:  { poly: "150,300 225,225 300,300",        cx: 227, cy: 268 },
  9:  { poly: "300,300 225,225 300,150",        cx: 266, cy: 227 },
  10: { poly: "300,150 225,225 150,150 225,75", cx: 225, cy: 150 },
  11: { poly: "300,150 225,75 300,0",           cx: 266, cy: 73 },
  12: { poly: "300,0 225,75 150,0",             cx: 227, cy: 32 },
};

const ABBR: Record<string, string> = {
  Sun: "SU", Moon: "MO", Mars: "MA", Mercury: "ME", Jupiter: "JU",
  Venus: "VE", Saturn: "SA", Rahu: "RA", Ketu: "KE",
  Uranus: "UR", Neptune: "NE", Pluto: "PL",
};

// Bold, high-contrast variant: thicker rules, full-strength ink, text labels
// (abbreviation + degree) instead of glyphs. Built for legibility at a glance
// rather than interaction — no hover state, everything is always on.
const NorthIndianChartReadable: React.FC<ChartProps> = ({
  planets, houses, ascendantSignId, title,
}) => {
  const byHouse: Record<number, Planet[]> = {};
  planets.forEach((p) => { (byHouse[p.house] ||= []).push(p); });

  const signOf = (h: number) => {
    const found = houses.find((d) => d.house === h);
    return found?.sign_id ?? ((ascendantSignId - 1 + h - 1) % 12) + 1;
  };

  return (
    <div className="flex flex-col items-center w-full">
      <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-4">
        {title}
      </p>

      <svg viewBox="-2 -2 304 304" className="w-full max-w-[360px] select-none"
        style={{ fontFamily: "var(--font-mono), monospace" }}>

        {/* bold skeleton — full-strength ink, not the muted border tone */}
        <g stroke="currentColor" className="text-foreground" strokeWidth={1.8} fill="none"
          strokeLinejoin="round">
          <rect x={0} y={0} width={300} height={300} />
          <line x1={0} y1={0} x2={300} y2={300} />
          <line x1={300} y1={0} x2={0} y2={300} />
          <polygon points="150,0 300,150 150,300 0,150" />
        </g>

        {Object.entries(HOUSES).map(([numStr, house]) => {
          const h = Number(numStr);
          const signId = signOf(h);
          const ps = byHouse[h] ?? [];
          const isLagna = h === 1;
          const rowH = 13;
          const blockTop = house.cy - ((ps.length - 1) * rowH) / 2;

          return (
            <g key={h}>
              {/* sign number */}
              <text x={house.cx} y={house.cy - (ps.length ? rowH * ps.length / 2 + 10 : 3)}
                textAnchor="middle" fontSize={11} fontWeight={600}
                className="fill-foreground">
                {signId}
              </text>

              {/* planet abbreviation + degree, always visible, stacked */}
              {ps.map((p, i) => (
                <text key={p.name}
                  x={house.cx} y={blockTop + i * rowH + 4}
                  textAnchor="middle" fontSize={11} fontWeight={700}
                  className="fill-foreground">
                  {ABBR[p.name] ?? p.name.slice(0, 2).toUpperCase()}
                  {p.degree_in_sign != null ? ` ${Math.round(p.degree_in_sign)}°` : ""}
                  {p.is_retrograde ? " R" : ""}
                </text>
              ))}

              {isLagna && (
                <text x={house.cx} y={16} textAnchor="middle" fontSize={7.5} fontWeight={700}
                  className="fill-foreground" style={{ letterSpacing: "0.15em" }}>
                  ASC
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default NorthIndianChartReadable;
