import React from "react";
import { BeautifulChartData } from "./chartData";
import { Flame, Mountain, Wind, Droplets, Compass, Sparkles, Scale } from "lucide-react";

interface AspectMatrixCardProps {
  chart: BeautifulChartData;
  isDark?: boolean;
}

export default function AspectMatrixCard({ chart, isDark = true }: AspectMatrixCardProps) {
  const { elementSummary, modalitySummary, aspects } = chart;

  const totalPoints =
    elementSummary.fire + elementSummary.earth + elementSummary.air + elementSummary.water;

  const firePct = Math.round((elementSummary.fire / totalPoints) * 100);
  const earthPct = Math.round((elementSummary.earth / totalPoints) * 100);
  const airPct = Math.round((elementSummary.air / totalPoints) * 100);
  const waterPct = Math.round((elementSummary.water / totalPoints) * 100);

  const harmoniousCount = aspects.filter((a) => a.nature === "harmonious").length;
  const dynamicCount = aspects.filter((a) => a.nature === "dynamic").length;

  return (
    <div
      className={`p-5 rounded-2xl border transition-all ${
        isDark
          ? "bg-stone-950/80 border-stone-800 text-stone-200"
          : "bg-white border-stone-200 text-stone-800 shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800/80 mb-4">
        <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400 flex items-center gap-2">
          <Scale className="w-4 h-4 text-amber-500" />
          <span>Elemental & Harmonic Matrix</span>
        </h4>
        <span className="text-xs font-mono text-stone-500">16 Celestial Points</span>
      </div>

      {/* 4 Elements Breakdown */}
      <div className="space-y-2.5 mb-5">
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 text-rose-500 font-semibold">
              <Flame className="w-3.5 h-3.5" /> Fire ({elementSummary.fire})
            </span>
            <span className="font-mono text-stone-400">{firePct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${firePct}%` }} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 text-emerald-500 font-semibold">
              <Mountain className="w-3.5 h-3.5" /> Earth ({elementSummary.earth})
            </span>
            <span className="font-mono text-stone-400">{earthPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${earthPct}%` }} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 text-sky-500 font-semibold">
              <Wind className="w-3.5 h-3.5" /> Air ({elementSummary.air})
            </span>
            <span className="font-mono text-stone-400">{airPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${airPct}%` }} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 text-purple-500 font-semibold">
              <Droplets className="w-3.5 h-3.5" /> Water ({elementSummary.water})
            </span>
            <span className="font-mono text-purple-400 font-bold">{waterPct}% (Dominant)</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${waterPct}%` }} />
          </div>
        </div>
      </div>

      {/* Modalities & Aspect Balance Cards */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
        <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800">
          <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider mb-1">Modalities</p>
          <div className="text-xs space-y-0.5">
            <div className="flex justify-between">
              <span className="text-stone-500">Cardinal:</span>
              <span className="font-mono font-semibold">{modalitySummary.cardinal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Fixed:</span>
              <span className="font-mono font-semibold">{modalitySummary.fixed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Mutable:</span>
              <span className="font-mono font-semibold text-purple-400">{modalitySummary.mutable}</span>
            </div>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800">
          <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wider mb-1">Aspect Energy</p>
          <div className="text-xs space-y-0.5">
            <div className="flex justify-between text-emerald-500">
              <span>Harmonious:</span>
              <span className="font-mono font-semibold">{harmoniousCount}</span>
            </div>
            <div className="flex justify-between text-rose-500">
              <span>Dynamic:</span>
              <span className="font-mono font-semibold">{dynamicCount}</span>
            </div>
            <div className="flex justify-between text-amber-500 font-medium">
              <span>Ratio:</span>
              <span className="font-mono">{((harmoniousCount / (dynamicCount || 1)) * 1).toFixed(1)}x Flow</span>
            </div>
          </div>
        </div>
      </div>

      {/* Highlighted Pattern: Cosmic Cradle */}
      <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-amber-500 dark:text-amber-400 mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Major Geometric Configuration: Cosmic Cradle</span>
        </div>
        <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-[11px]">
          Formed by Uranus (25° Tau), Mars (28° Can), the Pisces Stellium (Venus & Saturn), and South Node (27° Vir).
          A protective geometric basket channeling high-tension oppositions into creative spiritual alchemy.
        </p>
      </div>
    </div>
  );
}
