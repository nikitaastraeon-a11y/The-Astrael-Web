import React, { useState } from "react";
import { GLYPH } from "./PlanetGlyph";
import { SIGN_NAMES, aspectedHouses } from "@/lib/vedic";

interface Planet {
  name: string;
  sign_id: number;
  house: number;
  is_retrograde: boolean;
  degree_in_sign?: number;
  nakshatra?: string;
}

interface ChartProps {
  planets: Planet[];
  houses: { house: number; sign: string; sign_id: number }[];
  ascendantSignId: number;
  title: string;
  spotlight?: string | null;   // planet name to spotlight (draws drishti)
  showDetail?: boolean;
}

// Authentic North-Indian diamond geometry on a 300×300 grid.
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

const NorthIndianChart: React.FC<ChartProps> = ({
  planets, houses, ascendantSignId, title, spotlight = null, showDetail = true,
}) => {
  const [active, setActive] = useState<number | null>(null);

  const byHouse: Record<number, Planet[]> = {};
  planets.forEach((p) => { (byHouse[p.house] ||= []).push(p); });

  const signOf = (h: number) => {
    const found = houses.find((d) => d.house === h);
    return found?.sign_id ?? ((ascendantSignId - 1 + h - 1) % 12) + 1;
  };

  // Spotlight: which house holds it + which houses it aspects
  const spotPlanet = spotlight ? planets.find((p) => p.name === spotlight) : null;
  const spotHouse = spotPlanet?.house ?? null;
  const aspHouses = spotPlanet ? aspectedHouses(spotPlanet.name, spotPlanet.house) : [];

  const activePlanets = active ? byHouse[active] ?? [] : [];
  const activeSign = active ? signOf(active) : 0;

  return (
    <div className="flex flex-col items-center w-full">
      <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-4">
        {title}
      </p>

      <svg viewBox="-2 -2 304 304" className="w-full max-w-[360px] select-none"
        style={{ fontFamily: "var(--font-mono), monospace" }}>

        {/* skeleton */}
        <g stroke="currentColor" className="text-border" strokeWidth={1} fill="none">
          <rect x={0} y={0} width={300} height={300} />
          <line x1={0} y1={0} x2={300} y2={300} />
          <line x1={300} y1={0} x2={0} y2={300} />
          <polygon points="150,0 300,150 150,300 0,150" />
        </g>

        {/* drishti aspect lines (under glyphs) */}
        {spotHouse && aspHouses.map((ah) => (
          <line key={ah}
            x1={HOUSES[spotHouse].cx} y1={HOUSES[spotHouse].cy}
            x2={HOUSES[ah].cx} y2={HOUSES[ah].cy}
            stroke="currentColor" className="text-foreground"
            strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
        ))}

        {Object.entries(HOUSES).map(([numStr, house]) => {
          const h = Number(numStr);
          const signId = signOf(h);
          const ps = byHouse[h] ?? [];
          const isLagna = h === 1;
          const isActive = active === h;
          const isSpot = spotHouse === h;
          const isAsp = aspHouses.includes(h);

          const n = ps.length;
          const rowW = (n - 1) * 18;
          const startX = house.cx - rowW / 2;

          return (
            <g key={h}
              role="button" tabIndex={0}
              aria-label={`House ${h}, ${SIGN_NAMES[signId]}, ${ps.map(p => p.name).join(", ") || "no planets"}`}
              onFocus={() => setActive(h)} onBlur={() => setActive(null)}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActive(h);
                }
              }}
              onMouseEnter={() => setActive(h)}
              onMouseLeave={() => setActive(null)}
              onClick={() => setActive(isActive ? null : h)}
              style={{ cursor: "pointer" }}>

              <polygon points={house.poly} fill="currentColor"
                className={isSpot ? "text-foreground" : isAsp ? "text-foreground" : "text-foreground"}
                style={{
                  opacity: isSpot ? 0.12 : isActive ? 0.08 : isAsp ? 0.05 : isLagna ? 0.035 : 0,
                  transition: "opacity 0.25s ease",
                }} />

              {/* sign number */}
              <text x={house.cx} y={house.cy - (n ? 15 : 2)} textAnchor="middle"
                fontSize={10.5} className="fill-muted-foreground">
                {signId}
              </text>

              {/* planet glyphs */}
              {ps.map((p, i) => (
                <g key={p.name} transform={`translate(${startX + i * 18 - 8}, ${house.cy - 7})`}>
                  <svg width={17} height={17} viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"
                    className={p.is_retrograde ? "text-muted-foreground" : "text-foreground"}>
                    {GLYPH[p.name]}
                  </svg>
                  {p.is_retrograde && (
                    <text x={14} y={4} fontSize={7} className="fill-muted-foreground">℞</text>
                  )}
                </g>
              ))}

              {isLagna && (
                <text x={house.cx} y={16} textAnchor="middle" fontSize={6.5}
                  className="fill-muted-foreground" style={{ letterSpacing: "0.15em" }}>
                  ASC
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {showDetail && (
        <div className="mt-4 w-full max-w-[360px] min-h-[66px] border border-border glass-card px-4 py-3.5">
          {active ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground">
                  House {active}{active === 1 && " · Lagna"}
                </span>
                <span className="font-body text-[15px] text-foreground font-medium">
                  {SIGN_NAMES[activeSign]} <span className="text-muted-foreground text-[12px]">({activeSign})</span>
                </span>
              </div>
              {activePlanets.length ? (
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {activePlanets.map((p) => (
                    <span key={p.name} className="font-body text-[14px] text-foreground inline-flex items-center gap-1.5">
                      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth={1.7} strokeLinecap="round" className="text-foreground">
                        {GLYPH[p.name]}
                      </svg>
                      {p.name}
                      {p.degree_in_sign != null && (
                        <span className="text-muted-foreground font-mono text-[12px]">{p.degree_in_sign.toFixed(1)}°</span>
                      )}
                      {p.is_retrograde && <span className="text-muted-foreground">℞</span>}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="font-body text-[14px] text-muted-foreground">No planets here</span>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full py-2">
              <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground">
                Hover or tap a house to read it →
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NorthIndianChart;
