import { ChartLayoutPicker, RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import React, { useState, useMemo, useRef } from "react";
import { NatalChartData, ZODIAC_SIGNS, formatDegree } from "@/lib/rectificationEngine";
import { zodiacSymbolPaths } from "@/data/astroSymbols";
import { GLYPH } from "@/components/vedic/PlanetGlyph";
import { Sparkles, X, Eye, EyeOff, Layers, ZoomIn, ZoomOut, Check, Compass } from "lucide-react";

interface RectificationWheelProps {
  chart: NatalChartData;
  size?: number;
  highlightedEventAspect?: string;
  theme?: "light" | "dark";
  onSelectTimeDelta?: (deltaSeconds: number) => void;
  className?: string;
  selectedPlanet?: string | null;
  onSelectPlanet?: (planet: string | null) => void;
}

// Editorial Watercolor & Jewel Color Palettes for the 12 Signs
const EDITORIAL_SIGN_COLORS: Record<string, { light: string; dark: string; border: string; accent: string }> = {
  Aries:       { light: "#ffe4e6", dark: "#991b1b", border: "#f43f5e", accent: "#e11d48" }, // Rose / Terracotta Fire
  Taurus:      { light: "#ecfccb", dark: "#365314", border: "#84cc16", accent: "#65a30d" }, // Sage Earth
  Gemini:      { light: "#e0f2fe", dark: "#075985", border: "#38bdf8", accent: "#0284c7" }, // Sky Air
  Cancer:      { light: "#f1f5f9", dark: "#334155", border: "#94a3b8", accent: "#64748b" }, // Silvery Pearl Water
  Leo:         { light: "#fef08a", dark: "#78350f", border: "#fbbf24", accent: "#d97706" }, // Golden Saffron Fire
  Virgo:       { light: "#fef3c7", dark: "#713f12", border: "#f59e0b", accent: "#b45309" }, // Olive Amber Earth
  Libra:       { light: "#f3e8ff", dark: "#581c87", border: "#c084fc", accent: "#9333ea" }, // Soft Periwinkle Air
  Scorpio:     { light: "#fae8ff", dark: "#701a75", border: "#e879f9", accent: "#c026d3" }, // Wine / Velvet Water
  Sagittarius: { light: "#ffedd5", dark: "#7c2d12", border: "#fb923c", accent: "#ea580c" }, // Crimson Fire
  Capricorn:   { light: "#e2e8f0", dark: "#1e293b", border: "#94a3b8", accent: "#475569" }, // Charcoal Earth
  Aquarius:    { light: "#ccfbf1", dark: "#134e4a", border: "#2dd4bf", accent: "#0f766e" }, // Electric Teal Air
  Pisces:      { light: "#d1fae5", dark: "#064e3b", border: "#34d399", accent: "#059669" }, // Seafoam Water
};

const PLANET_PALETTES: Record<string, { fill: string; stroke: string; glow: string }> = {
  Sun:     { fill: "#fef08a", stroke: "#d97706", glow: "rgba(217,119,6,0.3)" },
  Moon:    { fill: "#ffffff", stroke: "#64748b", glow: "rgba(100,116,139,0.3)" },
  Mercury: { fill: "#e0f2fe", stroke: "#0284c7", glow: "rgba(2,132,199,0.3)" },
  Venus:   { fill: "#fce7f3", stroke: "#da1884", glow: "rgba(218,24,132,0.3)" },
  Mars:    { fill: "#fee2e2", stroke: "#dc2626", glow: "rgba(220,38,38,0.3)" },
  Jupiter: { fill: "#fef3c7", stroke: "#b45309", glow: "rgba(180,83,9,0.3)" },
  Saturn:  { fill: "#f3e8ff", stroke: "#7e22ce", glow: "rgba(126,34,206,0.3)" },
  Uranus:  { fill: "#ccfbf1", stroke: "#0f766e", glow: "rgba(15,118,110,0.3)" },
  Neptune: { fill: "#dbeafe", stroke: "#1d4ed8", glow: "rgba(29,78,216,0.3)" },
  Pluto:   { fill: "#f1f5f9", stroke: "#334155", glow: "rgba(51,65,85,0.3)" },
  Rahu:    { fill: "#fae8ff", stroke: "#a21caf", glow: "rgba(162,28,175,0.3)" },
  Ketu:    { fill: "#ffedd5", stroke: "#c2410c", glow: "rgba(194,65,12,0.3)" },
};

export default function RectificationWheel({
  chart,
  size = 540,
  highlightedEventAspect,
  theme = "light",
  onSelectTimeDelta,
  className = "",
  selectedPlanet: selectedPlanetProp,
  onSelectPlanet,
}: RectificationWheelProps) {
  const [layout, setLayout] = useState<ChartLayout>("circular");
  const [internalSelectedPlanet, setInternalSelectedPlanet] = useState<string | null>(null);
  const selectedPlanet = selectedPlanetProp !== undefined ? selectedPlanetProp : internalSelectedPlanet;
  const setSelectedPlanet = (p: string | null) => {
    if (onSelectPlanet) onSelectPlanet(p);
    setInternalSelectedPlanet(p);
  };
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null);
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [hoveredAspect, setHoveredAspect] = useState<any | null>(null);
  const [aspectFilter, setAspectFilter] = useState<"all" | "soft" | "hard">("all");

  const isLight = theme === "light";

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.46;
  const signRingInnerR = size * 0.375;
  const tickRingInnerR = size * 0.355;
  const houseRingInnerR = size * 0.275;
  const aspectInnerR = size * 0.255;

  const asc = chart.ascendant;

  // Convert ecliptic degree to SVG position (Ascendant locked at 180° / left)
  const toXY = (deg: number, r: number) => {
    const angleEcliptic = (180 - (deg - asc)) % 360;
    const rad = (angleEcliptic * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  // 12 Zodiac sign arcs with real vector symbol paths
  const signArcs = useMemo(() => {
    return ZODIAC_SIGNS.map((sign, idx) => {
      const startDeg = sign.startDeg;
      const endDeg = startDeg + 30;

      const p1 = toXY(startDeg, outerR);
      const p2 = toXY(endDeg, outerR);
      const p3 = toXY(endDeg, signRingInnerR);
      const p4 = toXY(startDeg, signRingInnerR);

      // Center for vector glyph placement
      const mid = toXY(startDeg + 15, (outerR + signRingInnerR) / 2);

      const pathData = [
        `M ${p1.x} ${p1.y}`,
        `A ${outerR} ${outerR} 0 0 0 ${p2.x} ${p2.y}`,
        `L ${p3.x} ${p3.y}`,
        `A ${signRingInnerR} ${signRingInnerR} 0 0 1 ${p4.x} ${p4.y}`,
        "Z",
      ].join(" ");

      const colors = EDITORIAL_SIGN_COLORS[sign.name] || {
        light: "#f1f5f9",
        dark: "#334155",
        border: "#94a3b8",
        accent: "#64748b",
      };

      const signKey = sign.name.toLowerCase();
      const symbolPath = zodiacSymbolPaths[signKey] || "";

      return {
        sign,
        pathData,
        mid,
        idx,
        colors,
        symbolPath,
      };
    });
  }, [asc, outerR, signRingInnerR]);

  // House cusps
  const ROMAN_HOUSES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const houseLines = useMemo(() => {
    return chart.houses.map((cuspDeg, idx) => {
      const pOuter = toXY(cuspDeg, signRingInnerR);
      const pInner = toXY(cuspDeg, houseRingInnerR * 0.45);
      const pLabel = toXY(cuspDeg + 2.5, signRingInnerR * 0.93);

      const isAngle = idx === 0 || idx === 3 || idx === 6 || idx === 9;
      let label = ROMAN_HOUSES[idx];
      if (idx === 0) label = "ASC";
      if (idx === 9) label = "MC";
      if (idx === 6) label = "DSC";
      if (idx === 3) label = "IC";

      return {
        deg: cuspDeg,
        pOuter,
        pInner,
        pLabel,
        label,
        houseNum: idx + 1,
        isAngle,
      };
    });
  }, [chart.houses, asc, signRingInnerR, houseRingInnerR]);

  // Minor ticks on degree rim
  const ticks = useMemo(() => {
    const list = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const isMajor = deg % 30 === 0;
      const isTen = deg % 10 === 0;
      const rInner = isMajor ? signRingInnerR : isTen ? tickRingInnerR : (signRingInnerR + tickRingInnerR) / 2;
      const p1 = toXY(deg, signRingInnerR);
      const p2 = toXY(deg, rInner);
      list.push({ p1, p2, isMajor, isTen });
    }
    return list;
  }, [asc, signRingInnerR, tickRingInnerR]);

  // Aspects chords with geometric vector shapes
  const aspectPaths = useMemo(() => {
    return chart.aspects
      .map((asp, idx) => {
        const p1 = chart.planets.find((p) => p.name === asp.planet1);
        const p2 = chart.planets.find((p) => p.name === asp.planet2);
        if (!p1 || !p2) return null;

        const isSoft = asp.type === "Trine" || asp.type === "Sextile";
        const isHard = asp.type === "Square" || asp.type === "Opposition";

        if (aspectFilter === "soft" && !isSoft) return null;
        if (aspectFilter === "hard" && !isHard) return null;

        const pt1 = toXY(p1.longitude, aspectInnerR);
        const pt2 = toXY(p2.longitude, aspectInnerR);

        const midX = (pt1.x + pt2.x) / 2;
        const midY = (pt1.y + pt2.y) / 2;

        let color = isLight ? "#94a3b8" : "#64748b";
        let kind: "trine" | "square" | "opposition" | "sextile" | "conjunction" = "trine";

        if (asp.type === "Trine") {
          color = "#059669"; // Emerald
          kind = "trine";
        } else if (asp.type === "Square") {
          color = "#e11d48"; // Rose/Ruby
          kind = "square";
        } else if (asp.type === "Opposition") {
          color = "#9333ea"; // Violet
          kind = "opposition";
        } else if (asp.type === "Sextile") {
          color = "#0284c7"; // Sky Blue
          kind = "sextile";
        } else if (asp.type === "Conjunction") {
          color = "#d97706"; // Amber Gold
          kind = "conjunction";
        }

        const isConnectedToSelected =
          selectedPlanet && (asp.planet1 === selectedPlanet || asp.planet2 === selectedPlanet);

        return {
          id: `asp-${idx}`,
          pt1,
          pt2,
          midX,
          midY,
          color,
          kind,
          type: asp.type,
          planet1: asp.planet1,
          planet2: asp.planet2,
          orb: asp.orb,
          isConnectedToSelected: Boolean(isConnectedToSelected),
        };
      })
      .filter(Boolean);
  }, [chart.aspects, chart.planets, asc, aspectInnerR, isLight, aspectFilter, selectedPlanet]);

  // Selected planet's detailed aspects list
  const selectedPlanetAspects = useMemo(() => {
    if (!selectedPlanet) return [];
    return chart.aspects.filter(
      (a) => a.planet1 === selectedPlanet || a.planet2 === selectedPlanet
    );
  }, [chart.aspects, selectedPlanet]);

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <div className="mb-3"><ChartLayoutPicker value={layout} onChange={setLayout} /></div>
      {layout !== "circular" ? (
        <RashiDiagram layout={layout} title="Lagna" size={size} ascendantSignId={Math.floor(chart.ascendant / 30) + 1}
          spotlight={selectedPlanet} planets={chart.planets.map(p => ({
            name: p.name, sign_id: p.signIndex + 1, degree_in_sign: p.degreeInSign, is_retrograde: p.isRetrograde,
          }))} />
      ) : <>
      {/* Top Interactive Wheel Toolbar */}
      <div className="w-full flex items-center justify-between mb-3 px-2 z-10">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAspectFilter("all")}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition ${
              aspectFilter === "all"
                ? isLight
                  ? "bg-[#111111] text-white"
                  : "bg-sky-500 text-slate-950 font-extrabold"
                : isLight
                ? "bg-white text-stone-600 hover:text-[#111111] border border-stone-200"
                : "bg-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            All Aspects
          </button>
          <button
            type="button"
            onClick={() => setAspectFilter("soft")}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition ${
              aspectFilter === "soft"
                ? "bg-emerald-600 text-white"
                : isLight
                ? "bg-white text-stone-600 hover:text-emerald-700 border border-stone-200"
                : "bg-slate-800 text-slate-400 hover:text-emerald-400"
            }`}
          >
            Trines & Sextiles (Soft)
          </button>
          <button
            type="button"
            onClick={() => setAspectFilter("hard")}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition ${
              aspectFilter === "hard"
                ? "bg-rose-600 text-white"
                : isLight
                ? "bg-white text-stone-600 hover:text-rose-700 border border-stone-200"
                : "bg-slate-800 text-slate-400 hover:text-rose-400"
            }`}
          >
            Squares & Oppositions (Hard)
          </button>
        </div>

        {selectedPlanet && (
          <button
            type="button"
            onClick={() => setSelectedPlanet(null)}
            className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-stone-200 dark:bg-slate-800 text-stone-700 dark:text-slate-300 hover:bg-stone-300 transition flex items-center gap-1"
          >
            <span>Clear selection</span>
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* SVG Wheel Canvas */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          {/* Light Parchment Dial Gradient */}
          <radialGradient id="astrolabeIvoryDial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#fdfbf7" />
            <stop offset="100%" stopColor="#f7f2ea" />
          </radialGradient>

          {/* Dark Cosmic Dial Gradient */}
          <radialGradient id="astrolabeDarkDial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="75%" stopColor="#080d1a" />
            <stop offset="100%" stopColor="#030508" />
          </radialGradient>

          {/* Gold Outer Astrolabe Bezel Gradient */}
          <linearGradient id="astrolabeGoldBezel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d4af37" />
            <stop offset="25%" stopColor="#fbe8a6" />
            <stop offset="50%" stopColor="#b48c36" />
            <stop offset="75%" stopColor="#e5c875" />
            <stop offset="100%" stopColor="#8c6a21" />
          </linearGradient>

          {/* Soft Shadow Filter */}
          <filter id="astrolabeShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="6" stdDeviation="16" floodColor="#111111" floodOpacity="0.09" />
          </filter>
        </defs>

        {/* Outer Shadow Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR + 5}
          fill="none"
          stroke={isLight ? "rgba(0,0,0,0.03)" : "rgba(255,255,255,0.03)"}
          strokeWidth="10"
        />

        {/* Outer Gold Astrolabe Bezel */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR + 2}
          fill="none"
          stroke="url(#astrolabeGoldBezel)"
          strokeWidth="3.5"
          filter="url(#astrolabeShadow)"
        />

        {/* Main Dial Base */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill={isLight ? "url(#astrolabeIvoryDial)" : "url(#astrolabeDarkDial)"}
          stroke={isLight ? "#e5ddd0" : "#1e293b"}
          strokeWidth="1.5"
        />

        {/* 12 Zodiac Sign Watercolor Quadrants with Vector Symbols */}
        {signArcs.map(({ sign, pathData, mid, idx, colors, symbolPath }) => {
          return (
            <g key={sign.name} className="transition-all duration-300">
              <path
                d={pathData}
                fill={isLight ? colors.light : colors.dark}
                fillOpacity={isLight ? (idx % 2 === 0 ? "0.65" : "0.85") : (idx % 2 === 0 ? "0.25" : "0.35")}
                stroke={isLight ? "#e8e1d5" : "#1e293b"}
                strokeWidth="1"
                className="hover:opacity-100 transition-opacity cursor-pointer"
              />

              {/* Vector SVG Zodiac Symbol (No Emojis!) */}
              {symbolPath && (
                <g
                  transform={`translate(${mid.x - 10}, ${mid.y - 10}) scale(0.65)`}
                  className="pointer-events-none select-none"
                >
                  <path
                    d={symbolPath}
                    fill="none"
                    stroke={isLight ? colors.accent : colors.border}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Degree Ticks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.p1.x}
            y1={t.p1.y}
            x2={t.p2.x}
            y2={t.p2.y}
            stroke={
              isLight
                ? t.isMajor
                  ? "#78716c"
                  : t.isTen
                  ? "#a8a29e"
                  : "#d6d3d1"
                : t.isMajor
                ? "#94a3b8"
                : t.isTen
                ? "#475569"
                : "#334155"
            }
            strokeWidth={t.isMajor ? "1.2" : "0.6"}
            opacity={t.isMajor ? 0.9 : 0.6}
          />
        ))}

        {/* Inner Boundaries */}
        <circle
          cx={cx}
          cy={cy}
          r={signRingInnerR}
          fill="none"
          stroke={isLight ? "#d6cebe" : "#334155"}
          strokeWidth="1.2"
        />
        <circle
          cx={cx}
          cy={cy}
          r={houseRingInnerR}
          fill={isLight ? "#fcfaf6" : "#070a10"}
          stroke={isLight ? "#e5dfd3" : "#1e293b"}
          strokeWidth="1"
        />

        {/* Aspects Chords Layer */}
        <g className="aspect-lines">
          {aspectPaths.map((asp: any) => {
            const isFaded = selectedPlanet && !asp.isConnectedToSelected;
            const isHighlighted = asp.isConnectedToSelected || hoveredAspect?.id === asp.id;

            return (
              <g
                key={asp.id}
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredAspect(asp)}
                onMouseLeave={() => setHoveredAspect(null)}
              >
                <line
                  x1={asp.pt1.x}
                  y1={asp.pt1.y}
                  x2={asp.pt2.x}
                  y2={asp.pt2.y}
                  stroke={asp.color}
                  strokeWidth={isHighlighted ? 2.8 : asp.kind === "opposition" || asp.kind === "square" ? 1.6 : 1.2}
                  strokeDasharray={asp.kind === "sextile" ? "4 3" : undefined}
                  opacity={isFaded ? 0.08 : isHighlighted ? 1 : asp.orb < 1.0 ? 0.85 : 0.45}
                />

                {/* Pure Vector Geometric Midpoint Icon */}
                <g transform={`translate(${asp.midX}, ${asp.midY})`} opacity={isFaded ? 0.1 : 1}>
                  <circle
                    cx="0"
                    cy="0"
                    r={isHighlighted ? 7.5 : 6}
                    fill={isLight ? "#ffffff" : "#090d16"}
                    stroke={asp.color}
                    strokeWidth={isHighlighted ? "1.8" : "1.2"}
                  />

                  {asp.kind === "trine" && (
                    <polygon
                      points="0,-3.5 3.5,3 -3.5,3"
                      fill={asp.color}
                      stroke="none"
                    />
                  )}
                  {asp.kind === "square" && (
                    <rect
                      x="-2.8"
                      y="-2.8"
                      width="5.6"
                      height="5.6"
                      fill={asp.color}
                      stroke="none"
                    />
                  )}
                  {asp.kind === "opposition" && (
                    <g>
                      <circle cx="0" cy="0" r="2.5" fill="none" stroke={asp.color} strokeWidth="1" />
                      <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke={asp.color} strokeWidth="1" />
                    </g>
                  )}
                  {asp.kind === "sextile" && (
                    <g stroke={asp.color} strokeWidth="1">
                      <line x1="0" y1="-3" x2="0" y2="3" />
                      <line x1="-2.6" y1="-1.5" x2="2.6" y2="1.5" />
                      <line x1="-2.6" y1="1.5" x2="2.6" y2="-1.5" />
                    </g>
                  )}
                  {asp.kind === "conjunction" && (
                    <circle cx="0" cy="0" r="2.5" fill={asp.color} stroke="none" />
                  )}
                </g>
              </g>
            );
          })}
        </g>

        {/* House Cusps Lines */}
        {houseLines.map((h) => {
          const isAngle = h.isAngle;
          const isAscOrMc = h.houseNum === 1 || h.houseNum === 10;
          return (
            <g
              key={h.houseNum}
              className="cursor-pointer"
              onClick={() => setSelectedHouse(h.houseNum)}
            >
              <line
                x1={h.pInner.x}
                y1={h.pInner.y}
                x2={h.pOuter.x}
                y2={h.pOuter.y}
                stroke={
                  isAngle
                    ? isAscOrMc
                      ? "#da1884" // The Astrael signature magenta
                      : "#d97706" // Warm amber gold
                    : isLight
                    ? "#cbd5e1"
                    : "#334155"
                }
                strokeWidth={isAngle ? (isAscOrMc ? "2.6" : "1.8") : "0.8"}
                strokeDasharray={isAngle ? undefined : "3 3"}
                opacity={isAngle ? 0.95 : isLight ? 0.6 : 0.45}
              />

              {/* House Label */}
              <text
                x={h.pLabel.x}
                y={h.pLabel.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={
                  isAngle
                    ? isAscOrMc
                      ? "#da1884"
                      : "#b45309"
                    : isLight
                    ? "#64748b"
                    : "#94a3b8"
                }
                fontSize={isAngle ? 11 : 9}
                fontFamily="sans-serif"
                fontWeight={isAngle ? "bold" : "normal"}
                className="select-none"
              >
                {h.label}
                <tspan fontSize={7} fill={isLight ? "#94a3b8" : "#64748b"} dx={1.5}>
                  {Math.round(h.deg % 30)}°
                </tspan>
              </text>
            </g>
          );
        })}

        {/* Ascendant Compass Pointer (The Astrael Magenta) */}
        {(() => {
          const pAsc = toXY(chart.ascendant, outerR + 9);
          const pAscInner = toXY(chart.ascendant, outerR - 6);
          const pText = toXY(chart.ascendant, outerR + 19);
          return (
            <g className="cursor-pointer" onClick={() => setSelectedHouse(1)}>
              <line
                x1={pAscInner.x}
                y1={pAscInner.y}
                x2={pAsc.x}
                y2={pAsc.y}
                stroke="#da1884"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle cx={pAsc.x} cy={pAsc.y} r={3.5} fill="#da1884" />
              <text
                x={pText.x}
                y={pText.y + 4}
                textAnchor="middle"
                fill="#da1884"
                fontSize={10.5}
                fontWeight="extrabold"
                fontFamily="sans-serif"
                className="select-none"
              >
                ASC {formatDegree(chart.ascendant % 30)}
              </text>
            </g>
          );
        })()}

        {/* MC Crown Indicator */}
        {(() => {
          const pMC = toXY(chart.mc, outerR + 18);
          return (
            <text
              x={pMC.x}
              y={pMC.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#d97706"
              fontSize={10.5}
              fontWeight="bold"
              fontFamily="sans-serif"
              className="select-none cursor-pointer"
              onClick={() => setSelectedHouse(10)}
            >
              MC {formatDegree(chart.mc % 30)}
            </text>
          );
        })()}

        {/* Planets Layer as Luxury Jewelry Charms with Clean Vector Glyphs */}
        {chart.planets.map((p) => {
          const pt = toXY(p.longitude, (signRingInnerR + houseRingInnerR) / 2);
          const isHovered = hoveredPlanet === p.name;
          const isSelected = selectedPlanet === p.name;

          const palette = PLANET_PALETTES[p.name] || {
            fill: "#ffffff",
            stroke: "#64748b",
            glow: "rgba(100,116,139,0.3)",
          };

          const vectorGlyph = GLYPH[p.name];

          return (
            <g
              key={p.name}
              data-planet={p.name}
              className="cursor-pointer transition-transform duration-200"
              onMouseEnter={() => setHoveredPlanet(p.name)}
              onMouseLeave={() => setHoveredPlanet(null)}
              onClick={() => setSelectedPlanet(isSelected ? null : p.name)}
            >
              {/* Outer Glow Halo */}
              {(isHovered || isSelected) && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={18}
                  fill={palette.stroke}
                  fillOpacity={isLight ? "0.2" : "0.35"}
                />
              )}

              {/* Jewelry Medal Charm */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={size * 0.024}
                fill={isLight ? palette.fill : "#0f172a"}
                stroke={isSelected ? "#da1884" : palette.stroke}
                strokeWidth={isSelected ? "2.6" : isHovered ? "2.2" : "1.4"}
                filter="url(#astrolabeShadow)"
              />

              {/* Clean SVG Vector Glyph (No Emojis!) */}
              {vectorGlyph && (
                <g
                  transform={`translate(${pt.x - 7.5}, ${pt.y - 7.5}) scale(0.62)`}
                  fill="none"
                  stroke={isLight ? palette.stroke : "#ffffff"}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none select-none"
                >
                  {vectorGlyph}
                </g>
              )}

              {/* Degree and Retrograde label */}
              <text
                x={pt.x}
                y={pt.y + (size * 0.041)}
                textAnchor="middle"
                fill={isLight ? "#475569" : "#cbd5e1"}
                fontSize={8.5}
                fontFamily="sans-serif"
                fontWeight="extrabold"
                className="select-none"
              >
                {Math.floor(p.degreeInSign)}°
                {p.isRetrograde && <tspan fill="#e11d48" dx={1.5}>℞</tspan>}
              </text>
            </g>
          );
        })}

        {/* Center Celestial Astrolabe Rosette */}
        <circle
          cx={cx}
          cy={cy}
          r={size * 0.09}
          fill={isLight ? "#ffffff" : "#060910"}
          stroke={isLight ? "#e5ded3" : "#1e293b"}
          strokeWidth="1.5"
          filter="url(#astrolabeShadow)"
        />
        <circle
          cx={cx}
          cy={cy}
          r={size * 0.084}
          fill="none"
          stroke="url(#astrolabeGoldBezel)"
          strokeWidth="0.8"
        />

        {/* Center Date & Digital Time */}
        <text
          x={cx}
          y={cy - 12}
          textAnchor="middle"
          fill={isLight ? "#64748b" : "#94a3b8"}
          fontSize={9}
          fontFamily="sans-serif"
          fontWeight="semibold"
          letterSpacing="0.08em"
        >
          {chart.dateStr}
        </text>
        <text
          x={cx}
          y={cy + 8}
          textAnchor="middle"
          fill={isLight ? "#111111" : "#38bdf8"}
          fontSize={13}
          fontFamily="monospace"
          fontWeight="extrabold"
          letterSpacing="0.06em"
        >
          {chart.timeStr}
        </text>
      </svg>

      </>}

      {/* Floating Interactive Planet Inspector HUD Card */}
      {selectedPlanet && (
        <div
          className={`mt-4 w-full max-w-lg p-4 rounded-2xl border shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
            isLight
              ? "bg-white border-[#da1884]/30 text-[#111111]"
              : "bg-slate-900 border-sky-500/30 text-white"
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-slate-800">
            {(() => {
              const p = chart.planets.find((item) => item.name === selectedPlanet);
              if (!p) return null;
              return (
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center p-1.5"
                    style={{
                      backgroundColor: isLight ? PLANET_PALETTES[p.name]?.fill : "#1e293b",
                      border: `1.5px solid ${PLANET_PALETTES[p.name]?.stroke}`,
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                      fill="none"
                      stroke={PLANET_PALETTES[p.name]?.stroke}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {GLYPH[p.name]}
                    </svg>
                  </div>
                  <div>
                    <div className="font-extrabold text-sm flex items-center gap-2">
                      <span>{p.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#fce7f3] text-[#da1884] font-mono">
                        {p.sign} {formatDegree(p.degreeInSign)}
                      </span>
                      {p.isRetrograde && (
                        <span className="text-[10px] font-bold uppercase text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                          Retrograde ℞
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-slate-400">
                      Located in House {p.house} • Longitude {Math.round(p.longitude * 100) / 100}°
                    </div>
                  </div>
                </div>
              );
            })()}

            <button
              type="button"
              data-testid="close-hud-btn"
              onClick={() => setSelectedPlanet(null)}
              className="p-1 rounded-lg text-stone-400 hover:text-[#111111] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Active Aspects Connected to Selected Planet */}
          <div className="mt-3 space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-stone-500">
              Active Aspects ({selectedPlanetAspects.length})
            </div>
            {selectedPlanetAspects.length === 0 ? (
              <div className="text-xs text-stone-400 py-1">No major Ptolemaic aspects within orb.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                {selectedPlanetAspects.map((asp, idx) => {
                  const other = asp.planet1 === selectedPlanet ? asp.planet2 : asp.planet1;
                  return (
                    <div
                      key={idx}
                      className={`p-2 rounded-xl text-xs flex items-center justify-between border ${
                        isLight
                          ? "bg-[#faf9f6] border-stone-200"
                          : "bg-slate-950 border-slate-800"
                      }`}
                    >
                      <div className="font-semibold flex items-center gap-1.5">
                        <span className="text-[#da1884] font-bold">{asp.type}</span>
                        <span>{other}</span>
                      </div>
                      <div className="font-mono text-[11px] text-stone-500">
                        orb {asp.orb}°
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hover Info Tooltip */}
      {hoveredAspect && (
        <div
          className={`absolute bottom-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#111111]/10 dark:border-slate-700 shadow-xl text-xs pointer-events-none z-30 animate-in fade-in`}
        >
          <span className="font-bold text-[#da1884] mr-1.5">{hoveredAspect.type}:</span>
          <span className="font-semibold">{hoveredAspect.planet1} ↔ {hoveredAspect.planet2}</span>
          <span className="text-stone-400 font-mono ml-2">(orb {hoveredAspect.orb}°)</span>
        </div>
      )}
    </div>
  );
}
