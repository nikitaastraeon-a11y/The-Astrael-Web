import React, { useRef, useEffect } from "react";
import { AURA_PALETTE } from "@/lib/aura/palette";
import { generateAuraArtwork } from "@/lib/aura/engine";
import { generateAuraPortrait } from "@/lib/aura/portrait";
import type { AuraConfig, AuraPortraitConfig, AuraStudioMode, CustomerInfo } from "@/lib/aura/types";
import { Sparkles } from "lucide-react";

interface AuraCardPosterProps {
  mode: AuraStudioMode;
  auraConfig: AuraConfig;
  portraitConfig: AuraPortraitConfig;
  customer: CustomerInfo;
  className?: string;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
}

export const AuraCardPoster: React.FC<AuraCardPosterProps> = ({
  mode,
  auraConfig,
  portraitConfig,
  customer,
  className = "",
  canvasRef: externalCanvasRef,
}) => {
  const localCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef || localCanvasRef;

  const primaryDef = AURA_PALETTE[auraConfig.primaryColor] || AURA_PALETTE.indigo;
  const secondaryDef = AURA_PALETTE[auraConfig.secondaryColor] || AURA_PALETTE.blue;
  const accentDef = AURA_PALETTE[auraConfig.accentColor] || AURA_PALETTE.gold;

  const defaultAuraCode = `${primaryDef.name.toUpperCase()} · ${secondaryDef.name.toUpperCase()} · ${accentDef.name.toUpperCase()}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (mode === "card") {
      const width = 1200;
      const height = 1600;
      canvas.width = width;
      canvas.height = height;

      generateAuraArtwork({
        canvas,
        config: auraConfig,
        customDimensions: { width, height },
      });
    } else {
      const width = 1200;
      const height = 1600;
      canvas.width = width;
      canvas.height = height;

      generateAuraPortrait({
        canvas,
        image: portraitConfig.imageElement,
        auraConfig,
        portraitConfig,
        customWidth: width,
        customHeight: height,
      });
    }
  }, [mode, auraConfig, portraitConfig]);

  const isDark = auraConfig.cardTheme === "velvet-dark";
  const isFullCard = auraConfig.cardDisplayMode === "full-card" && mode === "card";
  const t = auraConfig.textConfig;

  const hasTopText = t?.showHeader || t?.showName;
  const hasBottomText = t?.showArchetype || t?.showAuraCode || t?.showColorGrid || t?.showFooter;

  return (
    <div
      className={`relative mx-auto w-full max-w-[560px] select-none rounded-xl overflow-hidden border border-border/70 shadow-2xl transition-all duration-300 ${
        isDark ? "bg-[#0c0d10] text-[#f0f0f4]" : "bg-[#f9f7f3] text-[#1c1b18]"
      } ${className}`}
      style={{
        aspectRatio: "3 / 4",
      }}
    >
      {/* Background Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover block"
      />

      {/* Editorial Typography Overlay (For Aura Card Full Mode) */}
      {isFullCard && (hasTopText || hasBottomText) && (
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 sm:p-8 md:p-10">
          {/* Header */}
          {hasTopText ? (
            <div className="text-center space-y-1.5 pt-2">
              {t?.showHeader && (
                <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.35em] uppercase opacity-60 flex items-center justify-center gap-1.5">
                  <Sparkles size={10} className="opacity-75" />{" "}
                  {t.headerText || "The Astrael · Vedic Energetic Study"}
                </p>
              )}
              {t?.showName && (
                <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-normal tracking-wide">
                  {t.nameText || (customer.name ? customer.name.toUpperCase() : "YOUR AURA")}
                </h2>
              )}
              <div className="mx-auto w-12 h-px bg-current opacity-30 my-1" />
            </div>
          ) : (
            <div />
          )}

          {/* Bottom Card Info */}
          {hasBottomText ? (
            <div className="text-center space-y-3 pb-2">
              {/* Archetype Title */}
              {(t?.showArchetype || t?.showAuraCode) && (
                <div>
                  {t?.showArchetype && (
                    <p className="font-serif italic text-lg sm:text-xl md:text-2xl font-normal tracking-wide opacity-95">
                      {t.archetypeText || auraConfig.archetype || "The Intuitive Observer"}
                    </p>
                  )}
                  {t?.showAuraCode && (
                    <p className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.25em] uppercase text-amber-700 dark:text-amber-300/90 mt-1">
                      {t.auraCodeText || `Aura Code: ${defaultAuraCode}`}
                    </p>
                  )}
                </div>
              )}

              {/* 3-Column Color Spectrum */}
              {t?.showColorGrid && (
                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-current/15 max-w-sm mx-auto">
                  <div className="text-center">
                    <span className="block font-mono text-[8px] sm:text-[9px] tracking-wider uppercase opacity-50">
                      Primary
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-wide">
                      {primaryDef.name}
                    </span>
                  </div>
                  <div className="text-center">
                    <span className="block font-mono text-[8px] sm:text-[9px] tracking-wider uppercase opacity-50">
                      Secondary
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-wide">
                      {secondaryDef.name}
                    </span>
                  </div>
                  <div className="text-center">
                    <span className="block font-mono text-[8px] sm:text-[9px] tracking-wider uppercase opacity-50">
                      Accent
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-wide">
                      {accentDef.name}
                    </span>
                  </div>
                </div>
              )}

              {/* Footer Metadata */}
              {t?.showFooter && (
                <div className="font-mono text-[8px] tracking-[0.2em] uppercase opacity-40 pt-1">
                  {t.footerText || `Seed #${auraConfig.seed} · Movement: ${auraConfig.movement.toUpperCase()}`}
                </div>
              )}
            </div>
          ) : (
            <div />
          )}
        </div>
      )}
    </div>
  );
};
