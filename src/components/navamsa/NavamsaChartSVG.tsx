import React from "react";
import { RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import {
  NavamsaThemeKey,
  NAVAMSA_THEMES,
  NavamsaPlanetData,
  NavamsaChartPreset,
  ZODIAC_SIGNS,
  BHAVA_TITLES,
  getNavamsaAspects,
} from "./navamsaData";

export interface NavamsaChartSVGProps {
  layout?: ChartLayout;
  preset: NavamsaChartPreset;
  themeKey: NavamsaThemeKey;
  activeHouse: number | null;
  activePlanet: string | null;
  onSelectHouse?: (house: number | null) => void;
  onSelectPlanet?: (planet: string | null) => void;
  showGlyphs?: boolean;
  showDegrees?: boolean;
  showBhavaNames?: boolean;
  showKendraTrikonaShading?: boolean;
  showAspectRays?: boolean;
  showMandala?: boolean;
  showVargottamaGlow?: boolean;
  organicStrokes?: boolean; // Organic hand-drawn lines (not computerized/AI)
  grainIntensity?: "none" | "subtle" | "heavy";
  showGhostLines?: boolean; // Subtle secondary hand-drafting lines
  size?: number | string;
  className?: string;
  id?: string;
}

// ── North Indian Fixed House Polygons (600×600 canvas) ───────────────────────
interface HouseGeometry {
  poly: string;
  cx: number;
  cy: number;
  signAnchor: { x: number; y: number };
  tagAnchor: { x: number; y: number };
  isKendra: boolean;
  isTrikona: boolean;
  isDusthana: boolean;
}

const HOUSE_GEOMETRY: Record<number, HouseGeometry> = {
  1: {
    poly: "300,0 450,150 300,300 150,150",
    cx: 300,
    cy: 165,
    signAnchor: { x: 300, y: 55 },
    tagAnchor: { x: 300, y: 35 },
    isKendra: true,
    isTrikona: true,
    isDusthana: false,
  },
  2: {
    poly: "0,0 300,0 150,150",
    cx: 165,
    cy: 85,
    signAnchor: { x: 145, y: 30 },
    tagAnchor: { x: 80, y: 22 },
    isKendra: false,
    isTrikona: false,
    isDusthana: false,
  },
  3: {
    poly: "0,0 150,150 0,300",
    cx: 85,
    cy: 165,
    signAnchor: { x: 30, y: 145 },
    tagAnchor: { x: 26, y: 80 },
    isKendra: false,
    isTrikona: false,
    isDusthana: false,
  },
  4: {
    poly: "0,300 150,150 300,300 150,450",
    cx: 165,
    cy: 300,
    signAnchor: { x: 60, y: 305 },
    tagAnchor: { x: 150, y: 200 },
    isKendra: true,
    isTrikona: false,
    isDusthana: false,
  },
  5: {
    poly: "0,300 150,450 0,600",
    cx: 85,
    cy: 435,
    signAnchor: { x: 30, y: 460 },
    tagAnchor: { x: 26, y: 520 },
    isKendra: false,
    isTrikona: true,
    isDusthana: false,
  },
  6: {
    poly: "0,600 150,450 300,600",
    cx: 165,
    cy: 515,
    signAnchor: { x: 145, y: 575 },
    tagAnchor: { x: 80, y: 580 },
    isKendra: false,
    isTrikona: false,
    isDusthana: true,
  },
  7: {
    poly: "300,600 150,450 300,300 450,450",
    cx: 300,
    cy: 435,
    signAnchor: { x: 300, y: 550 },
    tagAnchor: { x: 300, y: 572 },
    isKendra: true,
    isTrikona: false,
    isDusthana: false,
  },
  8: {
    poly: "300,600 450,450 600,600",
    cx: 435,
    cy: 515,
    signAnchor: { x: 455, y: 575 },
    tagAnchor: { x: 520, y: 580 },
    isKendra: false,
    isTrikona: false,
    isDusthana: true,
  },
  9: {
    poly: "600,600 450,450 600,300",
    cx: 515,
    cy: 435,
    signAnchor: { x: 570, y: 460 },
    tagAnchor: { x: 574, y: 520 },
    isKendra: false,
    isTrikona: true,
    isDusthana: false,
  },
  10: {
    poly: "600,300 450,450 300,300 450,150",
    cx: 435,
    cy: 300,
    signAnchor: { x: 540, y: 305 },
    tagAnchor: { x: 450, y: 200 },
    isKendra: true,
    isTrikona: false,
    isDusthana: false,
  },
  11: {
    poly: "600,300 450,150 600,0",
    cx: 515,
    cy: 165,
    signAnchor: { x: 570, y: 145 },
    tagAnchor: { x: 574, y: 80 },
    isKendra: false,
    isTrikona: false,
    isDusthana: false,
  },
  12: {
    poly: "600,0 450,150 300,0",
    cx: 435,
    cy: 85,
    signAnchor: { x: 455, y: 30 },
    tagAnchor: { x: 520, y: 22 },
    isKendra: false,
    isTrikona: false,
    isDusthana: true,
  },
};

// ── Organic Artisanal Hand-Drawn Stroke Generator ────────────────────────────
// Replaces sterile Euclidean straight lines with subtle natural bezier curvature,
// draftsman overshoots, and delicate ghost guidelines.
interface HandStroke {
  main: string;
  ghost?: string;
}

function makeHandStroke(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curvature = 1.9,
  overshoot = 3.2,
  includeGhost = true
): HandStroke {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  if (L === 0) return { main: `M ${x1} ${y1}` };

  const tx = dx / L;
  const ty = dy / L;
  const nx = -ty;
  const ny = tx;

  // Deterministic organic jitter based on coordinates
  const h1 = Math.sin(x1 * 12.9898 + y1 * 78.233 + x2 * 37.719 + y2 * 45.13) * 43758.5453;
  const h2 = Math.cos(x1 * 39.346 + y1 * 11.135 + x2 * 63.72 + y2 * 19.82) * 23421.631;
  const seed1 = h1 - Math.floor(h1);
  const seed2 = h2 - Math.floor(h2);

  const sag1 = (seed1 - 0.48) * curvature * 2.2;
  const sag2 = (seed2 - 0.52) * curvature * 2.2;

  // Natural craftsman overshoot at intersection vertices
  const sx = x1 - tx * overshoot;
  const sy = y1 - ty * overshoot;
  const ex = x2 + tx * overshoot;
  const ey = y2 + ty * overshoot;

  const c1x = x1 + dx * 0.32 + nx * sag1;
  const c1y = y1 + dy * 0.32 + ny * sag1;
  const c2x = x1 + dx * 0.68 + nx * sag2;
  const c2y = y1 + dy * 0.68 + ny * sag2;

  const main = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;

  let ghost: string | undefined;
  if (includeGhost) {
    const ghostOffset = 1.1;
    const g_sag1 = sag1 * -0.6 + (seed2 - 0.5) * 1.4;
    const g_c1x = x1 + dx * 0.28 + nx * (sag1 + ghostOffset + g_sag1);
    const g_c1y = y1 + dy * 0.28 + ny * (sag1 + ghostOffset + g_sag1);
    const g_c2x = x1 + dx * 0.72 + nx * (sag2 + ghostOffset - g_sag1);
    const g_c2y = y1 + dy * 0.72 + ny * (sag2 + ghostOffset - g_sag1);
    ghost = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${g_c1x.toFixed(1)} ${g_c1y.toFixed(1)}, ${g_c2x.toFixed(1)} ${g_c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  return { main, ghost };
}

// ── Inlined Vector Glyphs for crisp Standalone SVG / Canvas Export ───────────
const INLINE_GLYPHS: Record<string, React.ReactNode> = {
  Sun: (
    <g>
      <circle cx="10" cy="10" r="5.5" fill="none" strokeWidth="1.5" stroke="currentColor" />
      <circle cx="10" cy="10" r="1.3" fill="currentColor" />
    </g>
  ),
  Moon: (
    <path
      d="M12.5 3.5 a7 7 0 1 0 0 13 a5.5 5.5 0 0 1 0 -13 z"
      fill="currentColor"
    />
  ),
  Mars: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="11.5" r="4.2" />
      <line x1="11.5" y1="8.5" x2="16.5" y2="3.5" />
      <polyline points="12.5 3.5 16.5 3.5 16.5 7.5" />
    </g>
  ),
  Mercury: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M7 3 a3 3 0 0 0 6 0" />
      <circle cx="10" cy="9" r="3.5" />
      <line x1="10" y1="12.5" x2="10" y2="17.5" />
      <line x1="7.5" y1="15" x2="12.5" y2="15" />
    </g>
  ),
  Jupiter: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M6 7 C6 4 10.5 4 10.5 7.5 L10.5 16.5" />
      <line x1="7.5" y1="16.5" x2="14" y2="16.5" />
    </g>
  ),
  Venus: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="10" cy="7" r="4.2" />
      <line x1="10" y1="11.2" x2="10" y2="17" />
      <line x1="7" y1="14" x2="13" y2="14" />
    </g>
  ),
  Saturn: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="8" y1="3.5" x2="8" y2="11.5" />
      <line x1="5.5" y1="6" x2="10.5" y2="6" />
      <path d="M8 11.5 C8 16 14.5 15.5 13 10.5" />
    </g>
  ),
  Rahu: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M5 14 A5.5 5.5 0 1 1 15 14" />
      <circle cx="5" cy="15" r="1.3" fill="currentColor" />
      <circle cx="15" cy="15" r="1.3" fill="currentColor" />
    </g>
  ),
  Ketu: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M5 6 A5.5 5.5 0 1 0 15 6" />
      <circle cx="5" cy="5" r="1.3" fill="currentColor" />
      <circle cx="15" cy="5" r="1.3" fill="currentColor" />
    </g>
  ),
};

