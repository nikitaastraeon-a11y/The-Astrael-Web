import React from "react";
import { AURA_PALETTE } from "@/lib/aura/palette";
import type { AuraPresetItem } from "@/lib/aura/types";

export const TEST_AURA_PRESETS: AuraPresetItem[] = [
  {
    id: "preset-1",
    title: "Test 1 · The Intuitive Observer",
    archetype: "The Intuitive Observer",
    primary: "indigo",
    secondary: "blue",
    accent: "gold",
    movement: "fluid",
    chakras: ["third-eye", "throat", "crown"],
    preset: "hand-drawn",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 70,
      moon: 92,
      mars: 55,
      mercury: 75,
      jupiter: 88,
      venus: 70,
      saturn: 85,
      rahu: 65,
      ketu: 50,
    },
    description: "Deep perception, lunar intuition, and multi-layered Vedic graha harmonics.",
  },
  {
    id: "preset-2",
    title: "Test 2 · The Magnetic Creator",
    archetype: "The Magnetic Creator",
    primary: "green",
    secondary: "pink",
    accent: "gold",
    movement: "calm",
    chakras: ["heart", "sacral"],
    preset: "soft-aura",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 65,
      moon: 80,
      mars: 45,
      mercury: 85,
      jupiter: 75,
      venus: 95,
      saturn: 50,
      rahu: 55,
      ketu: 45,
    },
    description: "Venusian rose pink & Mercury emerald green dominant with golden solar accents.",
  },
  {
    id: "preset-3",
    title: "Test 3 · The Radiant Leader",
    archetype: "The Radiant Leader",
    primary: "gold",
    secondary: "red",
    accent: "orange",
    movement: "intense",
    chakras: ["solar-plexus", "root"],
    preset: "hand-drawn",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 98,
      moon: 60,
      mars: 90,
      mercury: 65,
      jupiter: 80,
      venus: 55,
      saturn: 50,
      rahu: 60,
      ketu: 50,
    },
    description: "Surya solar gold & Mangala ruby fire dominant with expansive warmth.",
  },
  {
    id: "preset-4",
    title: "Test 4 · The Mystic Visionary",
    archetype: "The Mystic Visionary",
    primary: "violet",
    secondary: "indigo",
    accent: "silver",
    movement: "expansive",
    chakras: ["crown", "third-eye"],
    preset: "hand-drawn",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 60,
      moon: 85,
      mars: 50,
      mercury: 65,
      jupiter: 75,
      venus: 60,
      saturn: 90,
      rahu: 95,
      ketu: 75,
    },
    description: "Rahu electric violet & Saturn deep indigo dominant for astral vision.",
  },
  {
    id: "preset-5",
    title: "Test 5 · The Peaceful Communicator",
    archetype: "The Peaceful Communicator",
    primary: "blue",
    secondary: "green",
    accent: "silver",
    movement: "fluid",
    chakras: ["throat", "heart"],
    preset: "soft-aura",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 60,
      moon: 85,
      mars: 40,
      mercury: 92,
      jupiter: 88,
      venus: 75,
      saturn: 65,
      rahu: 50,
      ketu: 45,
    },
    description: "Budha green & Jupiter blue harmony for truthful expressive clarity.",
  },
  {
    id: "preset-6",
    title: "Test 6 · The Solar Sovereign",
    archetype: "The Solar Sovereign",
    primary: "gold",
    secondary: "orange",
    accent: "red",
    movement: "radiating",
    chakras: ["solar-plexus", "crown"],
    preset: "editorial",
    spectrumMode: "tri-color",
    description: "Pure radiance, noble grace, and spiritual sovereignty in focused 3-color harmony.",
  },
  {
    id: "preset-7",
    title: "Test 7 · The Cosmic Dreamer",
    archetype: "The Cosmic Dreamer",
    primary: "violet",
    secondary: "pink",
    accent: "indigo",
    movement: "spiraling",
    chakras: ["crown", "third-eye", "sacral"],
    preset: "hand-drawn",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 55,
      moon: 90,
      mars: 50,
      mercury: 70,
      jupiter: 75,
      venus: 90,
      saturn: 75,
      rahu: 88,
      ketu: 65,
    },
    description: "Vivid imagination, astral flow, and lyrical multi-planetary transcendence.",
  },
  {
    id: "preset-8",
    title: "Test 8 · The Grounded Mystic",
    archetype: "The Grounded Mystic",
    primary: "green",
    secondary: "gold",
    accent: "indigo",
    movement: "contained",
    chakras: ["root", "heart", "third-eye"],
    preset: "editorial",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 75,
      moon: 70,
      mars: 65,
      mercury: 88,
      jupiter: 80,
      venus: 65,
      saturn: 92,
      rahu: 55,
      ketu: 85,
    },
    description: "Anchored wisdom, Saturnian boundaries, and Mercury emerald balance.",
  },
  {
    id: "preset-9",
    title: "Test 9 · The Alchemical Healer",
    archetype: "The Alchemical Healer",
    primary: "indigo",
    secondary: "violet",
    accent: "pink",
    movement: "layered",
    chakras: ["heart", "third-eye"],
    preset: "hand-drawn",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 65,
      moon: 80,
      mars: 55,
      mercury: 75,
      jupiter: 85,
      venus: 90,
      saturn: 85,
      rahu: 80,
      ketu: 70,
    },
    description: "Soul restoration, Venus/Saturn/Jupiter spectrum harmonization.",
  },
  {
    id: "preset-10",
    title: "Test 10 · The Silent Oracle",
    archetype: "The Silent Oracle",
    primary: "silver",
    secondary: "smoky-grey",
    accent: "gold",
    movement: "calm",
    chakras: ["crown", "third-eye"],
    preset: "editorial",
    spectrumMode: "full-planetary",
    planetaryStrengths: {
      sun: 70,
      moon: 98,
      mars: 40,
      mercury: 65,
      jupiter: 75,
      venus: 60,
      saturn: 85,
      rahu: 60,
      ketu: 90,
    },
    description: "Crystalline lunar silver & Ketu charcoal stillness with solar gold dust.",
  },
];

