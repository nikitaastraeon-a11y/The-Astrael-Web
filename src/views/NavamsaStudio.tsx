"use client";
import { Link } from "@/lib/router";
import React, { useState, useRef } from "react";
import { unlockArtwork } from "@/lib/commerce";
import { ChartLayoutPicker, type ChartLayout } from "@/components/vedic/ChartLayout";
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
  const copySVGCode = async (svgId = "navamsa-svg-chart") => {
    const svgEl = document.getElementById(svgId);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    navigator.clipboard.writeText(svgData).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const VIEW_MODES: { key: ViewMode; label: string; icon: typeof Maximize2 }[] = [
    { key: "studio", label: "Studio", icon: Maximize2 },
    { key: "gallery", label: "Five designs", icon: LayoutGrid },
    { key: "dual_d1_d9", label: "D1 and D9 side by side", icon: Columns },
  ];

  const displayOptions = [
    { label: "Planet glyphs", sub: "Astronomical symbols instead of two-letter names", val: showGlyphs, set: setShowGlyphs },
    { label: "Degrees and retrograde marks", sub: "Exact degree values inside the houses", val: showDegrees, set: setShowDegrees },
    { label: "Bhava names", sub: "H1 to H12 and the Lagna tag", val: showBhavaNames, set: setShowBhavaNames },
    { label: "Kendra and trikona shading", sub: "A soft tint on the Vishnu and Lakshmi houses", val: showKendraShading, set: setShowKendraShading },
    { label: "Drishti aspect rays", sub: "Vedic aspect lines when a graha is selected", val: showAspectRays, set: setShowAspectRays },
    { label: "Lotus watermark", sub: "A twelve-petalled yantra behind the chart", val: showMandala, set: setShowMandala },
    { label: "Vargottama rings", sub: "Mark planets in the same sign in D1 and D9", val: showVargottamaGlow, set: setShowVargottamaGlow },
    { label: "Hand-drawn strokes", sub: "Natural ink lines with a slight curve", val: organicStrokes, set: setOrganicStrokes },
    { label: "Drafting guidelines", sub: "Faint secondary marks from the hand sketch", val: showGhostLines, set: setShowGhostLines },
  ];

  return (
    <main className="al-studio">
      <header className="al-studio-head">
        <p className="al-eyebrow">Navamsa · D9</p>
        <h1>The Navamsa studio</h1>
        <p>
          Explore example Vedic charts, trace a planet through its ninth division, and choose a
          layout. To see your own Navamsa, <Link className="al-link" to="/vedic-chart">create your birth chart</Link>.
        </p>
      </header>

      {/* View mode + chart layout */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div className="al-tabs !mb-0 !border-b-0" role="group" aria-label="View">
          {VIEW_MODES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className="al-tab inline-flex items-center gap-2"
              aria-pressed={viewMode === key}
              onClick={() => setViewMode(key)}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <ChartLayoutPicker value={layout} onChange={setLayout} />
      </div>

      {/* Sample chart picker */}
      <section className="al-panel mb-8">
        <h2>Example charts</h2>
        <div className="al-tabs !mb-0 !border-b-0" role="group" aria-label="Example charts">
          {NAVAMSA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="al-tab"
              aria-pressed={p.id === selectedPresetId}
              onClick={() => {
                setSelectedPresetId(p.id);
                setActivePlanet(null);
              }}
            >
              {p.title}
            </button>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Compass className="w-3.5 h-3.5 shrink-0 text-al-gold" aria-hidden />
          <span>{preset.birthSummary}</span>
        </p>
      </section>

      {/* ── Mode 1: Studio View ── */}
      {viewMode === "studio" && (
        <div className="space-y-8">
          <NavamsaThemeSelector currentTheme={currentTheme} onSelectTheme={setCurrentTheme} />

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] gap-6 items-start">
            {/* Chart */}
            <div className="min-w-0">
              <figure className="al-canvas flex-col !items-stretch gap-4">
                <figcaption className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-border">
                  <div>
                    <span className="al-label">Navamsa · D9</span>
                    <h2 className="text-xl font-extrabold tracking-tight mt-1">{preset.title}</h2>
                  </div>
                  <span className="al-badge">{theme.name}</span>
                </figcaption>

                <div className="flex justify-center">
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

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-3 border-t border-border text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>▲ Exalted</span>
                    <span>◈ Vargottama</span>
                    <span>★ Pushkara</span>
                    <span>℞ Retrograde</span>
                  </div>
                  <span>Tap any house or graha to inspect it</span>
                </div>
              </figure>

              {/* Export */}
              <div className="al-studio-actions !mt-4">
                <button
                  type="button"
                  onClick={() => downloadPNG("navamsa-svg-chart")}
                  disabled={exporting}
                  className="al-btn"
                  title="Render and download a high-resolution PNG"
                >
                  <FileImage className="w-4 h-4" aria-hidden />
                  <span>{exporting ? "Rendering…" : "Download 4K PNG"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadSVG("navamsa-svg-chart")}
                  className="al-btn al-ghost"
                  title="Download a scalable vector file"
                >
                  <Download className="w-4 h-4" aria-hidden />
                  <span>Download SVG</span>
                </button>
                <button
                  type="button"
                  onClick={() => copySVGCode("navamsa-svg-chart")}
                  className="al-link !inline-flex items-center gap-1.5 text-sm"
                  title="Copy the SVG markup to the clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
                  <span>{copied ? "Copied" : "Copy SVG code"}</span>
                </button>
              </div>
            </div>

            {/* Inspector + options */}
            <div className="min-w-0">
              <NavamsaHouseInspector
                preset={preset}
                themeKey={currentTheme}
                activeHouse={activeHouse}
                activePlanet={activePlanet}
                onSelectHouse={setActiveHouse}
                onSelectPlanet={setActivePlanet}
              />

              <section className="al-panel">
                <h2 className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5" aria-hidden />
                  Chart display options
                </h2>

                <div className="pb-3 mb-1 border-b border-border">
                  <p className="text-sm font-semibold">Film grain</p>
                  <p className="text-xs text-muted-foreground mb-2">A tactile grain over the artwork</p>
                  <div className="al-tabs !mb-0 !border-b-0" role="group" aria-label="Film grain">
                    {(["none", "subtle", "heavy"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className="al-tab capitalize"
                        aria-pressed={grainIntensity === lvl}
                        onClick={() => setGrainIntensity(lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  {displayOptions.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      role="switch"
                      aria-checked={opt.val}
                      onClick={() => opt.set(!opt.val)}
                      className="w-full flex items-center justify-between gap-4 py-2.5 text-left border-b border-border last:border-b-0"
                    >
                      <span>
                        <span className="block text-sm font-semibold">{opt.label}</span>
                        <span className="block text-xs text-muted-foreground">{opt.sub}</span>
                      </span>
                      <Switch on={opt.val} />
                    </button>
                  ))}
                </div>
              </section>

              <section className="al-panel">
                <h2 className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden />
                  Navamsa highlights
                </h2>
                <ul className="space-y-2 text-sm leading-relaxed">
                  {preset.keyHighlights.map((hl, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-al-gold leading-none mt-1" aria-hidden>•</span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ── Mode 2: Five designs gallery ── */}
      {viewMode === "gallery" && (
        <div className="space-y-6">
          <div className="al-panel !flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3>Five looks for the same chart</h3>
              <p className="text-sm text-muted-foreground">
                “{preset.title}” drawn in each of The Astrael’s design styles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadPNG("gallery-chart-imperial_obsidian")}
              className="al-btn al-sm shrink-0"
            >
              Export all
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {(Object.keys(NAVAMSA_THEMES) as NavamsaThemeKey[]).map((tKey) => {
              const tObj = NAVAMSA_THEMES[tKey];
              return (
                <article key={tKey} className="al-panel !mt-0 flex flex-col justify-between gap-4 min-w-0">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                    <div>
                      <span className="al-label">{tObj.era}</span>
                      <h3 className="!text-lg !mb-0 mt-1">{tObj.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTheme(tKey);
                        setViewMode("studio");
                      }}
                      className="al-btn al-ghost al-sm shrink-0"
                    >
                      Open in studio
                    </button>
                  </div>

                  <div className="flex justify-center">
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

                  <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground line-clamp-1">{tObj.tagline}</p>
                    <button
                      type="button"
                      onClick={() => downloadPNG(`gallery-chart-${tKey}`)}
                      className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                      title="Download a 4K PNG of this design"
                      aria-label={`Download ${tObj.name} as PNG`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Mode 3: D1 (Rashi) vs D9 (Navamsa) ── */}
      {viewMode === "dual_d1_d9" && (
        <div className="space-y-6">
          <div className="al-panel">
            <h3>Rashi (D1) and Navamsa (D9)</h3>
            <p className="text-sm text-muted-foreground max-w-3xl">
              In classical Jyotish, D1 is the tree (how life shows up in the world) and D9 is the fruit
              (inner strength, marriage and what ripens after about 28). A planet in the same sign in
              both is <strong className="text-foreground">Vargottama</strong> and acts with extra strength.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {[
              {
                id: "d1-dual-chart",
                label: "D1 · Birth chart",
                title: "Body and the outer world",
                badge: `Lagna: ${ZODIAC_SIGNS[preset.d1AscendantSignId]?.name}`,
                preset: {
                  ...preset,
                  d9AscendantSignId: preset.d1AscendantSignId,
                  planets: preset.planets.map((p) => {
                    const d1House = (((p.rashiSignId - preset.d1AscendantSignId + 12) % 12) + 1);
                    return { ...p, navamsaHouse: d1House, navamsaSignId: p.rashiSignId };
                  }),
                },
                rays: false,
              },
              {
                id: "d9-dual-chart",
                label: "D9 · Navamsa",
                title: "Inner nature and its fruit",
                badge: `Navamsa Lagna: ${ZODIAC_SIGNS[preset.d9AscendantSignId]?.name}`,
                preset,
                rays: showAspectRays,
              },
            ].map((c) => (
              <figure key={c.id} className="al-canvas flex-col !items-stretch gap-4">
                <figcaption className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-border">
                  <div>
                    <span className="al-label">{c.label}</span>
                    <h3 className="text-lg font-extrabold tracking-tight mt-1">{c.title}</h3>
                  </div>
                  <span className="al-badge">{c.badge}</span>
                </figcaption>
                <div className="flex justify-center">
                  <NavamsaChartSVG layout={layout}
                    id={c.id}
                    preset={c.preset}
                    themeKey={currentTheme}
                    activeHouse={activeHouse}
                    activePlanet={activePlanet}
                    onSelectHouse={setActiveHouse}
                    onSelectPlanet={setActivePlanet}
                    showGlyphs={showGlyphs}
                    showDegrees={showDegrees}
                    showBhavaNames={showBhavaNames}
                    showKendraTrikonaShading={showKendraShading}
                    showAspectRays={c.rays}
                    showMandala={showMandala}
                    showVargottamaGlow={showVargottamaGlow}
                    organicStrokes={organicStrokes}
                    grainIntensity={grainIntensity}
                    showGhostLines={showGhostLines}
                    size={460}
                  />
                </div>
              </figure>
            ))}
          </div>

          {/* Vargottama bridge table */}
          <section>
            <h2 className="text-2xl font-extrabold tracking-tight mb-4">From D1 to D9: Vargottama and dignity</h2>
            <div className="al-table-wrap">
              <table className="al-table">
                <thead>
                  <tr>
                    <th>Graha</th>
                    <th>D1 sign</th>
                    <th>D9 sign</th>
                    <th>Vargottama</th>
                    <th>Navamsa dignity</th>
                    <th>Jaimini karaka</th>
                  </tr>
                </thead>
                <tbody>
                  {preset.planets.map((pl) => (
                    <tr key={pl.name}>
                      <td className="font-semibold whitespace-nowrap">
                        <span className="mr-1.5" aria-hidden>{pl.symbol}</span>
                        {pl.name}
                      </td>
                      <td>
                        {ZODIAC_SIGNS[pl.rashiSignId]?.name} <span className="al-num text-muted-foreground">({pl.rashiDegree.toFixed(1)}°)</span>
                      </td>
                      <td>
                        {ZODIAC_SIGNS[pl.navamsaSignId]?.name} <span className="al-num text-muted-foreground">(H{pl.navamsaHouse})</span>
                      </td>
                      <td>
                        {pl.isVargottama ? <span className="al-badge">◈ Vargottama</span> : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className={pl.dignity === "exalted" ? "font-semibold" : ""}>{pl.dignityLabel}</td>
                      <td className="text-muted-foreground">{pl.karakaTitle || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ── About the Navamsa ── */}
      <section className="mt-16 pt-10 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            icon: Compass,
            title: "North Indian chart geometry",
            body: "In the diamond view, the twelve houses keep their places as the signs change with the ascendant. The outer square is the world of form, the four central diamonds are the kendra pillars of life (Vishnu sthanas), and the corner triangles hold dharma, moksha and desire.",
          },
          {
            icon: Heart,
            title: "The Navamsa as soul and spouse",
            body: "Each sign is divided into nine parts of 3°20' (108 in the whole zodiac). The Navamsa shows what endures once the struggles of youth fall away: the second half of life, spiritual direction, and the nature of the bond with a marriage partner.",
          },
          {
            icon: Crown,
            title: "Vargottama and Pushkara Navamsa",
            body: "A planet in the same sign in D1 and D9 is Vargottama and acts with the steadiness of an exalted planet. Planets in Pushkara Navamsa degrees are nourished and can bring healing even from difficult houses.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title}>
            <Icon className="w-5 h-5 text-al-gold mb-3" aria-hidden />
            <h3 className="text-lg font-extrabold tracking-tight mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

/** Square on/off switch in site tokens (no rounded pills outside buttons). */
function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex w-9 h-5 shrink-0 items-center border p-0.5 transition-colors ${
        on ? "justify-end border-foreground bg-foreground" : "justify-start border-border bg-background"
      }`}
    >
      <span className={`w-3.5 h-3.5 ${on ? "bg-background" : "bg-muted-foreground/50"}`} />
    </span>
  );
}
