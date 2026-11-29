import React, { useState, useRef } from "react";
import { unlockArtwork } from "@/lib/commerce";
import { ChartLayoutPicker, type ChartLayout } from "@/components/vedic/ChartLayout";
import Navbar from "@/components/Navbar";
import NavamsaChartSVG from "@/components/navamsa/NavamsaChartSVG";
import NavamsaHouseInspector from "@/components/navamsa/NavamsaHouseInspector";
import NavamsaThemeSelector from "@/components/navamsa/NavamsaThemeSelector";
import {
  NavamsaThemeKey,
  NAVAMSA_THEMES,
  NAVAMSA_PRESETS,
  NavamsaChartPreset,
  BHAVA_TITLES,
  ZODIAC_SIGNS,
} from "@/components/navamsa/navamsaData";
import {
  Download,
  Sparkles,
  Sliders,
  Layers,
  Eye,
  EyeOff,
  Check,
  Compass,
  FileImage,
  Copy,
  LayoutGrid,
  Maximize2,
  Columns,
  Crown,
  Heart,
  BookOpen,
  Info,
  Share2,
} from "lucide-react";

type ViewMode = "studio" | "gallery" | "dual_d1_d9";

export default function NavamsaStudio() {
  const [layout, setLayout] = useState<ChartLayout>("diamond");
  const [currentTheme, setCurrentTheme] = useState<NavamsaThemeKey>("the_astrael");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("krishna_mystic");
  const [viewMode, setViewMode] = useState<ViewMode>("studio");

  // Selection states
  const [activeHouse, setActiveHouse] = useState<number | null>(1);
  const [activePlanet, setActivePlanet] = useState<string | null>(null);

  // Customization Toggles
  const [organicStrokes, setOrganicStrokes] = useState(true);
  const [grainIntensity, setGrainIntensity] = useState<"none" | "subtle" | "heavy">("heavy");
  const [showGhostLines, setShowGhostLines] = useState(true);
  const [showGlyphs, setShowGlyphs] = useState(true);
  const [showDegrees, setShowDegrees] = useState(true);
  const [showBhavaNames, setShowBhavaNames] = useState(true);
  const [showKendraShading, setShowKendraShading] = useState(true);
  const [showAspectRays, setShowAspectRays] = useState(true);
  const [showMandala, setShowMandala] = useState(true);
  const [showVargottamaGlow, setShowVargottamaGlow] = useState(true);

  // UI feedback
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const preset = NAVAMSA_PRESETS.find((p) => p.id === selectedPresetId) || NAVAMSA_PRESETS[0];
  const theme = NAVAMSA_THEMES[currentTheme];
  const isDark = currentTheme !== "kashi_archival" && currentTheme !== "modern_alabaster";

  // ── High-Res SVG Export ──
  const downloadSVG = async (svgId = "navamsa-svg-chart") => {
    const svgEl = document.getElementById(svgId);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement("a");
    downloadLink.href = svgUrl;
    downloadLink.download = `the-astrael-navamsa-chart-${currentTheme}-${preset.id}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(svgUrl);
  };

  // ── Ultra-HD 4K PNG Export ──
  const downloadPNG = async (svgId = "navamsa-svg-chart") => {
    const svgEl = document.getElementById(svgId) as unknown as SVGSVGElement | null;
    if (!svgEl) return;
    setExporting(true);

    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) { setExporting(false); return; }
    const canvas = document.createElement("canvas");
    const scale = 3.5; // High resolution 2100x2100
    canvas.width = 600 * scale;
    canvas.height = 600 * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setExporting(false);
      return;
    }

    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `the-astrael-navamsa-4K-${currentTheme}-${preset.id}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      setExporting(false);
    };
    img.src = url;
  };

  // ── Copy SVG Code ──
  const copySVGCode = (svgId = "navamsa-svg-chart") => {
    const svgEl = document.getElementById(svgId);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    navigator.clipboard.writeText(svgData).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const isAstrael = currentTheme === "the_astrael";

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative ${
        isAstrael
          ? "bg-[#253120] text-stone-100"
          : isDark
          ? "bg-[#090A10] text-stone-100"
          : "bg-[#F7F5EE] text-stone-900"
      }`}
      style={
        isAstrael
          ? {
              backgroundImage:
                "radial-gradient(circle at 50% 10%, rgba(222, 117, 56, 0.45) 0%, rgba(164, 92, 48, 0.24) 28%, rgba(63, 77, 55, 0.25) 55%, rgba(37, 49, 32, 0.95) 85%), #253120",
            }
          : undefined
      }
    >
      <Navbar />

      <main className="pt-24 pb-24 px-4 sm:px-6 md:px-10 max-w-[1440px] mx-auto">
        {/* Top Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 mb-8 border-b border-stone-200/50 dark:border-stone-800/80">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase font-bold px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {isAstrael ? "THE ASTRAEL · ATELIER EDITION" : "The Astrael Vedic Studio"}
              </span>
              <span className="font-mono text-[11px] text-stone-400">
                Harmonic D-9 · Organic Hand-Drafted Geometry
              </span>
            </div>
            
            {isAstrael ? (
              <div>
                <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-light tracking-tight leading-[1.1]">
                  The Navamsa <span className="italic font-normal text-[#FFA96B]">studio.</span>
                </h1>
                <p className="mt-3 text-stone-300 text-sm md:text-base font-light max-w-2xl leading-relaxed">
                  Explore sample Vedic birth charts, trace a planet through its ninth division,
                  and choose a layout for your chart.
                </p>
              </div>
            ) : (
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight">
                  Navamsa Chart Designs
                </h1>
                <p className="mt-2 text-stone-500 dark:text-stone-400 text-sm md:text-base font-light max-w-2xl leading-relaxed">
                  Explore authentic Vedic North Indian diamond geometry reimagined across luxury
                  editorial designs — highlighting Vargottama planets, Jaimini Karakas, and marriage dharma.
                </p>
              </div>
            )}
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-900/60 shrink-0">
            <button
              onClick={() => setViewMode("studio")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono tracking-wider uppercase transition-all ${
                viewMode === "studio"
                  ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow font-semibold"
                  : "text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Studio View</span>
            </button>

            <button
              onClick={() => setViewMode("gallery")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono tracking-wider uppercase transition-all ${
                viewMode === "gallery"
                  ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow font-semibold"
                  : "text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>5 Designs Gallery</span>
            </button>

            <button
              onClick={() => setViewMode("dual_d1_d9")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono tracking-wider uppercase transition-all ${
                viewMode === "dual_d1_d9"
                  ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow font-semibold"
                  : "text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>D1 vs D9 Dual</span>
            </button>
          </div>
        </div>

        <div className="mb-4"><ChartLayoutPicker value={layout} onChange={setLayout} /></div>

        {/* Preset Selector Bar */}
        <div className="mb-8 p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-wider text-stone-400 shrink-0">
              Archetype Preset:
            </span>
            <div className="flex flex-wrap gap-2">
              {NAVAMSA_PRESETS.map((p) => {
                const isSelected = p.id === selectedPresetId;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPresetId(p.id);
                      setActivePlanet(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      isSelected
                        ? "bg-amber-500 text-stone-950 font-semibold shadow"
                        : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700"
                    }`}
                  >
                    {p.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-xs font-mono text-stone-400 flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-amber-500" />
            <span>{preset.birthSummary}</span>
          </div>
        </div>

        {/* ── Mode 1: Studio View ── */}
        {viewMode === "studio" && (
          <div className="space-y-8">
            {/* Theme Selector Strip */}
            <NavamsaThemeSelector
              currentTheme={currentTheme}
              onSelectTheme={setCurrentTheme}
            />

            {/* Main Interactive Workspace (2 Columns) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Centerpiece Navamsa Chart SVG */}
              <div className="lg:col-span-7 flex flex-col items-center">
                <div
                  className="w-full max-w-[620px] p-6 rounded-2xl border transition-all duration-300 flex flex-col items-center shadow-2xl relative"
                  style={{
                    backgroundColor: theme.palette.cardBg,
                    borderColor: theme.palette.cardBorder,
                  }}
                >
                  {/* Subtle Badge Above Chart */}
                  <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-stone-200/40 dark:border-stone-800/60">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-500 block">
                        डी-९ नवमांश चक्र · Navamsa D9
                      </span>
                      <h3 className="font-serif text-lg font-medium">{preset.title}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] px-2.5 py-1 rounded border border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-300">
                        {theme.name}
                      </span>
                    </div>
                  </div>

                  {/* Master SVG Chart Component */}
                  <div className="w-full flex justify-center py-2">
                    <NavamsaChartSVG layout={layout}
                      id="navamsa-svg-chart"
                      preset={preset}
                      themeKey={currentTheme}
                      activeHouse={activeHouse}
                      activePlanet={activePlanet}
                      onSelectHouse={setActiveHouse}
                      onSelectPlanet={setActivePlanet}
                      showGlyphs={showGlyphs}
                      showDegrees={showDegrees}
                      showBhavaNames={showBhavaNames}
                      showKendraTrikonaShading={showKendraShading}
                      showAspectRays={showAspectRays}
                      showMandala={showMandala}
                      showVargottamaGlow={showVargottamaGlow}
                      organicStrokes={organicStrokes}
                      grainIntensity={grainIntensity}
                      showGhostLines={showGhostLines}
                      size={540}
                    />
                  </div>

                  {/* Chart Footnote / Hints */}
                  <div className="w-full mt-4 pt-3 flex flex-wrap items-center justify-between text-[11px] font-mono text-stone-400 border-t border-stone-200/40 dark:border-stone-800/60">
                    <div className="flex items-center gap-3">
                      <span>▲ Exalted</span>
                      <span>◈ Vargottama</span>
                      <span>★ Pushkara</span>
                      <span>℞ Retrograde</span>
                    </div>
                    <span>Tap any house or graha to inspect</span>
                  </div>
                </div>

                {/* Export & Actions Toolbar */}
                <div className="w-full max-w-[620px] mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadSVG("navamsa-svg-chart")}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 transition"
                      title="Download Crisp Scalable Vector Graphic"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export SVG</span>
                    </button>

                    <button
                      onClick={() => downloadPNG("navamsa-svg-chart")}
                      disabled={exporting}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider bg-amber-500 text-stone-950 hover:bg-amber-400 font-semibold transition disabled:opacity-50"
                      title="Render and Download Ultra-HD 4K Raster Image"
                    >
                      <FileImage className="w-3.5 h-3.5" />
                      <span>{exporting ? "Rendering 4K..." : "Export 4K PNG"}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => copySVGCode("navamsa-svg-chart")}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
                    title="Copy full SVG markup to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-500 font-semibold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy SVG Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: House Inspector HUD & Customizer Controls */}
              <div className="lg:col-span-5 space-y-6">
                {/* House & Planet Dossier HUD */}
                <NavamsaHouseInspector
                  preset={preset}
                  themeKey={currentTheme}
                  activeHouse={activeHouse}
                  activePlanet={activePlanet}
                  onSelectHouse={setActiveHouse}
                  onSelectPlanet={setActivePlanet}
                />

                {/* Display & Astrological Toggles */}
                <div
                  className={`p-5 rounded-xl border ${
                    isDark
                      ? "bg-[#10121C]/80 border-stone-800"
                      : "bg-white/90 border-stone-200"
                  }`}
                >
                  <div className="flex items-center gap-2 pb-3 mb-3 border-b border-stone-200 dark:border-stone-800">
                    <Sliders className="w-4 h-4 text-amber-500" />
                    <h4 className="font-serif font-medium text-base">
                      Chart Display Options
                    </h4>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-3">
                      <div>
                        <p className="text-xs font-mono font-semibold text-amber-400">
                          Organic Hand-Drawn Strokes
                        </p>
                        <p className="text-[11px] text-stone-300 font-light">
                          Natural hand-drafted lines with ink tooth &amp; slight curve (no AI straight lines)
                        </p>
                      </div>
                      <button
                        onClick={() => setOrganicStrokes(!organicStrokes)}
                        className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                          organicStrokes ? "bg-amber-500 justify-end" : "bg-stone-700 justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-md transform transition" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-stone-200 dark:border-stone-800 mb-3">
                      <div>
                        <p className="text-xs font-mono font-medium">Analog Film Grain</p>
                        <p className="text-[11px] text-stone-400 font-light">
                          Tactile textured grain overlay from Astrael palette
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-stone-200 dark:bg-stone-800 p-0.5 rounded-lg text-[10px] font-mono">
                        {(["none", "subtle", "heavy"] as const).map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setGrainIntensity(lvl)}
                            className={`px-2 py-0.5 rounded uppercase ${
                              grainIntensity === lvl
                                ? "bg-amber-500 text-stone-950 font-bold shadow"
                                : "text-stone-400 hover:text-stone-200"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800/60 cursor-pointer transition mb-1"
                      onClick={() => setShowGhostLines(!showGhostLines)}>
                      <div>
                        <p className="text-xs font-mono font-medium">Artisanal Ghost Guidelines</p>
                        <p className="text-[11px] text-stone-400 font-light">
                          Faint secondary drafting marks from hand sketches
                        </p>
                      </div>
                      <span
                        className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                          showGhostLines ? "bg-amber-500 justify-end" : "bg-stone-300 dark:bg-stone-700 justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-md transform transition" />
                      </span>
                    </div>

                    {[
                      {
                        label: "Monoline Planet Glyphs",
                        sub: "Astronomical symbol vs 2-letter abbreviation",
                        val: showGlyphs,
                        set: setShowGlyphs,
                      },
                      {
                        label: "Degree & Retrograde Tags",
                        sub: "Show exact degree values in houses",
                        val: showDegrees,
                        set: setShowDegrees,
                      },
                      {
                        label: "Bhava Sanskrit Titles",
                        sub: "Display H1-H12 and Lagna tags",
                        val: showBhavaNames,
                        set: setShowBhavaNames,
                      },
                      {
                        label: "Kendra & Trikona Sacred Shading",
                        sub: "Gentle luminescence on Vishnu & Lakshmi houses",
                        val: showKendraShading,
                        set: setShowKendraShading,
                      },
                      {
                        label: "Drishti Aspect Ray Beams",
                        sub: "Show Vedic aspect trajectories when graha is selected",
                        val: showAspectRays,
                        set: setShowAspectRays,
                      },
                      {
                        label: "Central Yantra Lotus Watermark",
                        sub: "Sacred 12-petaled cosmic geometry watermark",
                        val: showMandala,
                        set: setShowMandala,
                      },
                      {
                        label: "Vargottama Aura Rings",
                        sub: "Highlight planets in same sign across D1 & D9",
                        val: showVargottamaGlow,
                        set: setShowVargottamaGlow,
                      },
                    ].map((opt) => (
                      <div
                        key={opt.label}
                        onClick={() => opt.set(!opt.val)}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800/60 cursor-pointer transition"
                      >
                        <div>
                          <p className="text-xs font-mono font-medium">{opt.label}</p>
                          <p className="text-[11px] text-stone-400 font-light">{opt.sub}</p>
                        </div>
                        <span
                          className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                            opt.val ? "bg-amber-500 justify-end" : "bg-stone-300 dark:bg-stone-700 justify-start"
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full bg-white shadow-md transform transition" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preset Astrological Key Highlights */}
                <div
                  className={`p-5 rounded-xl border ${
                    isDark
                      ? "bg-[#10121C]/80 border-stone-800"
                      : "bg-white/90 border-stone-200"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <h4 className="font-serif font-medium text-base">
                      Navamsa Blueprint Highlights
                    </h4>
                  </div>
                  <ul className="space-y-2 text-xs font-light text-stone-300 dark:text-stone-300 text-stone-600 leading-relaxed">
                    {preset.keyHighlights.map((hl, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-500 font-mono text-sm leading-none mt-0.5">•</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Mode 2: 5 Designs Gallery (Side-by-side comparison) ── */}
        {viewMode === "gallery" && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/40 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-medium">
                  Five Aesthetics of the Same Navamsa Chart
                </h3>
                <p className="text-xs text-stone-400 font-light mt-0.5">
                  Rendering preset "{preset.title}" across each bespoke The Astrael design style.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadPNG("gallery-chart-imperial_obsidian")}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono uppercase bg-amber-500 text-stone-950 font-semibold hover:bg-amber-400 transition"
                >
                  Export All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {(Object.keys(NAVAMSA_THEMES) as NavamsaThemeKey[]).map((tKey) => {
                const tObj = NAVAMSA_THEMES[tKey];
                const tIsDark = tKey !== "kashi_archival" && tKey !== "modern_alabaster";

                return (
                  <div
                    key={tKey}
                    className="p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between shadow-xl"
                    style={{
                      backgroundColor: tObj.palette.cardBg,
                      borderColor: tObj.palette.cardBorder,
                      color: tIsDark ? "#F8F6F0" : "#1F1C18",
                    }}
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-300/30 dark:border-stone-800/60">
                        <div>
                          <span className="font-mono text-[9px] uppercase tracking-widest text-amber-500">
                            {tObj.era}
                          </span>
                          <h4 className="font-serif text-lg font-medium">{tObj.name}</h4>
                        </div>
                        <button
                          onClick={() => {
                            setCurrentTheme(tKey);
                            setViewMode("studio");
                          }}
                          className="px-2.5 py-1 rounded text-[11px] font-mono border border-stone-300 dark:border-stone-700 hover:bg-amber-500 hover:text-stone-950 hover:border-amber-500 transition"
                        >
                          Open in Studio
                        </button>
                      </div>

                      {/* SVG Chart Preview */}
                      <div className="flex justify-center py-2">
                        <NavamsaChartSVG layout={layout}
                          id={`gallery-chart-${tKey}`}
                          preset={preset}
                          themeKey={tKey}
                          activeHouse={activeHouse}
                          activePlanet={activePlanet}
                          onSelectHouse={setActiveHouse}
                          onSelectPlanet={setActivePlanet}
                          showGlyphs={showGlyphs}
                          showDegrees={showDegrees}
                          showBhavaNames={showBhavaNames}
                          showKendraTrikonaShading={showKendraShading}
                          showAspectRays={false}
                          showMandala={true}
                          showVargottamaGlow={true}
                          organicStrokes={tKey === "the_astrael" ? true : organicStrokes}
                          grainIntensity={tKey === "the_astrael" ? "heavy" : grainIntensity}
                          showGhostLines={showGhostLines}
                          size={380}
                        />
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-200/40 dark:border-stone-800/60 flex items-center justify-between">
                      <p className="text-[11.5px] font-light text-stone-400 line-clamp-1">
                        {tObj.tagline}
                      </p>
                      <button
                        onClick={() => downloadPNG(`gallery-chart-${tKey}`)}
                        className="text-stone-400 hover:text-amber-500 transition p-1"
                        title="Export 4K PNG of this design"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Mode 3: D1 (Rashi) vs D9 (Navamsa) Synchronized Dual View ── */}
        {viewMode === "dual_d1_d9" && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/40">
              <h3 className="font-serif text-xl font-medium">
                The Sacred Complement: Rashi (D1) & Navamsa (D9)
              </h3>
              <p className="text-xs text-stone-400 font-light mt-1 max-w-3xl leading-relaxed">
                In classical Jyotish, D1 represents the tree (outer worldly manifestation), while D9
                represents the fruit (inner soul strength, marital harmony, and destiny after age 28).
                Planets in identical signs are <strong>Vargottama</strong> and act with sovereign power.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Left: D1 Rashi Chart Representation */}
              <div
                className="p-6 rounded-2xl border transition-all duration-300 shadow-xl"
                style={{
                  backgroundColor: theme.palette.cardBg,
                  borderColor: theme.palette.cardBorder,
                }}
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200/40 dark:border-stone-800/60">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-500 block">
                      डी-१ राशि चक्र · Birth Kundli
                    </span>
                    <h4 className="font-serif text-lg font-medium">Physical World & Body (D1)</h4>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded border border-stone-300 dark:border-stone-700 text-stone-400">
                    Lagna: {ZODIAC_SIGNS[preset.d1AscendantSignId]?.name}
                  </span>
                </div>

                {/* D1 SVG Representation */}
                <div className="flex justify-center py-2">
                  <NavamsaChartSVG layout={layout}
                    id="d1-dual-chart"
                    preset={{
                      ...preset,
                      d9AscendantSignId: preset.d1AscendantSignId,
                      planets: preset.planets.map((p) => {
                        const d1House =
                          (((p.rashiSignId - preset.d1AscendantSignId + 12) % 12) + 1);
                        return {
                          ...p,
                          navamsaHouse: d1House,
                          navamsaSignId: p.rashiSignId,
                        };
                      }),
                    }}
                    themeKey={currentTheme}
                    activeHouse={activeHouse}
                    activePlanet={activePlanet}
                    onSelectHouse={setActiveHouse}
                    onSelectPlanet={setActivePlanet}
                    showGlyphs={showGlyphs}
                    showDegrees={showDegrees}
                    showBhavaNames={showBhavaNames}
                    showKendraTrikonaShading={showKendraShading}
                    showAspectRays={false}
                    showMandala={showMandala}
                    showVargottamaGlow={showVargottamaGlow}
                    organicStrokes={organicStrokes}
                    grainIntensity={grainIntensity}
                    showGhostLines={showGhostLines}
                    size={460}
                  />
                </div>
              </div>

              {/* Right: D9 Navamsa Chart */}
              <div
                className="p-6 rounded-2xl border transition-all duration-300 shadow-xl"
                style={{
                  backgroundColor: theme.palette.cardBg,
                  borderColor: theme.palette.cardBorder,
                }}
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200/40 dark:border-stone-800/60">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-purple-400 block">
                      डी-९ नवमांश चक्र · Soul Harmonic
                    </span>
                    <h4 className="font-serif text-lg font-medium">Inner Essence & Fruit (D9)</h4>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded border border-stone-300 dark:border-stone-700 text-stone-400">
                    Navamsa Lagna: {ZODIAC_SIGNS[preset.d9AscendantSignId]?.name}
                  </span>
                </div>

                {/* D9 SVG Representation */}
                <div className="flex justify-center py-2">
                  <NavamsaChartSVG layout={layout}
                    id="d9-dual-chart"
                    preset={preset}
                    themeKey={currentTheme}
                    activeHouse={activeHouse}
                    activePlanet={activePlanet}
                    onSelectHouse={setActiveHouse}
                    onSelectPlanet={setActivePlanet}
                    showGlyphs={showGlyphs}
                    showDegrees={showDegrees}
                    showBhavaNames={showBhavaNames}
                    showKendraTrikonaShading={showKendraShading}
                    showAspectRays={showAspectRays}
                    showMandala={showMandala}
                    showVargottamaGlow={showVargottamaGlow}
                    organicStrokes={organicStrokes}
                    grainIntensity={grainIntensity}
                    showGhostLines={showGhostLines}
                    size={460}
                  />
                </div>
              </div>
            </div>

            {/* Vargottama Bridge Table */}
            <div
              className={`p-6 rounded-xl border ${
                isDark ? "bg-[#10121C]/80 border-stone-800" : "bg-white/90 border-stone-200"
              }`}
            >
              <div className="flex items-center gap-2 mb-4">
                <Crown className="w-4 h-4 text-amber-500" />
                <h4 className="font-serif text-lg font-medium">
                  Vargottama & Dignity Shifts from D1 to D9
                </h4>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400">
                      <th className="py-2.5">Graha</th>
                      <th className="py-2.5">D1 Rashi Sign</th>
                      <th className="py-2.5">D9 Navamsa Sign</th>
                      <th className="py-2.5">Vargottama Status</th>
                      <th className="py-2.5">Navamsa Dignity</th>
                      <th className="py-2.5">Jaimini Karaka</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60">
                    {preset.planets.map((pl) => (
                      <tr key={pl.name} className="hover:bg-stone-50 dark:hover:bg-stone-800/40">
                        <td className="py-2.5 font-semibold flex items-center gap-1.5">
                          <span>{pl.symbol}</span>
                          <span>{pl.name}</span>
                        </td>
                        <td className="py-2.5 text-stone-300 dark:text-stone-300 text-stone-600">
                          {ZODIAC_SIGNS[pl.rashiSignId]?.name} ({pl.rashiDegree.toFixed(1)}°)
                        </td>
                        <td className="py-2.5 text-stone-300 dark:text-stone-300 text-stone-600">
                          {ZODIAC_SIGNS[pl.navamsaSignId]?.name} (H{pl.navamsaHouse})
                        </td>
                        <td className="py-2.5">
                          {pl.isVargottama ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold">
                              ◈ Vargottama
                            </span>
                          ) : (
                            <span className="text-stone-500">—</span>
                          )}
                        </td>
                        <td className="py-2.5">
                          <span className={pl.dignity === "exalted" ? "text-emerald-400 font-bold" : ""}>
                            {pl.dignityLabel}
                          </span>
                        </td>
                        <td className="py-2.5 text-stone-400">
                          {pl.karakaTitle || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Editorial Astrology Education Section ── */}
        <div className="mt-16 pt-12 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3">
              <Compass className="w-4 h-4" />
            </div>
            <h4 className="font-serif text-lg font-medium mb-2">
              North Indian Kundli Geometry
            </h4>
            <p className="text-xs text-stone-400 font-light leading-relaxed">
              In the diamond view, the twelve houses keep their places as the signs change with the ascendant. The outer square represents Earthly manifestation, the central
              four diamonds represent the Kendra pillars of life (Vishnu Sthanas), and the four corners
              hold the triangles of Dharma, Moksha, and desire.
            </p>
          </div>

          <div>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
              <Heart className="w-4 h-4" />
            </div>
            <h4 className="font-serif text-lg font-medium mb-2">
              The Navamsa (D9) as Soul & Spouse
            </h4>
            <p className="text-xs text-stone-400 font-light leading-relaxed">
              Dividing each zodiac sign into 9 harmonic parts of 3°20' each (108 total in the zodiac),
              the Navamsa chart reveals what endures after youthful struggles dissolve. It governs the
              second half of life, the spiritual destiny, and reveals the true temperament and spiritual
              bond of your marriage partner.
            </p>
          </div>

          <div>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <Crown className="w-4 h-4" />
            </div>
            <h4 className="font-serif text-lg font-medium mb-2">
              Vargottama & Pushkara Navamsa
            </h4>
            <p className="text-xs text-stone-400 font-light leading-relaxed">
              When a planet occupies the same sign in both D1 and D9, it achieves <em>Vargottama</em>
              status, acting with the resilience and nobility of an exalted planet. Similarly, planets
              situated in <em>Pushkara Navamsa</em> degrees are nourished by supreme cosmic grace, providing
              healing even in challenging houses.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