interface AuraPresetsGalleryProps {
  onSelectPreset: (preset: AuraPresetItem) => void;
  currentArchetype?: string;
}

export const AuraPresetsGallery: React.FC<AuraPresetsGalleryProps> = ({
  onSelectPreset,
  currentArchetype,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[1.35rem] font-bold tracking-tight text-foreground">
          Start from an archetype
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {TEST_AURA_PRESETS.map((p) => {
          const isSelected = currentArchetype === p.archetype;
          const pCol = AURA_PALETTE[p.primary];
          const sCol = AURA_PALETTE[p.secondary];
          const aCol = AURA_PALETTE[p.accent];

          return (
            <button
              key={p.id}
              onClick={() => onSelectPreset(p)}
              type="button"
              aria-pressed={isSelected}
              className={`p-3 border text-left transition-colors relative overflow-hidden group bg-card ${
                isSelected
                  ? "border-foreground ring-1 ring-foreground"
                  : "border-border hover:border-foreground"
              }`}
            >
              {/* Top color swatch bar */}
              <div className="flex h-2.5 overflow-hidden mb-2.5">
                <div className="w-1/2 h-full" style={{ backgroundColor: pCol.hex }} />
                <div className="w-1/3 h-full" style={{ backgroundColor: sCol.hex }} />
                <div className="w-1/6 h-full" style={{ backgroundColor: aCol.hex }} />
              </div>

              <div className="font-semibold text-sm text-foreground">
                {p.archetype}
              </div>

              <div className="al-label text-[.68rem] mt-1">
                {p.spectrumMode === "full-planetary" ? "9-Graha Full" : "Tri-Color"} · {p.movement}
              </div>

              <div className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-snug">
                {p.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
