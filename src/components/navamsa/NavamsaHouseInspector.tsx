import React from "react";
import {
  NavamsaPlanetData,
  NavamsaChartPreset,
  ZODIAC_SIGNS,
  BHAVA_TITLES,
  NavamsaThemeKey,
  NAVAMSA_THEMES,
} from "./navamsaData";
import { Sparkles, Eye, Shield, Compass, Heart, Crown, Award, ChevronRight } from "lucide-react";

interface NavamsaHouseInspectorProps {
  preset: NavamsaChartPreset;
  themeKey: NavamsaThemeKey;
  activeHouse: number | null;
  activePlanet: string | null;
  onSelectHouse: (h: number | null) => void;
  onSelectPlanet: (p: string | null) => void;
}

export const NavamsaHouseInspector: React.FC<NavamsaHouseInspectorProps> = ({
  preset,
  themeKey,
  activeHouse,
  activePlanet,
  onSelectHouse,
  onSelectPlanet,
}) => {
  const theme = NAVAMSA_THEMES[themeKey] || NAVAMSA_THEMES.imperial_obsidian;
  const isDark = themeKey !== "kashi_archival" && themeKey !== "modern_alabaster";

  // Default to House 1 or House of active planet if no house explicitly selected
  const displayHouse = activePlanet
    ? preset.planets.find((p) => p.name === activePlanet)?.navamsaHouse || 1
    : activeHouse || 1;

  const signId = (((preset.d9AscendantSignId - 1 + displayHouse - 1) % 12) + 1);
  const sign = ZODIAC_SIGNS[signId] || ZODIAC_SIGNS[1];
  const bhava = BHAVA_TITLES[displayHouse] || BHAVA_TITLES[1];

  const planetsInHouse = preset.planets.filter((p) => p.navamsaHouse === displayHouse);

  const selectedPlanet = activePlanet
    ? preset.planets.find((p) => p.name === activePlanet)
    : null;

  // House category
  const isKendra = [1, 4, 7, 10].includes(displayHouse);
  const isTrikona = [1, 5, 9].includes(displayHouse);
  const isDusthana = [6, 8, 12].includes(displayHouse);

  return (
    <div
      className={`rounded-xl border p-5 transition-all duration-300 shadow-xl`}
      style={{
        backgroundColor: theme.palette.cardBg,
        borderColor: theme.palette.cardBorder,
        color: isDark ? "#F8F6F0" : "#1C1917",
      }}
    >
      {/* Header: House Number & Classification */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-stone-200/30 dark:border-stone-800/60">
        <div className="flex items-center gap-2.5">
          <span
            className="flex items-center justify-center w-8 h-8 rounded-lg font-serif text-lg font-semibold"
            style={{
              backgroundColor: themeKey === "the_astrael" ? "rgba(222,117,56,0.2)" : isDark ? "rgba(212,175,55,0.15)" : "rgba(184,57,43,0.1)",
              color: themeKey === "the_astrael" ? "#FFA96B" : isDark ? "#F4E295" : "#B8392B",
            }}
          >
            {displayHouse}
          </span>
          <div>
            <h3 className="font-serif text-lg leading-tight font-medium">
              {bhava.sanskrit} · {bhava.english.split("·")[0]}
            </h3>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-stone-400">
              {sign.name} ({sign.sanskrit}) · Ruled by {sign.lord}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isKendra && (
            <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-500">
              Vishnu Kendra
            </span>
          )}
          {isTrikona && !isKendra && (
            <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border border-purple-500/30 bg-purple-500/10 text-purple-400">
              Lakshmi Trikona
            </span>
          )}
          {isDusthana && (
            <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border border-stone-500/30 bg-stone-500/10 text-stone-400">
              Moksha Dusthana
            </span>
          )}
        </div>
      </div>

      {/* Navamsa Dharma & Spouse Interpretation */}
      <div
        className="rounded-lg p-3.5 mb-4 text-[12.5px] leading-relaxed border"
        style={{
          backgroundColor: isDark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.02)",
          borderColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
        }}
      >
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] mb-1.5 text-stone-400">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Navamsa D9 Fruit & Soul Blueprint</span>
        </div>
        <p className="text-stone-300 dark:text-stone-300 text-stone-600 font-light">
          {bhava.theme}
        </p>
      </div>

      {/* Planets situated in this House */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-stone-400">
            Occupying Grahas ({planetsInHouse.length})
          </span>
          <span className="font-mono text-[10px] text-stone-500">
            Tap a planet to trace aspects
          </span>
        </div>

        {planetsInHouse.length === 0 ? (
          <div className="py-6 text-center text-stone-400 text-xs font-mono border border-dashed rounded-lg border-stone-300 dark:border-stone-800">
            No planets in House {displayHouse} in Navamsa · Governed by {sign.lord}
          </div>
        ) : (
          planetsInHouse.map((planet) => {
            const isSelected = activePlanet === planet.name;
            return (
              <div
                key={planet.name}
                onClick={() => onSelectPlanet(isSelected ? null : planet.name)}
                className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? "border-amber-400/80 bg-amber-500/10 shadow-md"
                    : isDark
                    ? "border-stone-800 bg-stone-900/40 hover:border-stone-700 hover:bg-stone-800/40"
                    : "border-stone-200 bg-stone-50/80 hover:border-stone-300 hover:bg-stone-100"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-serif">{planet.symbol}</span>
                    <span className="font-serif font-medium text-base">
                      {planet.name}
                    </span>
                    <span className="font-mono text-[11px] text-stone-400">
                      ({planet.sanskrit})
                    </span>
                    {planet.isRetrograde && (
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-semibold">
                        ℞
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {planet.isVargottama && (
                      <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                        <Crown className="w-2.5 h-2.5" />
                        Vargottama
                      </span>
                    )}
                    {planet.dignity === "exalted" && (
                      <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        ▲ Exalted
                      </span>
                    )}
                    {planet.isPushkara && (
                      <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        ★ Pushkara
                      </span>
                    )}
                  </div>
                </div>

                {/* Degrees, Nakshatra & Karaka */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mb-2 text-stone-400">
                  <div>
                    <span className="text-stone-500">Degree: </span>
                    <span className="text-stone-300 dark:text-stone-200">
                      {planet.rashiDegree.toFixed(1)}° ({sign.name})
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500">Nakshatra: </span>
                    <span className="text-stone-300 dark:text-stone-200">
                      {planet.nakshatra} (P{planet.pada})
                    </span>
                  </div>
                  {planet.karaka && (
                    <div className="col-span-2 flex items-center gap-1.5 pt-1 border-t border-stone-200 dark:border-stone-800/80">
                      <Award className="w-3 h-3 text-amber-400 shrink-0" />
                      <span className="text-stone-300 dark:text-stone-200">
                        {planet.karakaTitle}
                      </span>
                    </div>
                  )}
                </div>

                {/* Specific Planetary Fruit */}
                <p className="text-[11.5px] leading-relaxed text-stone-300 dark:text-stone-300 text-stone-600 italic">
                  "{planet.navamsaFruit}"
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* House Selector Quick Tabs */}
      <div className="mt-5 pt-3.5 border-t border-stone-200 dark:border-stone-800">
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-stone-400 block mb-2">
          Jump to Bhava (1–12)
        </span>
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => {
            const isCurr = displayHouse === h;
            const hasPlanets = preset.planets.some((p) => p.navamsaHouse === h);
            return (
              <button
                key={h}
                onClick={() => onSelectHouse(h)}
                className={`py-1.5 rounded text-xs font-mono transition-colors ${
                  isCurr
                    ? "bg-amber-500 text-stone-900 font-bold shadow"
                    : hasPlanets
                    ? "bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300 dark:hover:bg-stone-700"
                    : "bg-stone-100 dark:bg-stone-900/60 text-stone-400 hover:text-stone-300"
                }`}
              >
                H{h}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NavamsaHouseInspector;

