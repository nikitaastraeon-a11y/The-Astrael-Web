import React from "react";
import {
  NavamsaPlanetData,
  NavamsaChartPreset,
  ZODIAC_SIGNS,
  BHAVA_TITLES,
  NavamsaThemeKey,
  NAVAMSA_THEMES,
} from "./navamsaData";
import { Crown, Award } from "lucide-react";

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
  // Page chrome follows the site theme; themeKey only styles the chart artwork.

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
    <section className="al-panel">
      {/* Header: house number and classification */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <span className="al-num flex items-center justify-center w-9 h-9 shrink-0 border border-foreground text-lg font-bold">
            {displayHouse}
          </span>
          <div className="min-w-0">
            <h3 className="!mb-0">
              {bhava.sanskrit} · {bhava.english.split("·")[0]}
            </h3>
            <p className="text-xs text-muted-foreground">
              {sign.name} ({sign.sanskrit}) · ruled by {sign.lord}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isKendra && <span className="al-badge">Vishnu kendra</span>}
          {isTrikona && !isKendra && <span className="al-badge">Lakshmi trikona</span>}
          {isDusthana && <span className="al-badge">Moksha dusthana</span>}
        </div>
      </div>

      {/* What this house means in the Navamsa */}
      <div className="mb-4 pl-3 border-l-2 border-al-gold">
        <span className="al-label mb-1">In the Navamsa</span>
        <p className="text-sm text-muted-foreground">{bhava.theme}</p>
      </div>

      {/* Planets in this house */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="al-label">Grahas here ({planetsInHouse.length})</span>
          <span className="text-xs text-muted-foreground">Tap a planet to trace its aspects</span>
        </div>

        {planetsInHouse.length === 0 ? (
          <div className="py-6 px-3 text-center text-sm text-muted-foreground border border-dashed border-border">
            No planets in house {displayHouse} of the Navamsa · governed by {sign.lord}
          </div>
        ) : (
          planetsInHouse.map((planet) => {
            const isSelected = activePlanet === planet.name;
            return (
              <button
                key={planet.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPlanet(isSelected ? null : planet.name)}
                className={`block w-full text-left p-3 border bg-background transition-colors ${
                  isSelected ? "border-foreground ring-1 ring-inset ring-foreground" : "border-border hover:border-foreground"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg" aria-hidden>{planet.symbol}</span>
                    <span className="font-bold">{planet.name}</span>
                    <span className="text-xs text-muted-foreground">({planet.sanskrit})</span>
                    {planet.isRetrograde && <span className="al-badge" title="Retrograde">℞</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {planet.isVargottama && (
                      <span className="al-badge">
                        <Crown className="w-3 h-3" aria-hidden />
                        Vargottama
                      </span>
                    )}
                    {planet.dignity === "exalted" && <span className="al-badge">▲ Exalted</span>}
                    {planet.isPushkara && <span className="al-badge">★ Pushkara</span>}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-2 text-xs mb-2">
                  <div>
                    <dt className="text-muted-foreground">Degree</dt>
                    <dd className="al-num">{planet.rashiDegree.toFixed(1)}° ({sign.name})</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Nakshatra</dt>
                    <dd>{planet.nakshatra} (pada {planet.pada})</dd>
                  </div>
                  {planet.karaka && (
                    <div className="col-span-2 flex items-center gap-1.5 pt-1.5 border-t border-border">
                      <Award className="w-3 h-3 text-al-gold shrink-0" aria-hidden />
                      <dd>{planet.karakaTitle}</dd>
                    </div>
                  )}
                </dl>

                <p className="text-sm leading-relaxed text-muted-foreground">{planet.navamsaFruit}</p>
              </button>
            );
          })
        )}
      </div>

      {/* Jump to a house */}
      <div className="mt-5 pt-3.5 border-t border-border">
        <span className="al-label mb-2">Go to house</span>
        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Go to house">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => {
            const isCurr = displayHouse === h;
            const hasPlanets = preset.planets.some((p) => p.navamsaHouse === h);
            return (
              <button
                key={h}
                type="button"
                aria-pressed={isCurr}
                onClick={() => onSelectHouse(h)}
                className={`al-num min-h-9 py-1.5 text-xs border transition-colors ${
                  isCurr
                    ? "bg-foreground text-background border-foreground font-bold"
                    : hasPlanets
                    ? "bg-card text-foreground border-border font-semibold hover:border-foreground"
                    : "bg-card text-muted-foreground border-border hover:border-foreground"
                }`}
              >
                H{h}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default NavamsaHouseInspector;
