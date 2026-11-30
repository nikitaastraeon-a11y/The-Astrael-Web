import React from "react";
import { NavamsaThemeKey, NAVAMSA_THEMES } from "./navamsaData";
import { Check } from "lucide-react";

interface NavamsaThemeSelectorProps {
  currentTheme: NavamsaThemeKey;
  onSelectTheme: (theme: NavamsaThemeKey) => void;
}

/** Design-style picker. The cards are site panels; only the swatches show the artwork palettes. */
export const NavamsaThemeSelector: React.FC<NavamsaThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  const themeList = Object.values(NAVAMSA_THEMES);

  return (
    <section className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <span className="al-label">Design style ({themeList.length})</span>
        <span className="text-xs text-muted-foreground">North Indian chart artwork</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {themeList.map((theme) => {
          const isSelected = currentTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTheme(theme.id)}
              className={`relative min-w-0 text-left p-3.5 border bg-card text-foreground transition-colors flex flex-col justify-between ${
                isSelected ? "border-foreground ring-1 ring-inset ring-foreground" : "border-border hover:border-foreground"
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <span className="al-label !text-[.62rem] mb-1">{theme.era}</span>
                  <span className="block font-bold text-[15px] leading-snug">{theme.name}</span>
                </div>
                {isSelected && (
                  <span className="w-5 h-5 bg-foreground text-background flex items-center justify-center shrink-0" aria-hidden>
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{theme.tagline}</p>

              <div className="flex items-center gap-1.5 pt-2 border-t border-border" aria-hidden>
                {theme.sampleColors.map((color, i) => (
                  <span
                    key={i}
                    className="w-4 h-4 border border-border shrink-0"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default NavamsaThemeSelector;
