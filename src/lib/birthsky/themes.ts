// Poster aesthetics for the Birth Sky / Synastry studios.
// Every palette is built as ink-on-paper or foil-on-cloth, never a UI
// gradient: single-hue washes with a radial vignette, plus one warm
// brass/gold ornament color used for the engraved detailing (corner
// marks, rule flourishes, bright-star sparkles). No violet-teal, no glow.

export interface PosterTheme {
  id: string;
  name: string;
  tagline: string;
  /** page background: solid color, or a subtle multi-stop wash (top -> bottom) */
  bg: string;
  bgGradient?: [string, string] | [string, string, string];
  /** sky disc fill (falls back to bg) */
  sky?: string;
  skyGradient?: [string, string];
  star: string;
  starGlow: boolean;
  constellation: string;
  constellationWidth: number;
  graticule: string;
  horizonRing: string;
  text: string;
  textMuted: string;
  accent: string;
  /** film grain opacity, 0 = off */
  grain: number;
  /** double hairline frame around the page */
  doubleBorder: boolean;
  /** dashed graticule instead of solid */
  dashedGrid: boolean;
  /** color the radial edge-vignette darkens (or deepens) toward */
  vignette: string;
  /** brass/gold color used for corner flourishes and rule ornaments */
  ornament: string;
}