export const NavamsaChartSVG: React.FC<NavamsaChartSVGProps> = ({
  layout = "diamond",
  preset,
  themeKey,
  activeHouse,
  activePlanet,
  onSelectHouse,
  onSelectPlanet,
  showGlyphs = true,
  showDegrees = true,
  showBhavaNames = true,
  showKendraTrikonaShading = true,
  showAspectRays = true,
  showMandala = true,
  showVargottamaGlow = true,
  organicStrokes = true,
  grainIntensity = "heavy",
  showGhostLines = true,
  size = "100%",
  className = "",
  id = "navamsa-svg-chart",
}) => {
  const theme = NAVAMSA_THEMES[themeKey] || NAVAMSA_THEMES.the_astrael;
  const p = theme.palette;
  const isAstraelTheme = themeKey === "the_astrael";

  if (layout !== "diamond") {
    const planets = preset.planets.map(planet => ({
      name: planet.name,
      sign_id: planet.navamsaSignId,
      is_retrograde: planet.isRetrograde,
    }));
    return <RashiDiagram layout={layout} planets={planets} ascendantSignId={preset.d9AscendantSignId}
      title={id === "d1-dual-chart" ? "Rāśi · D1" : "Navamsa · D9"}
      id={id} size={size} ink={p.textColor} paper={p.bg} activeHouse={activeHouse}
      spotlight={activePlanet} onSelectHouse={onSelectHouse} />;
  }

  // Group planets by their Navamsa house (1..12)
  const planetsByHouse: Record<number, NavamsaPlanetData[]> = {};
  preset.planets.forEach((planet) => {
    (planetsByHouse[planet.navamsaHouse] ||= []).push(planet);
  });

  // Calculate sign in each house based on D9 ascendant
  const signOf = (houseNum: number) => {
    return (((preset.d9AscendantSignId - 1 + houseNum - 1) % 12) + 1);
  };

  // Aspected houses for selected planet (if any)
  const selectedPlanetData = activePlanet
    ? preset.planets.find((pl) => pl.name === activePlanet)
    : null;
  const aspectedHousesList = selectedPlanetData
    ? getNavamsaAspects(selectedPlanetData.name, selectedPlanetData.navamsaHouse)
    : [];

  // Generate hand-crafted organic strokes
  const handOuterTop = makeHandStroke(0, 0, 600, 0, 1.8, 4, showGhostLines);
  const handOuterRight = makeHandStroke(600, 0, 600, 600, 1.9, 4, showGhostLines);
  const handOuterBottom = makeHandStroke(600, 600, 0, 600, 1.8, 4, showGhostLines);
  const handOuterLeft = makeHandStroke(0, 600, 0, 0, 2.0, 4, showGhostLines);

  const handDiagTL_BR = makeHandStroke(0, 0, 600, 600, 2.2, 3.5, showGhostLines);
  const handDiagTR_BL = makeHandStroke(600, 0, 0, 600, 2.1, 3.5, showGhostLines);

  const handDiamondTopRight = makeHandStroke(300, 0, 600, 300, 1.7, 3, showGhostLines);
  const handDiamondBottomRight = makeHandStroke(600, 300, 300, 600, 1.8, 3, showGhostLines);
  const handDiamondBottomLeft = makeHandStroke(300, 600, 0, 300, 1.7, 3, showGhostLines);
  const handDiamondTopLeft = makeHandStroke(0, 300, 300, 0, 1.9, 3, showGhostLines);

  const organicLines = [
    handOuterTop,
    handOuterRight,
    handOuterBottom,
    handOuterLeft,
    handDiagTL_BR,
    handDiagTR_BL,
    handDiamondTopRight,
    handDiamondBottomRight,
    handDiamondBottomLeft,
    handDiamondTopLeft,
  ];

  const grainOpacity =
    grainIntensity === "heavy" ? 0.38 : grainIntensity === "subtle" ? 0.20 : 0;

  return (
    <svg
      id={id}
      viewBox="-6 -6 612 612"
      width={size}
      height={size}
      className={`select-none transition-colors duration-300 ${className}`}
      style={{
        maxWidth: "100%",
        height: "auto",
        filter: "drop-shadow(0 20px 48px rgba(0,0,0,0.42))",
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* ── The Astrael Glowing Sunset Orb Gradient ── */}
        <radialGradient id={`astraelOrb-${id}`} cx="50%" cy="30%" r="58%">
          <stop offset="0%" stopColor="#E27838" stopOpacity="0.96" />
          <stop offset="25%" stopColor="#C4642C" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#6C623C" stopOpacity="0.65" />
          <stop offset="75%" stopColor="#3C4B33" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#253120" stopOpacity="0" />
        </radialGradient>

        {/* ── Top-Right Ambient Sage Moonshine Glow ── */}
        <radialGradient id={`astraelSageGlow-${id}`} cx="88%" cy="10%" r="42%">
          <stop offset="0%" stopColor="#A8C09E" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#687E60" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#253120" stopOpacity="0" />
        </radialGradient>

        {/* Standard Radial Background for other themes */}
        <radialGradient id={`bgGrad-${themeKey}`} cx="50%" cy="50%" r="70%">
          <stop
            offset="0%"
            stopColor={
              themeKey === "kashi_archival"
                ? "#FAF8F2"
                : themeKey === "modern_alabaster"
                ? "#FFFFFF"
                : themeKey === "astraeon_celestial"
                ? "#1B172A"
                : themeKey === "sanctum_bronze"
                ? "#22242C"
                : "#171827"
            }
          />
          <stop offset="100%" stopColor={p.bg} />
        </radialGradient>

        {/* Kendra Glow Gradient */}
        <radialGradient id={`kendraGrad-${themeKey}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={p.kendraFill} stopOpacity="1" />
          <stop offset="100%" stopColor={p.kendraFill} stopOpacity="0.2" />
        </radialGradient>

        {/* Shimmer Linework Gradient */}
        <linearGradient id={`goldShimmer-${themeKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.skeletonStroke} stopOpacity="0.95" />
          <stop offset="50%" stopColor={p.accentGold} stopOpacity="1" />
          <stop offset="100%" stopColor={p.skeletonSecondary} stopOpacity="0.85" />
        </linearGradient>

        {/* ── Hand-Inked Paper Tooth Bleed Filter ── */}
        <filter id={`handInkedTooth-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="3" result="toothNoise" />
          <feDisplacementMap in="SourceGraphic" in2="toothNoise" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="roughened" />
        </filter>

        {/* ── Analog Heavy Film Grain Filter ── */}
        {grainIntensity !== "none" && (
          <filter id={`analogFilmGrain-${id}`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch" result="noise" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 0.32 0"
              result="contrastNoise"
            />
            <feBlend mode="overlay" in="SourceGraphic" in2="contrastNoise" />
          </filter>
        )}

        {/* Active House Selection Glow */}
        <filter id={`houseGlow-${themeKey}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ── Outer Canvas Background with Rich Gradients ── */}
      <rect
        x={0}
        y={0}
        width={600}
        height={600}
        rx={12}
        fill={isAstraelTheme ? "#2A3626" : `url(#bgGrad-${themeKey})`}
      />

      {/* Astrael Terracotta Glowing Soul Orb & Sage Moonlight Leaks */}
      {isAstraelTheme && (
        <g>
          <rect x={0} y={0} width={600} height={600} rx={12} fill={`url(#astraelOrb-${id})`} />
          <rect x={0} y={0} width={600} height={600} rx={12} fill={`url(#astraelSageGlow-${id})`} />
        </g>
      )}

      {/* ── Tangible Analog Film Grain Noise Overlay ── */}
      {grainIntensity !== "none" && (
        <rect
          x={0}
          y={0}
          width={600}
          height={600}
          rx={12}
          filter={`url(#analogFilmGrain-${id})`}
          opacity={grainOpacity}
          style={{ mixBlendMode: "overlay" }}
        />
      )}

      {/* ── Sacred Central Lotus Yantra at (300, 300) ── */}
      {showMandala && (
        <g opacity={p.mandalaOpacity} stroke={p.skeletonStroke} fill="none">
          <circle cx={300} cy={300} r={18} strokeWidth={0.8} />
          <circle cx={300} cy={300} r={42} strokeWidth={0.6} strokeDasharray="2 3" />
          <circle cx={300} cy={300} r={72} strokeWidth={0.5} />
          
          {/* 12 Radiant Rays connecting center to 12 signs */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 300 + Math.cos(rad) * 44;
            const y1 = 300 + Math.sin(rad) * 44;
            const x2 = 300 + Math.cos(rad) * 72;
            const y2 = 300 + Math.sin(rad) * 72;
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={0.75} />;
          })}

          <circle cx={300} cy={300} r={2.5} fill={p.accentGold} />
        </g>
      )}

      {/* ── Theme Decorative Borders ── */}
      {themeKey === "imperial_obsidian" && (
        <g stroke={p.skeletonStroke} fill="none">
          <rect x={12} y={12} width={576} height={576} strokeWidth={0.6} strokeDasharray="4 4" opacity={0.6} />
          <rect x={18} y={18} width={564} height={564} strokeWidth={0.5} opacity={0.3} />
          <path d="M 22 40 L 22 22 L 40 22" strokeWidth={1.5} />
          <path d="M 578 40 L 578 22 L 560 22" strokeWidth={1.5} />
          <path d="M 22 560 L 22 578 L 40 578" strokeWidth={1.5} />
          <path d="M 578 560 L 578 578 L 560 578" strokeWidth={1.5} />
          <polygon points="22,22 25,25 22,28 19,25" fill={p.accentGold} />
          <polygon points="578,22 581,25 578,28 575,25" fill={p.accentGold} />
          <polygon points="22,578 25,581 22,584 19,581" fill={p.accentGold} />
          <polygon points="578,578 581,581 578,584 575,581" fill={p.accentGold} />
        </g>
      )}

      {/* ── Kendra & Trikona Subtle Sacred Shading ── */}
      {showKendraTrikonaShading && (
        <g>
          {Object.entries(HOUSE_GEOMETRY).map(([hStr, geo]) => {
            const h = Number(hStr);
            const fill = geo.isKendra
              ? p.kendraFill
              : geo.isTrikona
              ? p.trikonaFill
              : geo.isDusthana
              ? p.dusthanaFill
              : "none";

            if (fill === "none") return null;

            return (
              <polygon
                key={`fill-${h}`}
                points={geo.poly}
                fill={fill}
                style={{ transition: "fill 0.3s ease" }}
              />
            );
          })}
        </g>
      )}

      {/* ── Drishti Aspect Rays (When a planet is highlighted) ── */}
      {showAspectRays && selectedPlanetData && (
        <g stroke={p.aspectRayColor} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.8}>
          {aspectedHousesList.map((targetHouse) => {
            const sourceGeo = HOUSE_GEOMETRY[selectedPlanetData.navamsaHouse];
            const targetGeo = HOUSE_GEOMETRY[targetHouse];
            const stroke = makeHandStroke(
              sourceGeo.cx,
              sourceGeo.cy,
              targetGeo.cx,
              targetGeo.cy,
              1.2,
              0,
              false
            );
            return (
              <g key={`aspect-${targetHouse}`}>
                <path d={stroke.main} fill="none" />
                <circle cx={targetGeo.cx} cy={targetGeo.cy} r={5.5} fill={p.aspectRayColor} opacity={0.7} />
              </g>
            );
          })}
        </g>
      )}

      {/* ── North Indian Skeleton (Organic Hand-Drawn or Clean Vector) ── */}
      {organicStrokes ? (
        <g filter={`url(#handInkedTooth-${id})`}>
          {/* Faint Artisanal Ghost Construction Lines */}
          {showGhostLines && (
            <g stroke={p.skeletonSecondary} strokeWidth={0.75} opacity={0.28} fill="none">
              {organicLines.map((stroke, i) =>
                stroke.ghost ? <path key={`ghost-${i}`} d={stroke.ghost} /> : null
              )}
            </g>
          )}

          {/* Primary Hand-Drawn Ink Strokes */}
          <g
            stroke={p.skeletonStroke}
            strokeWidth={p.skeletonWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            {organicLines.map((stroke, i) => (
              <path key={`main-hand-${i}`} d={stroke.main} />
            ))}
          </g>
        </g>
      ) : (
        /* Computerized Straight-Line Fallback */
        <g
          stroke={`url(#goldShimmer-${themeKey})`}
          strokeWidth={p.skeletonWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <rect x={0} y={0} width={600} height={600} strokeWidth={p.outerFrameWidth} />
          <line x1={0} y1={0} x2={600} y2={600} />
          <line x1={600} y1={0} x2={0} y2={600} />
          <polygon points="300,0 600,300 300,600 0,300" />
        </g>
      )}

      {/* ── Interactive House Layers, Numerals, Tags & Planetary Badges ── */}
      {Object.entries(HOUSE_GEOMETRY).map(([hStr, geo]) => {
        const h = Number(hStr);
        const signId = signOf(h);
        const planetsInHouse = planetsByHouse[h] || [];
        const isLagna = h === 1;
        const isActive = activeHouse === h;
        const isAspected = aspectedHousesList.includes(h);

        return (
          <g
            key={`house-${h}`}
            onClick={() => onSelectHouse?.(isActive ? null : h)}
            className="cursor-pointer group"
          >
            {/* Interactive Hover / Active Shading Overlay */}
            <polygon
              points={geo.poly}
              fill={p.accentGold}
              opacity={isActive ? 0.18 : isAspected ? 0.12 : 0}
              className="transition-opacity duration-200 group-hover:opacity-10"
            />

            {/* Selection Outline when Active */}
            {isActive && (
              <polygon
                points={geo.poly}
                fill="none"
                stroke={p.accentGold}
                strokeWidth={2}
                filter={`url(#houseGlow-${themeKey})`}
              />
            )}

            {/* ── Sign (Rashi) Number ── */}
            <text
              x={geo.signAnchor.x}
              y={geo.signAnchor.y}
              textAnchor="middle"
              fill={p.signTextColor}
              style={{
                fontFamily: p.signFont,
                fontSize: 16.5,
                fontWeight: 600,
                letterSpacing: "0.02em",
                transition: "fill 0.25s ease",
              }}
            >
              {signId}
            </text>

            {/* ── Sanskrit Bhava Title / Lagna Marker ── */}
            {showBhavaNames && (
              <text
                x={geo.tagAnchor.x}
                y={geo.tagAnchor.y}
                textAnchor="middle"
                fill={isLagna ? p.accentGold : p.houseTagColor}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 7.5,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  fontWeight: isLagna ? 700 : 500,
                }}
              >
                {isLagna ? "ASC · लग्न" : `H${h}`}
              </text>
            )}

            {/* ── Planets in this House ── */}
            {planetsInHouse.length > 0 && (
              <g>
                {planetsInHouse.map((planet, idx) => {
                  const total = planetsInHouse.length;
                  let offsetX = 0;
                  let offsetY = 0;

                  if (total === 1) {
                    offsetX = 0;
                    offsetY = 0;
                  } else if (total === 2) {
                    offsetX = idx === 0 ? -36 : 36;
                    offsetY = 0;
                  } else if (total === 3) {
                    if (idx === 0) {
                      offsetX = -36;
                      offsetY = -14;
                    } else if (idx === 1) {
                      offsetX = 36;
                      offsetY = -14;
                    } else {
                      offsetX = 0;
                      offsetY = 24;
                    }
                  } else {
                    const cols = 2;
                    const r = Math.floor(idx / cols);
                    const c = idx % cols;
                    offsetX = c === 0 ? -38 : 38;
                    offsetY = r === 0 ? -18 : 18;
                  }

                  const px = geo.cx + offsetX;
                  const py = geo.cy + offsetY;
                  const isPlanetSelected = activePlanet === planet.name;

                  return (
                    <g
                      key={planet.name}
                      transform={`translate(${px}, ${py})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPlanet?.(isPlanetSelected ? null : planet.name);
                        onSelectHouse?.(h);
                      }}
                      className="cursor-pointer"
                    >
                      {/* Vargottama Auspicious Aura Ring */}
                      {showVargottamaGlow && planet.isVargottama && (
                        <circle
                          cx={0}
                          cy={0}
                          r={20}
                          fill="none"
                          stroke={p.vargottamaColor}
                          strokeWidth={1.2}
                          strokeDasharray="2.5 2.5"
                          opacity={0.88}
                        />
                      )}

                      {/* Planet Pill / Glass Background */}
                      <rect
                        x={-28}
                        y={-14}
                        width={56}
                        height={28}
                        rx={6}
                        fill={isPlanetSelected ? p.accentGold : p.planetDefaultBg}
                        stroke={
                          isPlanetSelected
                            ? p.accentGold
                            : planet.isVargottama
                            ? p.vargottamaColor
                            : p.planetBorder
                        }
                        strokeWidth={isPlanetSelected ? 1.6 : 0.9}
                      />

                      {/* Monoline Astrological Glyph or Abbreviation */}
                      {showGlyphs && INLINE_GLYPHS[planet.name] ? (
                        <g
                          transform="translate(-23, -10)"
                          className={isPlanetSelected ? "text-stone-900" : ""}
                          style={{
                            color: isPlanetSelected
                              ? "#111"
                              : planet.dignity === "exalted"
                              ? p.accentGold
                              : p.planetDefaultFill,
                          }}
                        >
                          {INLINE_GLYPHS[planet.name]}
                        </g>
                      ) : (
                        <text
                          x={-14}
                          y={3}
                          textAnchor="middle"
                          fill={isPlanetSelected ? "#111" : p.planetDefaultFill}
                          style={{
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          {planet.abbr}
                        </text>
                      )}

                      {/* Planet Abbr & Degree */}
                      <text
                        x={showGlyphs ? 7 : 10}
                        y={showDegrees ? -2 : 3}
                        textAnchor="middle"
                        fill={isPlanetSelected ? "#111" : p.planetDefaultFill}
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 9.5,
                          fontWeight: 700,
                        }}
                      >
                        {planet.abbr}
                      </text>

                      {/* Degrees / Retrograde Tag */}
                      {showDegrees && (
                        <text
                          x={showGlyphs ? 7 : 10}
                          y={8}
                          textAnchor="middle"
                          fill={isPlanetSelected ? "#222" : p.mutedTextColor}
                          style={{
                            fontFamily: "'Space Mono', monospace",
                            fontSize: 7.5,
                            fontWeight: 500,
                          }}
                        >
                          {Math.round(planet.rashiDegree)}°
                          {planet.isRetrograde && " ℞"}
                        </text>
                      )}

                      {/* Exalted / Vargottama Star Badge */}
                      {planet.dignity === "exalted" && (
                        <text x={20} y={-8} fontSize={9} fill={p.accentGold}>
                          ▲
                        </text>
                      )}
                      {planet.isVargottama && planet.dignity !== "exalted" && (
                        <text x={20} y={-8} fontSize={8} fill={p.vargottamaColor}>
                          ◈
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default NavamsaChartSVG;
