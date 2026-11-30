export type AuraColorId =
  | "indigo"
  | "blue"
  | "gold"
  | "yellow"
  | "green"
  | "pink"
  | "red"
  | "orange"
  | "violet"
  | "silver"
  | "smoky-grey";

export type AuraMovementId =
  | "calm"
  | "fluid"
  | "radiating"
  | "expansive"
  | "contained"
  | "intense"
  | "layered"
  | "spiraling";

export type ChakraId =
  | "root"
  | "sacral"
  | "solar-plexus"
  | "heart"
  | "throat"
  | "third-eye"
  | "crown";

export type AuraStylePreset = "hand-drawn" | "soft-aura" | "editorial";

export type AuraStudioMode = "card" | "portrait";

export type CardDisplayMode = "artwork-only" | "full-card";

export type AuraSpectrumMode = "tri-color" | "full-planetary";

export type VedicPlanetId =
  | "sun"
  | "moon"
  | "mars"
  | "mercury"
  | "jupiter"
  | "venus"
  | "saturn"
  | "rahu"
  | "ketu";

export interface PlanetaryStrengths {
  sun: number;     // 0 - 100 (Gold / Amber)
  moon: number;    // 0 - 100 (Silver / White)
  mars: number;    // 0 - 100 (Red / Coral)
  mercury: number; // 0 - 100 (Green / Emerald)
  jupiter: number; // 0 - 100 (Yellow / Saffron)
  venus: number;   // 0 - 100 (Pink / Rose)
  saturn: number;  // 0 - 100 (Indigo / Deep Blue)
  rahu: number;    // 0 - 100 (Violet / Ultraviolet)
  ketu: number;    // 0 - 100 (Smoky Grey / Charcoal)
}

export type PortraitAuraStyle =
  | "polaroid-studio"
  | "chroma-field"
  | "radiant-halo"
  | "subtle-veil";

export interface AuraColorDef {
  id: AuraColorId;
  name: string;
  hex: string;
  rgb: [number, number, number];
  hsl: [number, number, number];
  washStops: string[];
  pencilTone: string;
  vedicPlanet: string;
  archetypeKeyword: string;
  description: string;
}

export interface CustomerInfo {
  name: string;
  dateStr: string;
  timeStr: string;
  place: string;
  displayPlace: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export interface AuraCardTextConfig {
  showHeader: boolean;
  headerText: string;
  showName: boolean;
  nameText: string;
  showArchetype: boolean;
  archetypeText: string;
  showAuraCode: boolean;
  auraCodeText: string;
  showColorGrid: boolean;
  showFooter: boolean;
  footerText: string;
}

export interface AuraConfig {
  primaryColor: AuraColorId;
  secondaryColor: AuraColorId;
  accentColor: AuraColorId;
  primaryStrength: number;   // 0 - 100
  secondaryStrength: number; // 0 - 100
  accentStrength: number;    // 0 - 100
  intensity: number;         // 0 - 100
  spread: number;            // 0 - 100
  opacity: number;           // 0 - 100
  textureStrength: number;   // 0 - 100
  handDrawnIntensity: number;// 0 - 100
  movement: AuraMovementId;
  chakras: ChakraId[];
  archetype: string;
  seed: number;
  stylePreset: AuraStylePreset;
  cardDisplayMode: CardDisplayMode;
  cardTheme: "warm-cream" | "parchment" | "velvet-dark" | "pure-minimal";
  textConfig: AuraCardTextConfig;
  auraSpectrumMode: AuraSpectrumMode; // "tri-color" | "full-planetary"
  planetaryStrengths: PlanetaryStrengths;
}

export interface AuraPortraitConfig {
  imageSrc: string | null;
  imageElement?: HTMLImageElement | null;
  portraitStyle: PortraitAuraStyle;
  backgroundAuraIntensity: number; // 0 - 100 (Aura color flooding background around subject)
  backgroundAuraSpread: number;    // 0 - 100
  crownHaloStrength: number;       // 0 - 100
  leftFieldStrength: number;       // 0 - 100
  rightFieldStrength: number;      // 0 - 100
  centerVoidRadius: number;        // 0 - 100 (Keeps center empty so aura stays in surroundings only)
  centerVoidHeight: number;        // 0 - 100 (Height of center protected zone)
  facePreserveRadius: number;      // 0 - 100 (Explicit face clarity circle)
  subjectMaskRadius: number;       // 0 - 100
  headAuraStrength: number;        // 0 - 100
  shoulderAuraStrength: number;    // 0 - 100
  torsoAuraStrength: number;       // 0 - 100
  outerFieldStrength: number;      // 0 - 100
  blendMode: "screen" | "lighten" | "multiply" | "overlay" | "normal" | "color-dodge";
  showPolaroidFrame: boolean;
  photoWarmth: number;             // 0 - 100
  filmGrainStrength: number;       // 0 - 100
}

export interface AuraPresetItem {
  id: string;
  title: string;
  archetype: string;
  primary: AuraColorId;
  secondary: AuraColorId;
  accent: AuraColorId;
  movement: AuraMovementId;
  chakras: ChakraId[];
  description: string;
  preset: AuraStylePreset;
  spectrumMode?: AuraSpectrumMode;
  planetaryStrengths?: Partial<PlanetaryStrengths>;
}
