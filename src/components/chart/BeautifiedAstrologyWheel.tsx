import React, { useState, useMemo, useRef } from "react";
import {
  BeautifulChartData,
  ChartPoint,
  ChartAspect,
  ZODIAC_SIGNS_DATA,
  formatDegreeMinutes,
} from "./chartData";
import {
  PLANET_SVG_GLYPHS,
  ZODIAC_SVG_GLYPHS,
  ASPECT_SVG_ICONS,
} from "./AstroVectorGlyphs";
import {
  Sparkles,
  Filter,
  Eye,
  EyeOff,
  Compass,
  Download,
  Layers,
  ZoomIn,
  RefreshCw,
  Sun,
  Moon,
  Check,
} from "lucide-react";

export type ChartThemeKey = "editorial_midnight" | "archival_astrolabe" | "swiss_minimalist" | "celestial_gemstone";

export interface BeautifiedAstrologyWheelProps {
  chart: BeautifulChartData;
  size?: number;
  theme?: ChartThemeKey;
  onThemeChange?: (theme: ChartThemeKey) => void;
  selectedPointId?: string | null;
  onSelectPoint?: (point: ChartPoint | null) => void;
  className?: string;
  showHouses?: boolean;
  showTicks?: boolean;
  showAspectBadges?: boolean;
  aspectFilter?: "all" | "harmonious" | "dynamic" | "conjunctions" | "cradle";
  onAspectFilterChange?: (filter: "all" | "harmonious" | "dynamic" | "conjunctions" | "cradle") => void;
}

// Elemental color palette per theme
const THEME_STYLES: Record<
  ChartThemeKey,
  {
    name: string;
    isDark: boolean;
    bgDial: string;
    outerRingStroke: string;
    bezelFill: string;
    textPrimary: string;
    textMuted: string;
    accentGold: string;
    hairline: string;
    houseLine: string;
    angleColor: string;
    signColors: Record<string, { fill: string; stroke: string; text: string }>;
  }
> = {
  editorial_midnight: {
    name: "Editorial Midnight",
    isDark: true,
    bgDial: "#090A0F",
    outerRingStroke: "#C5A059",
    bezelFill: "url(#goldBezelGradient)",
    textPrimary: "#F5F3ED",
    textMuted: "#8E8B82",
    accentGold: "#D4AF37",
    hairline: "#2A2926",
    houseLine: "#3A3833",
    angleColor: "#E5C875",
    signColors: {
      fire:  { fill: "#3E1714", stroke: "#993B2B", text: "#FCA5A5" },
      earth: { fill: "#152E22", stroke: "#2D6A4F", text: "#86EFAC" },
      air:   { fill: "#162B3D", stroke: "#2C5D88", text: "#93C5FD" },
      water: { fill: "#2B1938", stroke: "#6B3A8B", text: "#D8B4FE" },
    },
  },
  archival_astrolabe: {
    name: "Archival Astrolabe",
    isDark: false,
    bgDial: "#FAF7F2",
    outerRingStroke: "#B48834",
    bezelFill: "url(#bronzeBezelGradient)",
    textPrimary: "#1F1B16",
    textMuted: "#797268",
    accentGold: "#9C721D",
    hairline: "#E2DDD3",
    houseLine: "#CFC8BB",
    angleColor: "#B45309",
    signColors: {
      fire:  { fill: "#FCEBE8", stroke: "#E09085", text: "#991B1B" },
      earth: { fill: "#EFF5EC", stroke: "#9EC294", text: "#166534" },
      air:   { fill: "#EDF4FB", stroke: "#90B9DE", text: "#1E40AF" },
      water: { fill: "#F5EDF9", stroke: "#BA98D1", text: "#5B21B6" },
    },
  },
  swiss_minimalist: {
    name: "Swiss Modernist",
    isDark: false,
    bgDial: "#FFFFFF",
    outerRingStroke: "#1A1A1A",
    bezelFill: "none",
    textPrimary: "#111111",
    textMuted: "#737373",
    accentGold: "#765E9B", // Signature The Astrael Violet Accent
    hairline: "#E5E5E5",
    houseLine: "#CCCCCC",
    angleColor: "#111111",
    signColors: {
      fire:  { fill: "#FAFAFA", stroke: "#D4D4D4", text: "#111111" },
      earth: { fill: "#F5F5F5", stroke: "#D4D4D4", text: "#111111" },
      air:   { fill: "#FAFAFA", stroke: "#D4D4D4", text: "#111111" },
      water: { fill: "#F5F5F5", stroke: "#D4D4D4", text: "#111111" },
    },
  },
  celestial_gemstone: {
    name: "Celestial Gemstone",
    isDark: true,
    bgDial: "#05070C",
    outerRingStroke: "#E0B0FF",
    bezelFill: "url(#gemBezelGradient)",
    textPrimary: "#FFFFFF",
    textMuted: "#9CA3AF",
    accentGold: "#38BDF8",
    hairline: "#1F2937",
    houseLine: "#374151",
    angleColor: "#38BDF8",
    signColors: {
      fire:  { fill: "#4C0519", stroke: "#BE123C", text: "#FDA4AF" },
      earth: { fill: "#022C22", stroke: "#059669", text: "#6EE7B7" },
      air:   { fill: "#082F49", stroke: "#0284C7", text: "#7DD3FC" },
      water: { fill: "#3B0764", stroke: "#9333EA", text: "#E9D5FF" },
    },
  },
};

