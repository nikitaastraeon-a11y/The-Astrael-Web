// Aesthetics for the Astrocartography Poster Studio.
// Each theme is designed as full-bleed wall art: a paper/ink background, a
// quietly rendered landmass, an optional coordinate graticule, and the
// planetary lines drawn as the hero. No UI gradients, no glow-for-glow's-sake.
//
// `palette` maps a planet name to its line color. `mono`, when set, overrides
// every line with a single ink color so the poster reads as one-color line-art
// (blueprint / noir looks) — the angle dash pattern still distinguishes lines.

export interface AcgTheme {
  id: string;
  name: string;
  tagline: string;
  /** page background: single color, or a top->bottom wash */
  bg: string;
  bgGradient?: [string, string] | [string, string, string];
  /** landmass fill + hairline stroke */
  land: string;
  landStroke: string;
  /** coordinate grid color (equator/meridians) */
  graticule: string;
  /** soft glow behind each line, "" = off */
  glow: string;
  /** per-planet line colors */
  palette: Record<string, string>;
  /** if set, every line uses this one ink color instead of the palette */
  mono?: string;
  /** film-grain opacity over the whole poster, 0 = off */
  grain: number;
  /** faint vignette color pulled in at the edges, "" = off */
  vignette: string;
  /** mat / margin paper color (framing border around the map) */
  mat: string;
  /** primary text color (titles, planet labels) */
  ink: string;
  /** secondary text color (captions, coordinates) */
  inkMuted: string;
  /** hairline rules, ornaments, one accent color */
  accent: string;
}

// A harmonious jewel-tone set, reused as the default line palette.
const JEWEL: Record<string, string> = {
  Sun: "#d9a441",
  Moon: "#9db39a",
  Mars: "#c05a3a",
  Mercury: "#3f8f86",
  Jupiter: "#c98f2e",
  Venus: "#c98aa0",
  Saturn: "#7d3b46",
  Rahu: "#8f6aa8",
  Ketu: "#b07040",
  Uranus: "#5a8fb0",
  Neptune: "#4a76a8",
  Pluto: "#8a5a6a",
};

// Brighter, higher-key palette for dark backgrounds.
const NEON_ON_DARK: Record<string, string> = {
  Sun: "#f5c451",
  Moon: "#bcd0c0",
  Mars: "#e0714b",
  Mercury: "#4fc7b8",
  Jupiter: "#f0a83e",
  Venus: "#f0a8c0",
  Saturn: "#c76b7a",
  Rahu: "#b98fd6",
  Ketu: "#d99560",
  Uranus: "#6fb8de",
  Neptune: "#5f97e0",
  Pluto: "#c07f96",
};

