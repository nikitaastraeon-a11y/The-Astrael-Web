import React from "react";
import { BeautifulChartData, ChartPoint, formatDegreeMinutes } from "./chartData";
import { PLANET_SVG_GLYPHS, ASPECT_SVG_ICONS } from "./AstroVectorGlyphs";
import { Sparkles, Shield, Compass, Activity, ArrowRight, Zap, Star } from "lucide-react";

interface PlanetInspectorHUDProps {
  chart: BeautifulChartData;
  selectedPoint: ChartPoint | null;
  onClear: () => void;
  onSelectPointById: (id: string) => void;
  isDark?: boolean;
}

export default function PlanetInspectorHUD({
  chart,
  selectedPoint,
  onClear,
  onSelectPointById,
  isDark = true,
}: PlanetInspectorHUDProps) {
  if (!selectedPoint) {
    return (
      <div
        className={`p-5 rounded-2xl border transition-all ${
          isDark
            ? "bg-stone-900/60 border-stone-800 text-stone-300"
            : "bg-white/80 border-stone-200 text-stone-700 shadow-sm"
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Interactive Celestial Inspector
            </h4>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Hover or click any planet or cusp to isolate its harmonic aspect rays.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Connected aspects for this point
  const connectedAspects = chart.aspects.filter(
    (a) => a.point1 === selectedPoint.name || a.point2 === selectedPoint.name
  );

  const glyphRenderer = PLANET_SVG_GLYPHS[selectedPoint.name] || PLANET_SVG_GLYPHS.Sun;

  return (
    <div
      className={`p-5 rounded-2xl border transition-all shadow-xl animate-in fade-in slide-in-from-top-2 ${
        isDark
          ? "bg-stone-950/90 border-stone-800 text-stone-200 backdrop-blur-md"
          : "bg-white border-stone-200 text-stone-800 shadow-md"
      }`}
    >
      {/* Header with Glyph, Name, Degree and Close */}
      <div className="flex items-start justify-between pb-3 border-b border-stone-200 dark:border-stone-800/80">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center p-2 text-amber-400 shadow-sm">
            <div className="w-7 h-7">{glyphRenderer("#D4AF37")}</div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">
                {selectedPoint.name}
              </h3>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 dark:text-amber-400 font-semibold border border-amber-500/20">
                {selectedPoint.sign} {selectedPoint.degreesStr}
              </span>
              {selectedPoint.isRetrograde && (
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 font-bold border border-rose-500/20">
                  ℞ Retrograde
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-mono mt-0.5">
              House {selectedPoint.house} · {selectedPoint.category.toUpperCase()}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="text-xs px-2.5 py-1 rounded-full text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition"
        >
          ✕
        </button>
      </div>

      {/* Dignity & Astrological Signatures */}
      <div className="mt-3.5 space-y-2">
        {selectedPoint.dignity && (
          <div className="flex items-center gap-2 text-xs">
            <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-semibold text-stone-900 dark:text-stone-100">Dignity:</span>
            <span className="text-amber-600 dark:text-amber-300 font-medium">
              {selectedPoint.dignity}
            </span>
          </div>
        )}

        {selectedPoint.meaning && (
          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300/90 italic">
            "{selectedPoint.meaning}"
          </p>
        )}
      </div>

      {/* Active Aspect Rays for this Planet */}
      <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase tracking-wider text-stone-400">
            Active Aspect Rays ({connectedAspects.length})
          </span>
          <span className="text-[11px] text-stone-500">Exact Orb</span>
        </div>

        {connectedAspects.length === 0 ? (
          <p className="text-xs text-stone-400 italic py-2">No major Ptolemaic aspects within 8°.</p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {connectedAspects.map((asp) => {
              const otherName = asp.point1 === selectedPoint.name ? asp.point2 : asp.point1;
              const otherPoint = chart.points.find((p) => p.name === otherName);

              let aspectColor = "text-sky-400 bg-sky-400/10 border-sky-400/20";
              if (asp.type === "Trine") aspectColor = "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
              if (asp.type === "Square") aspectColor = "text-rose-400 bg-rose-400/10 border-rose-400/20";
              if (asp.type === "Opposition") aspectColor = "text-purple-400 bg-purple-400/10 border-purple-400/20";
              if (asp.type === "Conjunction") aspectColor = "text-amber-400 bg-amber-400/10 border-amber-400/20";

              return (
                <div
                  key={asp.id}
                  onClick={() => otherPoint && onSelectPointById(otherPoint.id)}
                  className="flex items-center justify-between p-2 rounded-xl bg-stone-100 dark:bg-stone-900/60 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer border border-transparent hover:border-stone-700"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md border font-mono ${aspectColor}`}
                    >
                      {asp.type}
                    </span>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                      {otherName}
                    </span>
                    {otherPoint && (
                      <span className="text-[11px] font-mono text-stone-400">
                        {otherPoint.sign} {otherPoint.degreesStr}
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                    {asp.orb.toFixed(2)}°
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
