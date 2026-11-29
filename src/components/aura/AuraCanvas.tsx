import React, { useEffect, useRef, useState } from "react";
import { generateAuraArtwork } from "@/lib/aura/engine";
import { generateAuraPortrait } from "@/lib/aura/portrait";
import type { AuraConfig, AuraPortraitConfig, AuraStudioMode } from "@/lib/aura/types";
import { Loader2, Maximize2, RefreshCw, ZoomIn, ZoomOut } from "lucide-react";

interface AuraCanvasProps {
  mode: AuraStudioMode;
  auraConfig: AuraConfig;
  portraitConfig: AuraPortraitConfig;
  className?: string;
  onRegenerateSeed?: () => void;
}

export const AuraCanvas: React.FC<AuraCanvasProps> = ({
  mode,
  auraConfig,
  portraitConfig,
  className = "",
  onRegenerateSeed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsRendering(true);

    try {
      if (mode === "card") {
        // Mode A: 3:4 or 4:5 portrait card canvas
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
        // Mode B: Portrait
        if (portraitConfig.imageElement) {
          const img = portraitConfig.imageElement;
          const imgAspect = img.width / img.height;
          const height = 1600;
          const width = Math.round(height * imgAspect);
          canvas.width = width;
          canvas.height = height;

          generateAuraPortrait({
            canvas,
            image: img,
            auraConfig,
            portraitConfig,
            customWidth: width,
            customHeight: height,
          });
        } else {
          // Fallback if no photo uploaded yet
          const width = 1200;
          const height = 1600;
          canvas.width = width;
          canvas.height = height;

          generateAuraArtwork({
            canvas,
            config: auraConfig,
            customDimensions: { width, height },
          });
        }
      }
    } finally {
      setIsRendering(false);
    }
  };

  useEffect(() => {
    renderCanvas();
  }, [mode, auraConfig, portraitConfig]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-black/5 shadow-2xl transition-all duration-300 dark:bg-black/40 ${className}`}
    >
      {/* Quick Action Floating Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-2.5 py-1.5 backdrop-blur-md shadow-lg">
        {onRegenerateSeed && (
          <button
            onClick={onRegenerateSeed}
            className="flex items-center gap-1 text-[11px] font-mono tracking-wider text-muted-foreground hover:text-foreground px-2 py-1 transition-colors"
            title="Generate new organic variation (New Seed)"
          >
            <RefreshCw size={12} className={isRendering ? "animate-spin" : ""} />
            <span>SEED #{auraConfig.seed}</span>
          </button>
        )}
        <div className="h-3 w-px bg-border/80 mx-1" />
        <button
          onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.15))}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          title="Zoom out"
        >
          <ZoomOut size={13} />
        </button>
        <span className="text-[10px] font-mono text-muted-foreground/80 px-1">
          {Math.round(zoomLevel * 100)}%
        </span>
        <button
          onClick={() => setZoomLevel((z) => Math.min(1.5, z + 0.15))}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          title="Zoom in"
        >
          <ZoomIn size={13} />
        </button>
      </div>

      {/* Render Loader Overlay */}
      {isRendering && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/30 backdrop-blur-xs">
          <Loader2 className="h-6 w-6 animate-spin text-foreground/60" />
        </div>
      )}

      {/* Canvas view with smooth zoom */}
      <div
        className="w-full h-full flex items-center justify-center p-4 transition-transform duration-200"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <canvas
          ref={canvasRef}
          className="max-h-[70vh] w-auto max-w-full rounded-md object-contain shadow-2xl transition-all"
        />
      </div>
    </div>
  );
};