export default function BeautifiedAstrologyWheel({
  chart,
  size = 720,
  theme: themeProp = "editorial_midnight",
  onThemeChange,
  selectedPointId: selectedPointIdProp,
  onSelectPoint,
  className = "",
  showHouses = true,
  showTicks = true,
  showAspectBadges = true,
  aspectFilter: aspectFilterProp,
  onAspectFilterChange,
}: BeautifiedAstrologyWheelProps) {
  const [internalTheme, setInternalTheme] = useState<ChartThemeKey>(themeProp);
  const activeThemeKey = themeProp || internalTheme;
  const currentTheme = THEME_STYLES[activeThemeKey] || THEME_STYLES.editorial_midnight;

  const [internalSelectedPoint, setInternalSelectedPoint] = useState<string | null>(null);
  const selectedPointId = selectedPointIdProp !== undefined ? selectedPointIdProp : internalSelectedPoint;

  const [internalAspectFilter, setInternalAspectFilter] = useState<"all" | "harmonious" | "dynamic" | "conjunctions" | "cradle">("all");
  const activeAspectFilter = aspectFilterProp !== undefined ? aspectFilterProp : internalAspectFilter;

  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);
  const [hoveredAspectId, setHoveredAspectId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const cx = size / 2;
  const cy = size / 2;

  // Concentric Radial Radii
  const outerBezelR = size * 0.485;
  const signRingOuterR = size * 0.468;
  const signRingInnerR = size * 0.385;
  const tickRingInnerR = size * 0.362;
  const houseRingInnerR = size * 0.285;
  const aspectInnerR = size * 0.245;
  const centerHubR = size * 0.082;

  const asc = chart.ascendant; // 21° Gemini 15' (81.25°)

  // Trigonometric mapping: Ascendant locked at 180° (horizon at 9 o'clock)
  const toXY = (eclipticDeg: number, r: number) => {
    const angleEcliptic = (180 - (eclipticDeg - asc)) % 360;
    const rad = (angleEcliptic * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  // 12 Zodiac sign arcs
  const signArcs = useMemo(() => {
    return ZODIAC_SIGNS_DATA.map((sign, idx) => {
      const startDeg = sign.startDeg;
      const endDeg = startDeg + 30;

      const p1 = toXY(startDeg, signRingOuterR);
      const p2 = toXY(endDeg, signRingOuterR);
      const p3 = toXY(endDeg, signRingInnerR);
      const p4 = toXY(startDeg, signRingInnerR);

      const midDeg = startDeg + 15;
      const glyphPt = toXY(midDeg, (signRingOuterR + signRingInnerR) / 2);
      const textDegPt = toXY(midDeg, signRingInnerR + 13);

      const pathData = [
        `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
        `A ${signRingOuterR.toFixed(1)} ${signRingOuterR.toFixed(1)} 0 0 0 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
        `L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
        `A ${signRingInnerR.toFixed(1)} ${signRingInnerR.toFixed(1)} 0 0 1 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}`,
        "Z",
      ].join(" ");

      const color = currentTheme.signColors[sign.element] || currentTheme.signColors.fire;

      return {
        sign,
        idx,
        pathData,
        glyphPt,
        textDegPt,
        color,
      };
    });
  }, [asc, signRingOuterR, signRingInnerR, currentTheme]);

  // House Cusp Lines
  const houseLines = useMemo(() => {
    return chart.houses.map((h) => {
      const pOuter = toXY(h.longitude, signRingInnerR);
      const pInner = toXY(h.longitude, houseRingInnerR);
      const pLabel = toXY(h.longitude + 2.2, signRingInnerR - 16);

      const isAscOrMc = h.angleName === "ASC" || h.angleName === "MC";

      return {
        ...h,
        pOuter,
        pInner,
        pLabel,
        isAscOrMc,
      };
    });
  }, [chart.houses, asc, signRingInnerR, houseRingInnerR]);

  // Degree Ticks
  const ticks = useMemo(() => {
    const list = [];
    for (let deg = 0; deg < 360; deg += 1) {
      const isMajor = deg % 30 === 0;
      const isTen = deg % 10 === 0;
      const isFive = deg % 5 === 0;

      if (!isFive && !isMajor && !isTen && deg % 2 !== 0) continue; // declutter fine ticks

      const rInner = isMajor
        ? signRingInnerR - 12
        : isTen
        ? signRingInnerR - 8
        : isFive
        ? signRingInnerR - 5
        : signRingInnerR - 3;

      const p1 = toXY(deg, signRingInnerR);
      const p2 = toXY(deg, rInner);
      list.push({ p1, p2, isMajor, isTen, isFive, deg });
    }
    return list;
  }, [asc, signRingInnerR]);

  // Intelligent Stellium Fanning Algorithm
  // Groups points that are close together (< 7°) and staggers them across concentric tracks
  const placedPoints = useMemo(() => {
    const sorted = [...chart.points].sort((a, b) => a.longitude - b.longitude);
    const standardR = (signRingInnerR + houseRingInnerR) / 2 + 3;

    // Detect clusters and assign radial offsets
    const results: Array<ChartPoint & { pt: { x: number; y: number }; tickPt: { x: number; y: number }; r: number; hasOffset: boolean }> = [];

    for (let i = 0; i < sorted.length; i++) {
      const curr = sorted[i];
      let offset = 0;

      // Check distance to neighbors
      const prev = i > 0 ? sorted[i - 1] : sorted[sorted.length - 1];
      const next = i < sorted.length - 1 ? sorted[i + 1] : sorted[0];

      const distPrev = Math.min(Math.abs(curr.longitude - prev.longitude), 360 - Math.abs(curr.longitude - prev.longitude));
      const distNext = Math.min(Math.abs(curr.longitude - next.longitude), 360 - Math.abs(curr.longitude - next.longitude));

      // In tight clusters (like our 4-planet Pisces stellium)
      if (distPrev < 5.5 || distNext < 5.5) {
        // Stagger in alternating tracks (-14, 0, +14)
        const track = i % 3;
        offset = track === 1 ? -17 : track === 2 ? 17 : 0;
      }

      const r = standardR + offset;
      const pt = toXY(curr.longitude, r);
      const tickPt = toXY(curr.longitude, signRingInnerR - 1);

      results.push({
        ...curr,
        r,
        pt,
        tickPt,
        hasOffset: Math.abs(offset) > 0,
      });
    }

    return results;
  }, [chart.points, asc, signRingInnerR, houseRingInnerR]);

  const placedById = useMemo(() => {
    return Object.fromEntries(placedPoints.map((p) => [p.id, p]));
  }, [placedPoints]);

  const placedByName = useMemo(() => {
    return Object.fromEntries(placedPoints.map((p) => [p.name, p]));
  }, [placedPoints]);

  // Aspect Lines Calculation & Filtering
  const aspectPaths = useMemo(() => {
    return chart.aspects
      .map((asp) => {
        const p1 = placedByName[asp.point1];
        const p2 = placedByName[asp.point2];
        if (!p1 || !p2) return null;

        // Filtering
        if (activeAspectFilter === "harmonious" && asp.nature !== "harmonious") return null;
        if (activeAspectFilter === "dynamic" && asp.nature !== "dynamic") return null;
        if (activeAspectFilter === "conjunctions" && asp.type !== "Conjunction") return null;
        if (activeAspectFilter === "cradle" && asp.pattern !== "cradle" && asp.pattern !== "grand_trine") return null;

        const pt1 = toXY(p1.longitude, aspectInnerR);
        const pt2 = toXY(p2.longitude, aspectInnerR);

        const midX = (pt1.x + pt2.x) / 2;
        const midY = (pt1.y + pt2.y) / 2;

        let color = "#38BDF8";
        let strokeDash: string | undefined = undefined;

        if (asp.type === "Trine") {
          color = "#10B981"; // Emerald
        } else if (asp.type === "Sextile") {
          color = "#0284C7"; // Sky Azure
          strokeDash = "4 3";
        } else if (asp.type === "Square") {
          color = "#E11D48"; // Rose Ruby
        } else if (asp.type === "Opposition") {
          color = "#9333EA"; // Mystic Violet
        } else if (asp.type === "Conjunction") {
          color = "#F59E0B"; // Amber Gold
        }

        const isConnectedToSelected =
          selectedPointId &&
          (p1.id === selectedPointId || p2.id === selectedPointId);

        const isConnectedToHovered =
          hoveredPointId &&
          (p1.id === hoveredPointId || p2.id === hoveredPointId);

        return {
          ...asp,
          pt1,
          pt2,
          midX,
          midY,
          color,
          strokeDash,
          isConnectedToSelected: Boolean(isConnectedToSelected),
          isConnectedToHovered: Boolean(isConnectedToHovered),
        };
      })
      .filter(Boolean);
  }, [chart.aspects, placedByName, asc, aspectInnerR, activeAspectFilter, selectedPointId, hoveredPointId]);

  const handlePointClick = (pointId: string) => {
    const next = selectedPointId === pointId ? null : pointId;
    setInternalSelectedPoint(next);
    if (onSelectPoint) {
      const found = chart.points.find((p) => p.id === next) || null;
      onSelectPoint(found);
    }
  };

  const handleFilterClick = (filter: "all" | "harmonious" | "dynamic" | "conjunctions" | "cradle") => {
    setInternalAspectFilter(filter);
    if (onAspectFilterChange) onAspectFilterChange(filter);
  };

  const activePoint = placedPoints.find((p) => p.id === (hoveredPointId || selectedPointId));

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Interactive Aspect & View Controls Toolbar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2.5 mb-4 px-2 z-10 max-w-2xl">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleFilterClick("all")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
              activeAspectFilter === "all"
                ? currentTheme.isDark
                  ? "bg-stone-100 text-stone-900 font-bold shadow-sm"
                  : "bg-stone-900 text-stone-100 font-bold shadow-sm"
                : currentTheme.isDark
                ? "bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800"
                : "bg-stone-100 text-stone-600 hover:text-stone-900 border border-stone-200"
            }`}
          >
            <span>All Aspects</span>
          </button>

          <button
            type="button"
            onClick={() => handleFilterClick("harmonious")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
              activeAspectFilter === "harmonious"
                ? "bg-emerald-600 text-white font-bold shadow-sm"
                : currentTheme.isDark
                ? "bg-stone-900/80 text-emerald-400/80 hover:text-emerald-300 border border-stone-800"
                : "bg-emerald-50 text-emerald-800 hover:text-emerald-900 border border-emerald-200"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>Harmonious (Trines & Sextiles)</span>
          </button>

          <button
            type="button"
            onClick={() => handleFilterClick("dynamic")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
              activeAspectFilter === "dynamic"
                ? "bg-rose-600 text-white font-bold shadow-sm"
                : currentTheme.isDark
                ? "bg-stone-900/80 text-rose-400/80 hover:text-rose-300 border border-stone-800"
                : "bg-rose-50 text-rose-800 hover:text-rose-900 border border-rose-200"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
            <span>Dynamic (Squares & Oppositions)</span>
          </button>

          <button
            type="button"
            onClick={() => handleFilterClick("cradle")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
              activeAspectFilter === "cradle"
                ? "bg-amber-600 text-white font-bold shadow-sm"
                : currentTheme.isDark
                ? "bg-stone-900/80 text-amber-400/80 hover:text-amber-300 border border-stone-800"
                : "bg-amber-50 text-amber-800 hover:text-amber-900 border border-amber-200"
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Cosmic Cradle & Trines</span>
          </button>
        </div>

        {selectedPointId && (
          <button
            type="button"
            onClick={() => handlePointClick(selectedPointId)}
            className="text-xs font-medium px-3 py-1.5 rounded-full bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300 transition-colors flex items-center gap-1"
          >
            <span>Reset spotlight</span>
            <RefreshCw className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Main SVG Astrological Wheel Canvas */}
      <div className="relative flex items-center justify-center p-2">
        <svg
          ref={svgRef}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible transition-all duration-300 drop-shadow-2xl"
          style={{ maxWidth: "100%", height: "auto" }}
        >
          <defs>
            {/* Midnight Gold Astrolabe Bezel Gradient */}
            <linearGradient id="goldBezelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DFBF6D" />
              <stop offset="25%" stopColor="#F9E8B2" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="75%" stopColor="#EAD89B" />
              <stop offset="100%" stopColor="#9E7B35" />
            </linearGradient>

            {/* Bronze Bezel Gradient */}
            <linearGradient id="bronzeBezelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C59B27" />
              <stop offset="40%" stopColor="#E2BD5A" />
              <stop offset="70%" stopColor="#9C721D" />
              <stop offset="100%" stopColor="#6E4D0C" />
            </linearGradient>

            {/* Gem Bezel Gradient */}
            <linearGradient id="gemBezelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="35%" stopColor="#C084FC" />
              <stop offset="70%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            {/* Dial Background Shadow */}
            <filter id="dialShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="8" stdDeviation="20" floodColor="#000000" floodOpacity={currentTheme.isDark ? 0.45 : 0.08} />
            </filter>

            {/* Planet Charm Drop Shadow */}
            <filter id="charmShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3.5" floodColor="#000000" floodOpacity={currentTheme.isDark ? 0.5 : 0.12} />
            </filter>
          </defs>

          {/* Outermost Bezel Halo & Decorative Astrolabe Rim */}
          <circle
            cx={cx}
            cy={cy}
            r={outerBezelR}
            fill="none"
            stroke={currentTheme.bezelFill}
            strokeWidth="3.5"
            filter="url(#dialShadow)"
          />
          <circle
            cx={cx}
            cy={cy}
            r={outerBezelR - 3.5}
            fill="none"
            stroke={currentTheme.hairline}
            strokeWidth="1"
          />

          {/* Central Main Dial Face */}
          <circle
            cx={cx}
            cy={cy}
            r={signRingOuterR}
            fill={currentTheme.bgDial}
            stroke={currentTheme.hairline}
            strokeWidth="1.2"
          />

          {/* 12 Zodiac Sign Wedge Arc Segments */}
          {signArcs.map(({ sign, idx, pathData, glyphPt, textDegPt, color }) => {
            const isAscSign = sign.id === Math.floor(chart.ascendant / 30) + 1;
            const isMcSign = sign.id === Math.floor(chart.mc / 30) + 1;

            return (
              <g key={sign.name} className="transition-all duration-300">
                <path
                  d={pathData}
                  fill={color.fill}
                  fillOpacity={currentTheme.isDark ? (idx % 2 === 0 ? "0.35" : "0.5") : (idx % 2 === 0 ? "0.7" : "0.9")}
                  stroke={currentTheme.hairline}
                  strokeWidth="0.8"
                  className="hover:opacity-90 transition-opacity"
                />

                {/* Pure Vector Zodiac Glyph */}
                <g
                  transform={`translate(${glyphPt.x - 9}, ${glyphPt.y - 9}) scale(0.75)`}
                  className="pointer-events-none select-none"
                >
                  {ZODIAC_SVG_GLYPHS[sign.name]?.(color.text)}
                </g>

                {/* Cusp degree badge */}
                <text
                  x={textDegPt.x}
                  y={textDegPt.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={currentTheme.textMuted}
                  fontSize={7.5}
                  fontFamily="Space Mono, monospace"
                  className="pointer-events-none select-none opacity-60"
                >
                  {sign.startDeg}°
                </text>
              </g>
            );
          })}

          {/* Astrolabe Degree Ticks */}
          {showTicks &&
            ticks.map((t, i) => (
              <line
                key={i}
                x1={t.p1.x}
                y1={t.p1.y}
                x2={t.p2.x}
                y2={t.p2.y}
                stroke={
                  t.isMajor
                    ? currentTheme.accentGold
                    : t.isTen
                    ? currentTheme.textMuted
                    : currentTheme.hairline
                }
                strokeWidth={t.isMajor ? "1.5" : t.isTen ? "0.9" : "0.6"}
                opacity={t.isMajor ? 0.9 : t.isTen ? 0.7 : 0.45}
              />
            ))}

          {/* Inner Boundary Rings */}
          <circle
            cx={cx}
            cy={cy}
            r={signRingInnerR}
            fill="none"
            stroke={currentTheme.hairline}
            strokeWidth="1.2"
          />
          <circle
            cx={cx}
            cy={cy}
            r={houseRingInnerR}
            fill={currentTheme.isDark ? "#080A0E" : "#F8F5EE"}
            stroke={currentTheme.hairline}
            strokeWidth="1"
          />

          {/* Aspect Lines Geometry (Across the Central Void) */}
          <g className="aspect-lines">
            {aspectPaths.map((asp: any) => {
              const hasActiveFocus = selectedPointId || hoveredPointId;
              const isHighlighted = asp.isConnectedToSelected || asp.isConnectedToHovered;
              const opacity = hasActiveFocus ? (isHighlighted ? 1 : 0.06) : asp.orb < 1.5 ? 0.85 : 0.45;
              const strokeWidth = isHighlighted ? 2.8 : asp.type === "Opposition" || asp.type === "Square" ? 1.6 : 1.2;

              return (
                <g
                  key={asp.id}
                  className="transition-all duration-300 cursor-pointer"
                  onMouseEnter={() => setHoveredAspectId(asp.id)}
                  onMouseLeave={() => setHoveredAspectId(null)}
                >
                  <line
                    x1={asp.pt1.x}
                    y1={asp.pt1.y}
                    x2={asp.pt2.x}
                    y2={asp.pt2.y}
                    stroke={asp.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={asp.strokeDash}
                    opacity={opacity}
                  />

                  {/* Midpoint Aspect Badge */}
                  {showAspectBadges && (
                    <g
                      transform={`translate(${asp.midX}, ${asp.midY})`}
                      opacity={hasActiveFocus ? (isHighlighted ? 1 : 0.08) : 0.8}
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r={isHighlighted ? 7 : 5.5}
                        fill={currentTheme.bgDial}
                        stroke={asp.color}
                        strokeWidth={isHighlighted ? "1.8" : "1"}
                        filter="url(#charmShadow)"
                      />
                      <g transform="translate(-6, -6) scale(0.5)">
                        {ASPECT_SVG_ICONS[asp.type]?.(asp.color)}
                      </g>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* House Division Cusps */}
          {showHouses &&
            houseLines.map((h) => {
              const isAngle = h.isAngle;
              const isAsc = h.angleName === "ASC";
              const isMc = h.angleName === "MC";

              return (
                <g key={h.houseNum}>
                  <line
                    x1={h.pInner.x}
                    y1={h.pInner.y}
                    x2={h.pOuter.x}
                    y2={h.pOuter.y}
                    stroke={
                      isAngle
                        ? isAsc
                          ? currentTheme.accentGold
                          : isMc
                          ? "#10B981"
                          : currentTheme.angleColor
                        : currentTheme.houseLine
                    }
                    strokeWidth={isAngle ? (isAsc ? "2.6" : "2") : "0.75"}
                    strokeDasharray={isAngle ? undefined : "3 3"}
                    opacity={isAngle ? 0.95 : 0.6}
                  />

                  {/* House Label Numerals */}
                  <text
                    x={h.pLabel.x}
                    y={h.pLabel.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isAngle ? currentTheme.accentGold : currentTheme.textMuted}
                    fontSize={isAngle ? 10.5 : 8.5}
                    fontWeight={isAngle ? "bold" : "normal"}
                    fontFamily="Space Mono, monospace"
                    className="select-none pointer-events-none"
                  >
                    {h.label}
                  </text>
                </g>
              );
            })}

          {/* Ascendant Golden Horizon Compass Indicator */}
          {(() => {
            const pAscOuter = toXY(chart.ascendant, signRingOuterR + 10);
            const pAscInner = toXY(chart.ascendant, signRingInnerR - 6);
            const pAscBadge = toXY(chart.ascendant, signRingOuterR + 24);

            return (
              <g className="cursor-pointer">
                <line
                  x1={pAscInner.x}
                  y1={pAscInner.y}
                  x2={pAscOuter.x}
                  y2={pAscOuter.y}
                  stroke={currentTheme.accentGold}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx={pAscOuter.x} cy={pAscOuter.y} r={4} fill={currentTheme.accentGold} />

                {/* Ascendant Badge */}
                <rect
                  x={pAscBadge.x - 38}
                  y={pAscBadge.y - 10}
                  width="76"
                  height="20"
                  rx="10"
                  fill={currentTheme.isDark ? "#161922" : "#FFFFFF"}
                  stroke={currentTheme.accentGold}
                  strokeWidth="1.5"
                  filter="url(#charmShadow)"
                />
                <text
                  x={pAscBadge.x}
                  y={pAscBadge.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={currentTheme.accentGold}
                  fontSize={9.5}
                  fontWeight="bold"
                  fontFamily="Space Mono, monospace"
                  className="select-none"
                >
                  ASC {formatDegreeMinutes(chart.ascendant % 30)}
                </text>
              </g>
            );
          })()}

          {/* Midheaven (MC) Crown Crest Indicator */}
          {(() => {
            const pMcBadge = toXY(chart.mc, signRingOuterR + 22);
            return (
              <g className="cursor-pointer">
                <rect
                  x={pMcBadge.x - 36}
                  y={pMcBadge.y - 10}
                  width="72"
                  height="20"
                  rx="10"
                  fill={currentTheme.isDark ? "#161922" : "#FFFFFF"}
                  stroke="#10B981"
                  strokeWidth="1.5"
                  filter="url(#charmShadow)"
                />
                <text
                  x={pMcBadge.x}
                  y={pMcBadge.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#10B981"
                  fontSize={9.5}
                  fontWeight="bold"
                  fontFamily="Space Mono, monospace"
                  className="select-none"
                >
                  MC {formatDegreeMinutes(chart.mc % 30)}
                </text>
              </g>
            );
          })()}

          {/* Planets Layer — Luxury Astrolabe Charms with Leader Lines for Stelliums */}
          {placedPoints.map((p) => {
            const isHovered = hoveredPointId === p.id;
            const isSelected = selectedPointId === p.id;
            const glyphRenderer = PLANET_SVG_GLYPHS[p.name] || PLANET_SVG_GLYPHS.Sun;

            // Planet color accent based on nature / dignity
            let charmBorder = currentTheme.hairline;
            let charmGlow = "rgba(212, 175, 55, 0.3)";
            let glyphColor = currentTheme.textPrimary;

            if (p.dignity?.includes("Exalted")) {
              charmBorder = "#D4AF37"; // Gold for exalted
              charmGlow = "rgba(212, 175, 55, 0.4)";
              glyphColor = "#D4AF37";
            } else if (p.category === "luminary") {
              charmBorder = p.name === "Sun" ? "#F59E0B" : "#94A3B8";
              glyphColor = p.name === "Sun" ? "#F59E0B" : currentTheme.textPrimary;
            } else if (p.name === "Mars") {
              charmBorder = "#E11D48";
            } else if (p.name === "Jupiter") {
              charmBorder = "#38BDF8";
            } else if (p.name === "Saturn") {
              charmBorder = "#A855F7";
            } else if (p.name === "Venus") {
              charmBorder = "#EC4899";
              glyphColor = "#EC4899";
            }

            return (
              <g
                key={p.id}
                className="cursor-pointer transition-transform duration-200"
                onMouseEnter={() => setHoveredPointId(p.id)}
                onMouseLeave={() => setHoveredPointId(null)}
                onClick={() => handlePointClick(p.id)}
              >
                {/* Radial Leader Line for Offset Stellium Planets */}
                {p.hasOffset && (
                  <line
                    x1={p.tickPt.x}
                    y1={p.tickPt.y}
                    x2={p.pt.x}
                    y2={p.pt.y}
                    stroke={isSelected || isHovered ? currentTheme.accentGold : currentTheme.textMuted}
                    strokeWidth={isSelected || isHovered ? 1.5 : 0.75}
                    strokeDasharray={isSelected ? undefined : "2 2"}
                    opacity={isSelected || isHovered ? 1 : 0.55}
                  />
                )}

                {/* Degree Tick on the inner rim */}
                <circle
                  cx={p.tickPt.x}
                  cy={p.tickPt.y}
                  r={1.8}
                  fill={isSelected ? currentTheme.accentGold : currentTheme.textMuted}
                />

                {/* Aura Glow Halo on Selection/Hover */}
                {(isHovered || isSelected) && (
                  <circle
                    cx={p.pt.x}
                    cy={p.pt.y}
                    r={20}
                    fill={charmGlow}
                    className="animate-pulse"
                  />
                )}

                {/* Planet Medal / Jewelry Charm Base */}
                <circle
                  cx={p.pt.x}
                  cy={p.pt.y}
                  r={13.5}
                  fill={currentTheme.isDark ? "#131620" : "#FFFFFF"}
                  stroke={isSelected ? currentTheme.accentGold : charmBorder}
                  strokeWidth={isSelected ? "2.5" : isHovered ? "2" : "1.2"}
                  filter="url(#charmShadow)"
                />

                {/* Pure Vector SVG Glyph */}
                <g
                  transform={`translate(${p.pt.x - 7.5}, ${p.pt.y - 7.5}) scale(0.62)`}
                  className="pointer-events-none select-none"
                >
                  {glyphRenderer(glyphColor)}
                </g>

                {/* Degree and Retrograde label */}
                <g transform={`translate(${p.pt.x}, ${p.pt.y + 20})`} className="select-none pointer-events-none">
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill={isSelected ? currentTheme.accentGold : currentTheme.textPrimary}
                    fontSize={8}
                    fontFamily="Space Mono, monospace"
                    fontWeight="bold"
                  >
                    {p.degreesStr}
                    {p.isRetrograde && (
                      <tspan fill="#F43F5E" dx={1.5} fontSize={7.5}>
                        ℞
                      </tspan>
                    )}
                    {p.isStationary && !p.isRetrograde && (
                      <tspan fill="#F59E0B" dx={1.5} fontSize={7.5}>
                        S
                      </tspan>
                    )}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Central Sacred Astrolabe Rosette & Sky Date Hub */}
          <g
            className="cursor-pointer"
            onClick={() => {
              setInternalSelectedPoint(null);
              setInternalAspectFilter("all");
            }}
          >
            {/* Center Outer Gold Bezel */}
            <circle
              cx={cx}
              cy={cy}
              r={centerHubR}
              fill={currentTheme.isDark ? "#0A0C12" : "#FFFFFF"}
              stroke={currentTheme.accentGold}
              strokeWidth="1.6"
              filter="url(#charmShadow)"
            />
            <circle
              cx={cx}
              cy={cy}
              r={centerHubR - 3.5}
              fill="none"
              stroke={currentTheme.hairline}
              strokeWidth="0.8"
            />

            {/* Inner Celestial Date & Location Hub */}
            <text
              x={cx}
              y={cy - 14}
              textAnchor="middle"
              fill={currentTheme.textMuted}
              fontSize={7.5}
              letterSpacing="0.12em"
              fontFamily="Space Mono, monospace"
              className="uppercase"
            >
              SYDNEY · TRANSIT
            </text>
            <text
              x={cx}
              y={cy + 3}
              textAnchor="middle"
              fill={currentTheme.textPrimary}
              fontSize={11.5}
              fontWeight="bold"
              fontFamily="Space Mono, monospace"
              letterSpacing="0.05em"
            >
              14 APR 2025
            </text>
            <text
              x={cx}
              y={cy + 17}
              textAnchor="middle"
              fill={currentTheme.accentGold}
              fontSize={8.5}
              fontFamily="Space Mono, monospace"
            >
              10:53:55 AM
            </text>
          </g>
        </svg>
      </div>

      {/* Quick Theme Switcher Bar */}
      <div className="mt-4 flex items-center justify-center gap-2 p-1.5 rounded-full bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
        {(Object.keys(THEME_STYLES) as ChartThemeKey[]).map((tk) => {
          const t = THEME_STYLES[tk];
          const isCurrent = activeThemeKey === tk;
          return (
            <button
              key={tk}
              type="button"
              onClick={() => {
                setInternalTheme(tk);
                if (onThemeChange) onThemeChange(tk);
              }}
              className={`text-xs px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                isCurrent
                  ? "bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold shadow-sm"
                  : "text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: t.isDark ? "#111827" : "#F3F4F6" }}
              />
              <span>{t.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
