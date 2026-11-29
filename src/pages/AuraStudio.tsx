import React, { useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import {
  Download,
  FileImage,
  Loader2,
  ScrollText,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { AuraCardPoster } from "@/components/aura/AuraCardPoster";
import { AuraControls } from "@/components/aura/AuraControls";
import {
  AuraPresetsGallery,
} from "@/components/aura/AuraPresetsGallery";
import { downloadHighResAuraArtwork } from "@/lib/aura/export";
import type {
  AuraConfig,
  AuraPortraitConfig,
  AuraPresetItem,
  AuraStudioMode,
  CustomerInfo,
} from "@/lib/aura/types";

export default function AuraStudio() {
  const [mode, setMode] = useState<AuraStudioMode>("card");
  const [exporting, setExporting] = useState<"png" | "jpg" | "pdf" | null>(null);

  // Customer Information
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: "Nikita",
    dateStr: "1998-04-26",
    timeStr: "21:30",
    place: "Delhi, India",
    displayPlace: "Delhi, India",
    lat: 28.6139,
    lon: 77.209,
    timeZone: "Asia/Kolkata",
  });

  // Aura Generation Parameters with Granular Text Configuration
  const [auraConfig, setAuraConfig] = useState<AuraConfig>({
    primaryColor: "indigo",
    secondaryColor: "blue",
    accentColor: "gold",
    primaryStrength: 85,
    secondaryStrength: 65,
    accentStrength: 80,
    intensity: 80,
    spread: 70,
    opacity: 85,
    textureStrength: 65,
    handDrawnIntensity: 80,
    movement: "fluid",
    chakras: ["third-eye", "throat", "crown"],
    archetype: "The Intuitive Observer",
    seed: 42891,
    stylePreset: "hand-drawn",
    cardDisplayMode: "full-card",
    cardTheme: "warm-cream",
    auraSpectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 75,
      moon: 90,
      mars: 60,
      mercury: 70,
      jupiter: 85,
      venus: 75,
      saturn: 80,
      rahu: 65,
      ketu: 55,
    },
    textConfig: {
      showHeader: true,
      headerText: "THE ASTRAEL · VEDIC ENERGETIC STUDY",
      showName: true,
      nameText: "NIKITA",
      showArchetype: true,
      archetypeText: "The Intuitive Observer",
      showAuraCode: true,
      auraCodeText: "",
      showColorGrid: true,
      showFooter: true,
      footerText: "",
    },
  });

  // Portrait Mode (Mode B) Configuration with Background Aura Chromotherapy
  const [portraitConfig, setPortraitConfig] = useState<AuraPortraitConfig>({
    imageSrc: null,
    imageElement: null,
    portraitStyle: "polaroid-studio",
    backgroundAuraIntensity: 90,
    backgroundAuraSpread: 80,
    crownHaloStrength: 90,
    leftFieldStrength: 85,
    rightFieldStrength: 85,
    centerVoidRadius: 70,
    centerVoidHeight: 85,
    facePreserveRadius: 55,
    subjectMaskRadius: 60,
    headAuraStrength: 85,
    shoulderAuraStrength: 75,
    torsoAuraStrength: 65,
    outerFieldStrength: 60,
    blendMode: "screen",
    showPolaroidFrame: true,
    photoWarmth: 60,
    filmGrainStrength: 50,
  });

  const handleRegenerateSeed = () => {
    setAuraConfig((prev) => ({
      ...prev,
      seed: Math.floor(Math.random() * 900000) + 100000,
    }));
  };

  const handleSelectPreset = (preset: AuraPresetItem) => {
    setAuraConfig((prev) => ({
      ...prev,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent,
      movement: preset.movement,
      chakras: preset.chakras,
      archetype: preset.archetype,
      stylePreset: preset.preset,
      auraSpectrumMode: preset.spectrumMode || prev.auraSpectrumMode,
      planetaryStrengths: preset.planetaryStrengths
        ? { ...prev.planetaryStrengths, ...preset.planetaryStrengths }
        : prev.planetaryStrengths,
      textConfig: {
        ...prev.textConfig,
        archetypeText: preset.archetype,
      },
    }));
  };

  const handleExport = async (format: "png" | "jpg") => {
    if (exporting) return;
    setExporting(format);
    try {
      await downloadHighResAuraArtwork({
        mode,
        auraConfig,
        portraitConfig,
        customer,
        format,
        customWidth: 2400,
        customHeight: 3200,
      });
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-amber-500/20 selection:text-foreground">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        {/* Studio Header */}
        <div className="text-center mb-10">
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-3 flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500/80" /> The Astrael Studio · Vedic Energetics
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight">
            Vedic Aura Generator
          </h1>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Hand-drawn mixed-media aura studies and authentic chromatic aura photography portraits.
            Genuine pastel, pencil, watercolor washes, and background aura color flooding.
          </p>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/70 mt-2">
            * Symbolic visual interpretation based on Vedic parameters · Non-measurement spiritual art
          </p>
        </div>

        {/* Mode Selector (Mode A: Aura Card vs Mode B: Aura Portrait) */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex rounded-lg border border-border p-1 bg-card shadow-sm">
            <button
              onClick={() => setMode("card")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium transition-all ${
                mode === "card"
                  ? "bg-foreground text-background shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ScrollText className="w-4 h-4" /> Mode A · Aura Card
            </button>
            <button
              onClick={() => setMode("portrait")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium transition-all ${
                mode === "portrait"
                  ? "bg-foreground text-background shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileImage className="w-4 h-4" /> Mode B · Aura Portrait (Photo)
            </button>
          </div>
        </div>

        {/* Main Work Area: 2-Column Responsive Layout */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_440px] gap-10 items-start">
          {/* Left Column: Live Canvas Poster Preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:sticky lg:top-24 space-y-4"
          >
            {/* Poster Element */}
            <ProtectedArt>
              <AuraCardPoster
                mode={mode}
                auraConfig={auraConfig}
                portraitConfig={portraitConfig}
                customer={customer}
              />
            </ProtectedArt>

            {/* Poster Info & Status */}
            <div className="text-center space-y-1">
              <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
                Live Procedural Preview · Seed #{auraConfig.seed}
              </p>
              <p className="text-xs text-muted-foreground/80">
                {auraConfig.primaryColor.toUpperCase()} · {auraConfig.secondaryColor.toUpperCase()} · {auraConfig.accentColor.toUpperCase()} ({auraConfig.movement})
              </p>
            </div>

            {/* Export Action Buttons */}
            <div className="pt-2 space-y-2.5 max-w-[560px] mx-auto">
              <button
                onClick={() => handleExport("png")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-3.5 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-md"
              >
                {exporting === "png" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download High-Res PNG (300 DPI · 2400 × 3200)
              </button>

              <button
                onClick={() => handleExport("jpg")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-border py-3 text-sm font-medium hover:border-foreground/50 transition-colors disabled:opacity-50 bg-card"
              >
                {exporting === "jpg" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download Print JPG (High Quality)
              </button>

              <p className="text-center text-[10px] text-muted-foreground/70 font-mono tracking-wider uppercase">
                Rendered directly in your browser. 100% private.
              </p>
            </div>
          </motion.div>

          {/* Right Column: Controls Panel */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <AuraControls
              mode={mode}
              auraConfig={auraConfig}
              setAuraConfig={setAuraConfig}
              portraitConfig={portraitConfig}
              setPortraitConfig={setPortraitConfig}
              customer={customer}
              setCustomer={setCustomer}
              onRegenerateSeed={handleRegenerateSeed}
            />
          </div>
        </div>

        {/* Bottom Section: 10 Test Presets Quality Gallery */}
        <div className="mt-16 pt-10 border-t border-border/80">
          <AuraPresetsGallery
            onSelectPreset={handleSelectPreset}
            currentArchetype={auraConfig.archetype}
          />
        </div>
      </main>
    </div>
  );
}
