import React from "react";
import { NavamsaThemeKey, NAVAMSA_THEMES } from "./navamsaData";
import { Check, Sparkles } from "lucide-react";

interface NavamsaThemeSelectorProps {
  currentTheme: NavamsaThemeKey;
  onSelectTheme: (theme: NavamsaThemeKey) => void;
}

export const NavamsaThemeSelector: React.FC<NavamsaThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  const themeList = Object.values(NAVAMSA_THEMES);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] font-medium text-stone-400">
            Select Navamsa Design Style ({themeList.length} Variations)
          </span>
        </div>
        <span className="font-mono text-[11px] text-stone-500">
          Vedic North Indian Architecture
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {themeList.map((theme) => {
          const isSelected = currentTheme === theme.id;
          return (
            <button
              key={theme.id}
              onClick={() => onSelectTheme(theme.id)}
              className={`group relative text-left p-3.5 rounded-xl border transition-all duration-300 flex flex-col justify-between ${
                isSelected
                  ? "border-amber-400/90 bg-stone-900/90 shadow-lg scale-[1.02] ring-1 ring-amber-400/50"
                  : "border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/40 hover:border-stone-400 dark:hover:border-stone-700 hover:shadow-md"
              }`}
            >
              {/* Top Row: Theme Name + Checkmark */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-amber-500 block mb-0.5">
                    {theme.era}
                  </span>
                  <h4 className="font-serif font-medium text-[15px] leading-snug">
                    {theme.name}
                  </h4>
                </div>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shrink-0 shadow">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Tagline */}
              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-light line-clamp-2 mb-3">
                {theme.tagline}
              </p>

              {/* Color Swatch Dots */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-stone-100 dark:border-stone-800/80">
                {theme.sampleColors.map((color, i) => (
                  <span
                    key={i}
                    className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-sm shrink-0"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default NavamsaThemeSelector;