export const THEMES: PosterTheme[] = [
  {
    id: "midnight",
    name: "Folio Noir",
    tagline: "A leather-bound star atlas. Warm black ink, bone stars, brass detailing.",
    bg: "#0b0a08",
    sky: "#0e0d0a",
    skyGradient: ["#161311", "#080706"],
    star: "#f2ecd9",
    starGlow: true,
    constellation: "rgba(242,236,217,0.34)",
    constellationWidth: 0.75,
    graticule: "rgba(242,236,217,0.09)",
    horizonRing: "rgba(242,236,217,0.5)",
    text: "#f2ecd9",
    textMuted: "#8c8272",
    accent: "#caa356",
    grain: 0.055,
    doubleBorder: true,
    dashedGrid: false,
    vignette: "#000000",
    ornament: "#caa356",
  },
  {
    id: "archive",
    name: "Copperplate",
    tagline: "An antique celestial engraving. Aged paper, sepia ink, foxed edges.",
    bg: "#f1e7d2",
    sky: "#f1e7d2",
    star: "#251b12",
    starGlow: false,
    constellation: "rgba(37,27,18,0.55)",
    constellationWidth: 0.65,
    graticule: "rgba(37,27,18,0.16)",
    horizonRing: "rgba(37,27,18,0.85)",
    text: "#251b12",
    textMuted: "#6b5a41",
    accent: "#8a6a2f",
    grain: 0.06,
    doubleBorder: true,
    dashedGrid: true,
    vignette: "#3a2a17",
    ornament: "#251b12",
  },
  {
    id: "gilded",
    name: "Gilded Vellum",
    tagline: "Gold leaf on near-black vellum. Quietly the most expensive one.",
    bg: "#0c0a06",
    sky: "#0f0d09",
    skyGradient: ["#151109", "#0a0805"],
    star: "#eccb8c",
    starGlow: true,
    constellation: "rgba(216,180,112,0.44)",
    constellationWidth: 0.75,
    graticule: "rgba(216,180,112,0.12)",
    horizonRing: "rgba(216,180,112,0.68)",
    text: "#f4e6c6",
    textMuted: "#9d8a63",
    accent: "#d9b45f",
    grain: 0.045,
    doubleBorder: true,
    dashedGrid: false,
    vignette: "#000000",
    ornament: "#d9b45f",
  },
  {
    id: "atlas",
    name: "Jewel Atlas",
    tagline: "Deep emerald and old gold, the report-cover look.",
    bg: "#0c211d",
    sky: "#102a26",
    skyGradient: ["#143430", "#0a1a17"],
    star: "#f2ead8",
    starGlow: true,
    constellation: "rgba(201,168,106,0.5)",
    constellationWidth: 0.8,
    graticule: "rgba(242,234,216,0.09)",
    horizonRing: "rgba(201,168,106,0.68)",
    text: "#f2ead8",
    textMuted: "#8fa398",
    accent: "#c9a86a",
    grain: 0.042,
    doubleBorder: true,
    dashedGrid: false,
    vignette: "#050f0d",
    ornament: "#c9a86a",
  },
  {
    id: "oxblood",
    name: "Oxblood & Brass",
    tagline: "A wine-dark grimoire cover. Deep oxblood, warm brass linework.",
    bg: "#281014",
    sky: "#2c1218",
    skyGradient: ["#3a1620", "#1a0a0d"],
    star: "#f2e3d2",
    starGlow: true,
    constellation: "rgba(201,148,108,0.42)",
    constellationWidth: 0.8,
    graticule: "rgba(201,148,108,0.1)",
    horizonRing: "rgba(201,148,108,0.6)",
    text: "#f2e3d2",
    textMuted: "#a87972",
    accent: "#c98a52",
    grain: 0.05,
    doubleBorder: true,
    dashedGrid: false,
    vignette: "#0f0507",
    ornament: "#c98a52",
  },
  {
    id: "indigo",
    name: "Indigo Folio",
    tagline: "Ink-wash astronomical chart. Deep indigo, gold-leaf accents.",
    bg: "#101b30",
    sky: "#131f38",
    skyGradient: ["#192a49", "#0a1424"],
    star: "#eef1f8",
    starGlow: true,
    constellation: "rgba(238,241,248,0.36)",
    constellationWidth: 0.75,
    graticule: "rgba(238,241,248,0.1)",
    horizonRing: "rgba(238,241,248,0.55)",
    text: "#eef1f8",
    textMuted: "#7e8caa",
    accent: "#c7a869",
    grain: 0.045,
    doubleBorder: true,
    dashedGrid: true,
    vignette: "#040914",
    ornament: "#c7a869",
  },
  {
    id: "black-silver",
    name: "Black & Silver",
    tagline: "Obsidian black with crisp metallic silver stars, lines, and clean silver gallery border.",
    bg: "#09090b",
    sky: "#0c0c0e",
    skyGradient: ["#141418", "#070709"],
    star: "#ffffff",
    starGlow: true,
    constellation: "rgba(241, 245, 249, 0.48)",
    constellationWidth: 0.85,
    graticule: "rgba(241, 245, 249, 0.12)",
    horizonRing: "#f1f5f9",
    text: "#f8fafc",
    textMuted: "rgba(241, 245, 249, 0.82)",
    accent: "#f1f5f9",
    grain: 0,
    doubleBorder: true,
    dashedGrid: false,
    vignette: "#000000",
    ornament: "#f1f5f9",
  },
  {
    id: "black-gold",
    name: "Black & Gold",
    tagline: "Midnight black with luminous warm gold stars, constellation lines, and gold gallery border.",
    bg: "#0b0a08",
    sky: "#0d0c0a",
    skyGradient: ["#161410", "#080705"],
    star: "#f5e6c8",
    starGlow: true,
    constellation: "rgba(218, 178, 92, 0.48)",
    constellationWidth: 0.85,
    graticule: "rgba(218, 178, 92, 0.12)",
    horizonRing: "#d4af37",
    text: "#f5e6c8",
    textMuted: "rgba(245, 230, 200, 0.82)",
    accent: "#d4af37",
    grain: 0,
    doubleBorder: false,
    dashedGrid: false,
    vignette: "#000000",
    ornament: "#d4af37",
  },
  {
    id: "blue",
    name: "Midnight Blue",
    tagline: "Rich midnight navy blue, crisp pure white stars and clean gallery border.",
    bg: "#0e192a",
    sky: "#0e192a",
    star: "#ffffff",
    starGlow: true,
    constellation: "rgba(255,255,255,0.48)",
    constellationWidth: 0.85,
    graticule: "rgba(255,255,255,0.11)",
    horizonRing: "#ffffff",
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.85)",
    accent: "#ffffff",
    grain: 0,
    doubleBorder: false,
    dashedGrid: false,
    vignette: "#0e192a",
    ornament: "#ffffff",
  },
  {
    id: "navy",
    name: "Midnight Navy",
    tagline: "Modern celestial framed edition. Rich midnight navy blue, crisp pure white stars and clean gallery border.",
    bg: "#0e192a",
    sky: "#0e192a",
    star: "#ffffff",
    starGlow: true,
    constellation: "rgba(255,255,255,0.48)",
    constellationWidth: 0.85,
    graticule: "rgba(255,255,255,0.11)",
    horizonRing: "#ffffff",
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.85)",
    accent: "#ffffff",
    grain: 0,
    doubleBorder: false,
    dashedGrid: false,
    vignette: "#0e192a",
    ornament: "#ffffff",
  },
];

export type FrameId = "circle" | "arch" | "full";

export const FRAMES: { id: FrameId; name: string; hint: string }[] = [
  { id: "circle", name: "Circle", hint: "Classic telescope view" },
  { id: "arch", name: "Arch", hint: "Cathedral window" },
  { id: "full", name: "Full bleed", hint: "Sky fills the poster" },
];

export type TitleFontId = "calligraphy" | "serif" | "mono" | "modern";

export const TITLE_FONTS: { id: TitleFontId; name: string; css: string; size: number; italic?: boolean }[] = [
  { id: "serif", name: "Serif", css: "'Cormorant Garamond', serif", size: 50, italic: false },
  { id: "calligraphy", name: "Calligraphy", css: "'Great Vibes', cursive", size: 64 },
  { id: "mono", name: "Typewriter", css: "'Space Mono', monospace", size: 30 },
  { id: "modern", name: "Modern", css: "'Space Grotesk', sans-serif", size: 38 },
];
