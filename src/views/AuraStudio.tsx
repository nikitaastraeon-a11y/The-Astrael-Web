"use client";
import { useAuth } from "@/contexts/AuthContext";
import React, { useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import {
  Download,
  FileImage,
  Loader2,
  ScrollText,
} from "lucide-react";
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
  const { profile } = useAuth();
  const [mode, setMode] = useState<AuraStudioMode>("card");
  const [exporting, setExporting] = useState<"png" | "jpg" | "pdf" | null>(null);

  // Customer Information
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: profile?.full_name ?? "Nikita",
    dateStr: profile?.birth?.date ?? "1998-04-26",
    timeStr: profile?.birth?.time ?? "21:30",
    place: profile?.birth?.city ?? "Delhi, India",
    displayPlace: profile?.birth?.city ?? "Delhi, India",
    lat: profile?.birth?.lat ?? 28.6139,
    lon: profile?.birth?.lng ?? 77.209,
    timeZone: profile?.birth?.timezone ?? "Asia/Kolkata",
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
      nameText: customer.name.toUpperCase(),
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
    <div className="al-studio">
        <header className="al-studio-head">
          <p className="al-eyebrow">Studio · Vedic energetics</p>
          <h1>Vedic aura generator</h1>
          <p>
            Hand-drawn mixed-media aura studies and chromatic aura photography portraits:
            pastel, pencil, watercolour washes and background aura colour.
          </p>
          <p className="al-note mt-4">
            A symbolic visual interpretation of Vedic parameters. Spiritual art, not a measurement.
          </p>
        </header>

        {/* Mode Selector (Mode A: Aura Card vs Mode B: Aura Portrait) */}
        <div className="al-chips mb-8" role="group" aria-label="Studio mode">
          <button
            type="button"
            onClick={() => setMode("card")}
            aria-pressed={mode === "card"}
            className="al-tab flex items-center gap-2"
          >
            <ScrollText className="w-4 h-4" /> Aura card
          </button>
          <button
            type="button"
            onClick={() => setMode("portrait")}
            aria-pressed={mode === "portrait"}
            className="al-tab flex items-center gap-2"
          >
            <FileImage className="w-4 h-4" /> Aura portrait (photo)
          </button>
        </div>

        {/* Main Work Area: 2-Column Responsive Layout */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_440px] gap-6 items-start">
          {/* Left Column: Live Canvas Poster Preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:sticky lg:top-24 space-y-4 min-w-0"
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
              <p className="al-label">
                Live preview · Seed <span className="al-num">#{auraConfig.seed}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {auraConfig.primaryColor.toUpperCase()} · {auraConfig.secondaryColor.toUpperCase()} · {auraConfig.accentColor.toUpperCase()} ({auraConfig.movement})
              </p>
            </div>

            {/* Export Action Buttons */}
            <div className="pt-2 flex flex-wrap justify-center gap-3 max-w-[560px] mx-auto">
              <button
                onClick={() => handleExport("png")}
                disabled={exporting !== null}
                className="al-btn"
              >
                {exporting === "png" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download PNG (300 DPI)
              </button>

              <button
                onClick={() => handleExport("jpg")}
                disabled={exporting !== null}
                className="al-btn al-ghost"
              >
                {exporting === "jpg" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download print JPG
              </button>

              <p className="w-full text-center text-xs text-muted-foreground">
                2400 × 3200 px, rendered in your browser. Nothing is uploaded.
              </p>
            </div>
          </motion.div>

          {/* Right Column: Controls Panel */}
          <div className="al-panel min-w-0">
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
        <div className="mt-16 pt-10 border-t border-border">
          <AuraPresetsGallery
            onSelectPreset={handleSelectPreset}
            currentArchetype={auraConfig.archetype}
          />
        </div>
    </div>
  );
}
