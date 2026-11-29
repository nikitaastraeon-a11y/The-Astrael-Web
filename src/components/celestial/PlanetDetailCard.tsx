import { type PlanetPosition, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import { computeAspects, PLANET_SYMBOLS, NATURE_COLORS } from "@/lib/transits";

export function PlanetDetailCard({
  planet,
  allPlanets,
  lastUpdated,
  onClose,
}: {
  planet: PlanetPosition;
  allPlanets: PlanetPosition[];
  lastUpdated: Date | null;
  onClose: () => void;
}) {
  const color = getPlanetColor(planet.name);
  const aspects = computeAspects(planet, allPlanets);
  const sym = PLANET_SYMBOLS[planet.name] || "●";

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[360px] max-w-[95vw] rounded-xl animate-fade-in z-20"
      style={{
        background: "rgba(8, 14, 22, 0.97)",
        border: `1px solid ${color}40`,
        boxShadow: `0 12px 40px rgba(0,0,0,0.6), 0 0 30px ${color}12`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3" style={{ borderBottom: `1px solid ${color}15` }}>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: "28px", color }}>{sym}</span>
          <div>
            <h3 className="font-display text-lg leading-tight" style={{ color }}>
              {planet.name}
              {planet.is_retrograde && <span className="ml-1.5 text-sm" style={{ color: "#ff6b6b" }}>℞ Retrograde</span>}
            </h3>
            <p className="font-mono text-xs mt-0.5" style={{ color: "rgba(200,210,220,0.6)" }}>
              {planet.celestial_sign} · {(planet.tropical_degree % 30).toFixed(2)}°
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-mono transition-colors"
          style={{ color: "rgba(150,170,200,0.5)", background: "rgba(150,170,200,0.08)" }}
        >
          ✕
        </button>
      </div>

      {/* Position Data */}
      <div className="px-5 py-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-mono" style={{ borderBottom: "1px solid rgba(100,150,200,0.08)" }}>
        <div>
          <span style={{ color: "rgba(150,170,200,0.4)" }}>Tropical</span>
          <p style={{ color: "rgba(200,210,220,0.8)" }}>{planet.tropical_degree.toFixed(2)}°</p>
        </div>
        <div>
          <span style={{ color: "rgba(150,170,200,0.4)" }}>Sidereal</span>
          <p style={{ color: "rgba(200,210,220,0.8)" }}>{planet.absolute_degree.toFixed(2)}°</p>
        </div>
        <div>
          <span style={{ color: "rgba(150,170,200,0.4)" }}>Vedic Sign</span>
          <p style={{ color: "rgba(200,210,220,0.8)" }}>{planet.sign} {planet.degree_in_sign.toFixed(1)}°</p>
        </div>
        <div>
          <span style={{ color: "rgba(150,170,200,0.4)" }}>Nakshatra</span>
          <p style={{ color: "rgba(200,210,220,0.8)" }}>{planet.nakshatra}</p>
        </div>
      </div>

      {/* Aspects */}
      <div className="px-5 py-3">
        <p className="font-mono text-[11px] mb-2" style={{ color: "rgba(150,170,200,0.45)" }}>
          ASPECTS ({aspects.length})
        </p>
        {aspects.length === 0 && (
          <p className="text-xs font-mono" style={{ color: "rgba(150,170,200,0.3)" }}>No major aspects</p>
        )}
        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
          {aspects.map((a, i) => (
            <div key={i} className="flex items-center justify-between text-xs font-mono rounded-md px-2.5 py-1.5"
              style={{ background: "rgba(100,150,200,0.04)" }}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: getPlanetColor(a.planet), fontSize: "14px" }}>
                  {PLANET_SYMBOLS[a.planet] || "●"}
                </span>
                <span style={{ color: "rgba(200,210,220,0.8)" }}>{a.planet}</span>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: NATURE_COLORS[a.nature], fontSize: "14px" }}>{a.symbol}</span>
                <span style={{ color: NATURE_COLORS[a.nature] }}>{a.aspectName}</span>
                <span style={{ color: "rgba(150,170,200,0.35)" }}>orb {a.orb}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      {lastUpdated && (
        <div className="px-5 pb-3 text-[10px] font-mono text-right" style={{ color: "rgba(150,170,200,0.2)" }}>
          Live · {lastUpdated.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
