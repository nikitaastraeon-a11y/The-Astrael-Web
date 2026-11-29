import React, { useState, useRef } from "react";
import { unlockArtwork } from "@/lib/commerce";
import Navbar from "@/components/Navbar";
import BeautifiedAstrologyWheel, { ChartThemeKey } from "@/components/chart/BeautifiedAstrologyWheel";
import PlanetInspectorHUD from "@/components/chart/PlanetInspectorHUD";
import AspectMatrixCard from "@/components/chart/AspectMatrixCard";
import { USER_TRANSIT_CHART_DATA, ChartPoint } from "@/components/chart/chartData";
import {
  Download,
  Sparkles,
  Sliders,
  Layers,
  Eye,
  EyeOff,
  Check,
  RefreshCw,
  Compass,
  FileImage,
  ArrowRight,
  Sun,
  Moon,
  Info,
} from "lucide-react";

export default function ChartStudio() {
  const [theme, setTheme] = useState<ChartThemeKey>("editorial_midnight");
  const [selectedPoint, setSelectedPoint] = useState<ChartPoint | null>(null);
  const [aspectFilter, setAspectFilter] = useState<"all" | "harmonious" | "dynamic" | "conjunctions" | "cradle">("all");
  const [showHouses, setShowHouses] = useState(true);
  const [showTicks, setShowTicks] = useState(true);
  const [showAspectBadges, setShowAspectBadges] = useState(true);
  const [comparisonMode, setComparisonMode] = useState<"beautified" | "split_compare">("beautified");

  const isDark = theme === "editorial_midnight" || theme === "celestial_gemstone";

  const handleSelectPointById = (id: string) => {
    const pt = USER_TRANSIT_CHART_DATA.points.find((p) => p.id === id) || null;
    setSelectedPoint(pt);
  };

  const downloadSVG = async () => {
    const svgEl = document.querySelector("svg.drop-shadow-2xl");
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement("a");
    downloadLink.href = svgUrl;
    downloadLink.download = `the-astrael-transit-chart-${theme}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const downloadPNG = async () => {
    const svgEl = document.querySelector("svg.drop-shadow-2xl") as SVGSVGElement | null;
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    const canvas = document.createElement("canvas");
    const scale = 3; // 3x ultra HD export
    canvas.width = 720 * scale;
    canvas.height = 720 * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `the-astrael-transit-chart-4K-${theme}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    img.src = url;
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-[#07080D] text-stone-100" : "bg-[#F9F7F2] text-stone-900"}`}>
      <Navbar />

      <main className="pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto">
        {/* Top Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-stone-200 dark:border-stone-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-amber-500 font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                The Astrael Editorial Wheel Engine
              </span>
              <span className="font-mono text-[10px] text-stone-400">
                Sidereal (Lahiri) · Placidus · Sydney
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-light tracking-tight font-serif">
              Celestial Chart Beautifier
            </h1>
            <p className="text-xs md:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
              Elevating legacy astrology charts into museum-grade astrolabe artwork with intelligent stellium fanning, dynamic aspect isolation, and editorial luxury palettes.
            </p>
          </div>

          {/* Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setComparisonMode(comparisonMode === "beautified" ? "split_compare" : "beautified")}
              className={`text-xs px-3.5 py-2 rounded-xl transition-all font-semibold flex items-center gap-1.5 border ${
                comparisonMode === "split_compare"
                  ? "bg-amber-500 text-stone-950 border-amber-400 font-bold shadow-md"
                  : "bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-800 hover:border-stone-400"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{comparisonMode === "split_compare" ? "Close Legacy Comparison" : "Compare Before & After"}</span>
            </button>

            <button
              type="button"
              onClick={downloadSVG}
              className="text-xs px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-800 hover:border-stone-400 transition-all font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG Vector</span>
            </button>

            <button
              type="button"
              onClick={downloadPNG}
              className="text-xs px-3.5 py-2 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-950 font-bold hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <FileImage className="w-3.5 h-3.5" />
              <span>Export 4K PNG</span>
            </button>
          </div>
        </div>

        {/* Legacy Comparison Split Banner */}
        {comparisonMode === "split_compare" && (
          <div className="mb-10 p-6 rounded-3xl border border-amber-500/30 bg-amber-500/5 dark:bg-stone-900/40">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Transformation Comparison: Why Legacy Charts Look Basic vs. Beautified</span>
              </h2>
              <span className="text-xs text-stone-400 font-mono">14 Apr 2025 Transit Sky</span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* The Old Basic Chart Analysis */}
              <div className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-red-500/20 text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-red-500/20">
                  <span className="font-bold text-red-500">❌ Original Legacy Chart (Astro-Seek / Standard)</span>
                  <span className="text-[10px] text-stone-400 font-mono">Cramped & Basic</span>
                </div>
                <ul className="space-y-2 text-stone-600 dark:text-stone-400">
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span><strong>Center Aspect Spaghetti:</strong> Thick criss-crossing blue/red strokes create an unreadable chaotic clump with zero visual hierarchy.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span><strong>Stellium Overlap:</strong> The 7 points in Pisces (Sun, Venus, Saturn, Node, Mercury, Neptune, Chiron) collide directly with overlapping degree labels.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span><strong>Candy Rainbow Clashing:</strong> Harsh pastel pink, cyan, lime, and yellow wedges look dated (1990s desktop style) rather than fine editorial astrology.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">•</span>
                    <span><strong>Zero Interactivity:</strong> Static raster bitmap; cannot hover to isolate a planet's aspects or view essential dignity badges.</span>
                  </li>
                </ul>
              </div>

              {/* The New Beautified Editorial Chart Features */}
              <div className="p-4 rounded-2xl bg-white dark:bg-stone-950 border border-emerald-500/20 text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20">
                  <span className="font-bold text-emerald-500">✨ The Astrael Beautified Engine</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Museum Quality</span>
                </div>
                <ul className="space-y-2 text-stone-600 dark:text-stone-400">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span><strong>Intelligent Stellium Fanning:</strong> Tight planet clusters automatically spread across staggered concentric tracks with delicate leader lines.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span><strong>Dynamic Aspect Isolation:</strong> Click or hover any planet to dim the clutter to 6% and illuminate ONLY its harmonious/dynamic rays!</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span><strong>4 Curated Luxury Themes:</strong> Editorial Midnight, Archival Astrolabe (Warm Linen), Swiss Modernist, and Celestial Gemstone.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span><strong>Pure Vector Geometry & Glyphs:</strong> Hand-crafted SVG glyphs for all 16 bodies, geometric aspect badges, and Space Mono typography.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Main Studio Interactive Grid */}
        <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
          {/* Left Column: The Central Wheel Display */}
          <div className="flex flex-col items-center">
            {/* Display Feature Toggles */}
            <div className="w-full flex items-center justify-end gap-3 mb-2 px-2 text-xs text-stone-500 dark:text-stone-400">
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-stone-800 dark:hover:text-stone-200">
                <input
                  type="checkbox"
                  checked={showHouses}
                  onChange={(e) => setShowHouses(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <span>Houses</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer hover:text-stone-800 dark:hover:text-stone-200">
                <input
                  type="checkbox"
                  checked={showTicks}
                  onChange={(e) => setShowTicks(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <span>Degree Ticks</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer hover:text-stone-800 dark:hover:text-stone-200">
                <input
                  type="checkbox"
                  checked={showAspectBadges}
                  onChange={(e) => setShowAspectBadges(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <span>Aspect Badges</span>
              </label>
            </div>

            {/* The Wheel */}
            <BeautifiedAstrologyWheel
              chart={USER_TRANSIT_CHART_DATA}
              size={680}
              theme={theme}
              onThemeChange={setTheme}
              selectedPointId={selectedPoint?.id || null}
              onSelectPoint={setSelectedPoint}
              showHouses={showHouses}
              showTicks={showTicks}
              showAspectBadges={showAspectBadges}
              aspectFilter={aspectFilter}
              onAspectFilterChange={setAspectFilter}
            />

            <p className="text-[11px] font-mono text-stone-400 mt-3 text-center">
              Tip: Click on <strong className="text-amber-500">Venus</strong> (Exalted in Pisces) or <strong className="text-amber-500">Mars</strong> to isolate the Cosmic Cradle & Grand Water Trine.
            </p>
          </div>

          {/* Right Column: Planet HUD Inspector & Elemental Matrix */}
          <div className="space-y-6">
            {/* Live Planet Inspector */}
            <PlanetInspectorHUD
              chart={USER_TRANSIT_CHART_DATA}
              selectedPoint={selectedPoint}
              onClear={() => setSelectedPoint(null)}
              onSelectPointById={handleSelectPointById}
              isDark={isDark}
            />

            {/* Elemental & Modality Matrix Card */}
            <AspectMatrixCard chart={USER_TRANSIT_CHART_DATA} isDark={isDark} />

            {/* All Planetary Coordinates Quick Directory */}
            <div
              className={`p-5 rounded-2xl border transition-all ${
                isDark ? "bg-stone-950/80 border-stone-800" : "bg-white border-stone-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800/80 mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-stone-400">
                  Planetary Positions (Sydney Transit)
                </span>
                <span className="text-[10px] text-stone-500 font-mono">16 Bodies</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {USER_TRANSIT_CHART_DATA.points.map((p) => {
                  const isSelected = selectedPoint?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPoint(isSelected ? null : p)}
                      className={`flex items-center justify-between p-2 rounded-xl transition-all text-left border ${
                        isSelected
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-500 font-bold"
                          : "bg-stone-100 dark:bg-stone-900/50 hover:bg-stone-200 dark:hover:bg-stone-800 border-transparent text-stone-700 dark:text-stone-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-mono text-xs w-4 text-center">{p.symbol}</span>
                        <span className="truncate">{p.name}</span>
                      </div>
                      <span className="font-mono text-[10.5px] text-stone-400 shrink-0">
                        {p.sign.slice(0, 3)} {p.degreesStr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