export const ACG_THEMES: AcgTheme[] = [
  {
    id: "noir",
    name: "Cosmic Noir",
    tagline: "Bone-white lines on warm black. One ink, pure line-art.",
    bg: "#0a0a09",
    bgGradient: ["#131311", "#060605"],
    land: "#1a1a17",
    landStroke: "#2b2b26",
    graticule: "rgba(240,236,224,0.06)",
    glow: "",
    palette: JEWEL,
    mono: "#f0ece0",
    grain: 0.05,
    vignette: "#000000",
    mat: "#0d0d0b",
    ink: "#f0ece0",
    inkMuted: "#8a8578",
    accent: "#c9a86a",
  },
  {
    id: "jewel",
    name: "Jewel Atlas",
    tagline: "Deep emerald sea, old-gold coastline, jewel-tone lines.",
    bg: "#0a1f1b",
    bgGradient: ["#0f2a25", "#061512"],
    land: "#123029",
    landStroke: "#1c4a40",
    graticule: "rgba(201,168,106,0.10)",
    glow: "rgba(0,0,0,0)",
    palette: NEON_ON_DARK,
    grain: 0.04,
    vignette: "#03100d",
    mat: "#0a1f1b",
    ink: "#f2ead8",
    inkMuted: "#8fa398",
    accent: "#c9a86a",
  },
  {
    id: "gilded",
    name: "Gilded Vellum",
    tagline: "Gold leaf on near-black vellum. Quietly the most expensive.",
    bg: "#0b0906",
    bgGradient: ["#141009", "#080604"],
    land: "#171208",
    landStroke: "#2a2011",
    graticule: "rgba(216,180,112,0.10)",
    glow: "rgba(217,180,95,0.28)",
    palette: {
      Sun: "#f0d08a", Moon: "#d8c9a6", Mars: "#d9a05f", Mercury: "#c9b06a",
      Jupiter: "#e6c273", Venus: "#e0bd8a", Saturn: "#b58a54", Rahu: "#cbb37a",
      Ketu: "#d1a86a", Uranus: "#c9b98a", Neptune: "#bfae7d", Pluto: "#c2a06e",
    },
    grain: 0.045,
    vignette: "#000000",
    mat: "#0b0906",
    ink: "#f4e6c6",
    inkMuted: "#9d8a63",
    accent: "#d9b45f",
  },
  {
    id: "cyanotype",
    name: "Cyanotype",
    tagline: "A blueprint of the sky pressed onto Prussian-blue paper.",
    bg: "#0c2c46",
    bgGradient: ["#103a5c", "#081f33"],
    land: "#0e3350",
    landStroke: "#2f6a92",
    graticule: "rgba(210,232,245,0.14)",
    glow: "",
    palette: JEWEL,
    mono: "#e8f2fb",
    grain: 0.06,
    vignette: "#04141f",
    mat: "#0c2c46",
    ink: "#e8f2fb",
    inkMuted: "#8fb2c9",
    accent: "#cfe4f2",
  },
  {
    id: "indigo",
    name: "Indigo Ink",
    tagline: "Ink-wash astronomical chart, deep indigo with gold-leaf lines.",
    bg: "#0e1830",
    bgGradient: ["#152246", "#080f1f"],
    land: "#131f3c",
    landStroke: "#26365e",
    graticule: "rgba(238,241,248,0.09)",
    glow: "rgba(199,168,105,0.22)",
    palette: {
      ...NEON_ON_DARK,
      Moon: "#cfd6e8", Mercury: "#5fb8d6", Saturn: "#b58aa0",
    },
    grain: 0.045,
    vignette: "#040914",
    mat: "#0e1830",
    ink: "#eef1f8",
    inkMuted: "#7e8caa",
    accent: "#c7a869",
  },
  {
    id: "parchment",
    name: "Vintage Parchment",
    tagline: "An antique nautical chart. Aged paper, sepia ink, foxed edges.",
    bg: "#efe4cd",
    bgGradient: ["#f3ead6", "#e6d7ba"],
    land: "#e2d3b2",
    landStroke: "#a8926a",
    graticule: "rgba(80,60,35,0.14)",
    glow: "",
    palette: {
      Sun: "#a8712a", Moon: "#6f7a5c", Mars: "#9a3b25", Mercury: "#2f6b62",
      Jupiter: "#9a6d1f", Venus: "#9a5568", Saturn: "#5f2530", Rahu: "#5f4a70",
      Ketu: "#7a4a24", Uranus: "#3a6480", Neptune: "#2f5578", Pluto: "#6a3a4a",
    },
    grain: 0.07,
    vignette: "#5a3f1c",
    mat: "#e9dcc0",
    ink: "#2c2013",
    inkMuted: "#6b5a41",
    accent: "#8a6a2f",
  },
];

export type OrientationId = "landscape" | "portrait" | "square";

// The four angular line families. Solid = the two "arrival" angles (MC/ASC),
// dashed = their opposites (IC/DSC) — same convention as the report maps.
export const ANGLE_DASH: Record<string, string> = {
  MC: "",
  ASC: "",
  IC: "10,7",
  DSC: "10,7",
};
