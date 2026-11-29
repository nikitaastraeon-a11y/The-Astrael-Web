// Aesthetics for the Zodiac Portrait poster (the split day-and-night natal
// wheel). Same rules as every The Astrael poster palette: ink-on-paper washes,
// a single brass accent, engraved sparkles, radial vignette — no UI gradients.
//
// Each theme paints two vertical halves ("night" left, "day" right). The
// single-tone looks simply use the same half twice.

export interface PosterHalf {
  /** paper/cloth base of this half */
  bg: string;
  /** tiny speckle dots scattered over the half (star dust on dark, foxing on paper) */
  speckle: string;
  /** text ink readable on this half */
  ink: string;
  /** softer ink for captions on this half */
  inkMuted: string;
  /** fill of the chart's inner disc on this half */
  disc: string;
  /** subtle radial highlight in the disc center on this half */
  discGlow: string;
}

export interface ZodiacTheme {
  id: string;
  name: string;
  tagline: string;
  night: PosterHalf;
  day: PosterHalf;
  /** true when the two halves differ (draws the seam) */
  split: boolean;
  /** the one brass/gold accent — figure, glyph, sparkles */
  accent: string;
  /** zodiac ring band fill and its lettering */
  band: string;
  bandInk: string;
  bandLine: string;
  /** planet glyphs + aspect web inside the disc */
  wheelInk: string;
  /** film grain opacity */
  grain: number;
  vignette: string;
}

export const ZODIAC_THEMES: ZodiacTheme[] = [
  {
    id: "dayandnight",
    name: "Day & Night",
    tagline: "Midnight navy meets sun-bleached parchment, split down the sky.",
    night: {
      bg: "#141d33",
      speckle: "#e9e2cf",
      ink: "#e9e2cf",
      inkMuted: "#8b93ab",
      disc: "#22345a",
      discGlow: "#31497c",
    },
    day: {
      bg: "#efe2c9",
      speckle: "#241a10",
      ink: "#1d2740",
      inkMuted: "#7a6a50",
      disc: "#6b4737",
      discGlow: "#825844",
    },
    split: true,
    accent: "#c9a25e",
    band: "#28364f",
    bandInk: "#e9e2cf",
    bandLine: "#c9bda3",
    wheelInk: "#ece5d4",
    grain: 0.05,
    vignette: "#0a0f1d",
  },
  {
    id: "midnight",
    name: "All Night",
    tagline: "The full dark: navy field, bone stars, brass figure.",
    night: {
      bg: "#101828",
      speckle: "#e9e2cf",
      ink: "#e9e2cf",
      inkMuted: "#828aa2",
      disc: "#1d2c4c",
      discGlow: "#2c4270",
    },
    day: {
      bg: "#101828",
      speckle: "#e9e2cf",
      ink: "#e9e2cf",
      inkMuted: "#828aa2",
      disc: "#1d2c4c",
      discGlow: "#2c4270",
    },
    split: false,
    accent: "#c9a25e",
    band: "#232f47",
    bandInk: "#e9e2cf",
    bandLine: "#c9bda3",
    wheelInk: "#ece5d4",
    grain: 0.05,
    vignette: "#05080f",
  },
  {
    id: "parchment",
    name: "Copperplate",
    tagline: "An engraver's plate: aged paper, sepia ink, foxed edges.",
    night: {
      bg: "#f0e6d1",
      speckle: "#2a1e12",
      ink: "#28201a",
      inkMuted: "#6d5c44",
      disc: "#e2d2b2",
      discGlow: "#ecdfc4",
    },
    day: {
      bg: "#f0e6d1",
      speckle: "#2a1e12",
      ink: "#28201a",
      inkMuted: "#6d5c44",
      disc: "#e2d2b2",
      discGlow: "#ecdfc4",
    },
    split: false,
    accent: "#8a6a2f",
    band: "#33291c",
    bandInk: "#f0e6d1",
    bandLine: "#8f7a56",
    wheelInk: "#33281b",
    grain: 0.06,
    vignette: "#3a2a17",
  },
  {
    id: "velvet",
    name: "Velvet & Bone",
    tagline: "Oxblood cloth against bone paper, brass through both.",
    night: {
      bg: "#301218",
      speckle: "#f0e2d2",
      ink: "#f0e2d2",
      inkMuted: "#a87e77",
      disc: "#4a1e26",
      discGlow: "#632a34",
    },
    day: {
      bg: "#ece1d0",
      speckle: "#2a1216",
      ink: "#33161c",
      inkMuted: "#8a6f60",
      disc: "#3c3a4e",
      discGlow: "#4d4a64",
    },
    split: true,
    accent: "#c98a52",
    band: "#241014",
    bandInk: "#f0e2d2",
    bandLine: "#c9946c",
    wheelInk: "#efe4d3",
    grain: 0.05,
    vignette: "#12060a",
  },
  {
    id: "emerald",
    name: "Jewel Atlas",
    tagline: "Deep emerald and old gold, the report-cover look, split with ivory.",
    night: {
      bg: "#0e2622",
      speckle: "#f2ead8",
      ink: "#f2ead8",
      inkMuted: "#7e988d",
      disc: "#153c34",
      discGlow: "#1e5246",
    },
    day: {
      bg: "#ede4cf",
      speckle: "#122019",
      ink: "#123028",
      inkMuted: "#77705b",
      disc: "#1c3a50",
      discGlow: "#264c68",
    },
    split: true,
    accent: "#c9a86a",
    band: "#0b1d19",
    bandInk: "#f2ead8",
    bandLine: "#c9a86a",
    wheelInk: "#f0e9d7",
    grain: 0.042,
    vignette: "#050f0d",
  },
];

export type NameFontId = "script" | "serif" | "mono";

export const NAME_FONTS: { id: NameFontId; name: string; css: string; size: number; italic?: boolean }[] = [
  { id: "script", name: "Script", css: "'Great Vibes', cursive", size: 118 },
  { id: "serif", name: "Serif", css: "'Cormorant Garamond', serif", size: 86, italic: true },
  { id: "mono", name: "Typewriter", css: "'Space Mono', monospace", size: 46 },
];
