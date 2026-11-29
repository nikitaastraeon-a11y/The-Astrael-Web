import { useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2 } from "lucide-react";
import { ChartLayoutPicker, type ChartLayout } from "@/components/vedic/ChartLayout";
import Navbar from "@/components/Navbar";
import ZodiacPosterArt, { type ZodiacPosterConfig } from "@/components/zodiacposter/ZodiacPoster";
import { ZODIAC_THEMES, NAME_FONTS, type NameFontId } from "@/lib/zodiacposter/themes";
import { CITIES } from "@/lib/birthsky/cities";
import { SIGNS } from "@/lib/birthsky/zodiac";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";

const DEFAULT_CITY = CITIES.find((c) => c.label === "New York, USA") ?? CITIES[0];

function sectionTitle(text: string) {
  return (
    <h3 className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted-foreground mb-3">
      {text}
    </h3>
  );
}

export default function ZodiacPoster() {
  const svgRef = useRef<SVGSVGElement>(null);

  const [name, setName] = useState("Hayley");
  const [dateStr, setDateStr] = useState("1991-04-11");
  const [timeStr, setTimeStr] = useState("09:30");
  const [cityLabel, setCityLabel] = useState(DEFAULT_CITY.label);
  const [lat, setLat] = useState(DEFAULT_CITY.lat);
  const [lon, setLon] = useState(DEFAULT_CITY.lon);
  const [utcOffset, setUtcOffset] = useState(DEFAULT_CITY.utc);
  const [place, setPlace] = useState("NY, USA");

  const [themeId, setThemeId] = useState("dayandnight");
  const [font, setFont] = useState<NameFontId>("script");
  const [chartLayout, setChartLayout] = useState<ChartLayout>("circular");
  const [figureSign, setFigureSign] = useState("auto");
  const [anchorRising, setAnchorRising] = useState(true);
  const [showAspectLines, setShowAspectLines] = useState(true);
  const [showDegreeTicks, setShowDegreeTicks] = useState(true);
  const [showFigure, setShowFigure] = useState(true);
  const [showBigThree, setShowBigThree] = useState(true);
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

  const date = useMemo(() => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = timeStr.split(":").map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - utcOffset * 3600000);
  }, [dateStr, timeStr, utcOffset]);

  const config: ZodiacPosterConfig = {
    name,
    date,
    lat,
    lon,
    place,
    chartLayout,
    figureSign,
    themeId,
    font,
    anchorRising,
    showAspectLines,
    showDegreeTicks,
    showFigure,
    showBigThree,
  };

  const pickCity = (label: string) => {
    setCityLabel(label);
    const c = CITIES.find((c) => c.label === label);
    if (c) {
      setLat(c.lat);
      setLon(c.lon);
      setUtcOffset(c.utc);
      setPlace(c.label);
    }
  };

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const base = `zodiac-portrait-${themeId}`;
      if (kind === "png") await downloadPng(svgRef.current, `${base}.png`);
      else await downloadPdf(svgRef.current, `${base}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40";
  const toggleCls =
    "flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors";

  const toggles: { label: string; hint: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: "Constellation figure", hint: "The big gold line-art of the sign", value: showFigure, set: setShowFigure },
    { label: "Aspect lines", hint: "The web of real planetary aspects", value: showAspectLines, set: setShowAspectLines },
    { label: "Degree ticks", hint: "Fine 5° graduations inside the ring", value: showDegreeTicks, set: setShowDegreeTicks },
    { label: "Rising sign at the left", hint: "Rotate the wheel so the Ascendant sits on the horizon", value: anchorRising, set: setAnchorRising },
    { label: "Sun · Moon · Rising line", hint: "The big three, small print in the corner", value: showBigThree, set: setShowBigThree },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        <div className="text-center mb-12">
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-4">
            The Astrael Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium">Zodiac Portrait</h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Frame your sidereal birth chart in ink and starlight. Choose a chart layout, palette and constellation for your print.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-10 items-start">
          {/* preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
          >
            <div className="rounded-lg overflow-hidden border border-border shadow-2xl max-w-[560px] mx-auto">
              <ProtectedArt><ZodiacPosterArt ref={svgRef} config={config} className="w-full h-auto" /></ProtectedArt>
            </div>
            <p className="text-center font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-4">
              Live preview · real planetary positions · rendered in your browser
            </p>
          </motion.div>

          {/* controls */}
          <div className="space-y-8">
            <section>
              {sectionTitle("Birth moment")}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs text-muted-foreground">Name on the poster</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className={inputCls} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Date</span>
                    <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Local time</span>
                    <input type="time" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className={inputCls} />
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Birth city</span>
                  <select value={cityLabel} onChange={(e) => pickCity(e.target.value)} className={inputCls}>
                    {CITIES.map((c) => (
                      <option key={c.label} value={c.label}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Lat</span>
                    <input type="number" step="0.0001" value={lat} onChange={(e) => setLat(Number(e.target.value))} className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Lon</span>
                    <input type="number" step="0.0001" value={lon} onChange={(e) => setLon(Number(e.target.value))} className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted-foreground">UTC offset</span>
                    <input type="number" step="0.25" value={utcOffset} onChange={(e) => setUtcOffset(Number(e.target.value))} className={inputCls} />
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Place line on the poster</span>
                  <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={34} className={inputCls} />
                </label>
              </div>
            </section>

            <section>
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-3">
                {ZODIAC_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      themeId === t.id ? "border-foreground shadow-md" : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <div
                      className="h-12 rounded-md mb-2"
                      style={{ background: `linear-gradient(90deg, ${t.night.bg} 50%, ${t.day.bg} 50%)` }}
                    />
                    <div className="text-sm font-medium">{t.name}</div>
                    <div className="text-[11px] text-muted-foreground leading-snug mt-0.5">{t.tagline}</div>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-6"><ChartLayoutPicker value={chartLayout} onChange={setChartLayout} /></div>
              {sectionTitle("The figure")}
              <label className="block">
                <span className="text-xs text-muted-foreground">Constellation artwork</span>
                <select value={figureSign} onChange={(e) => setFigureSign(e.target.value)} className={inputCls}>
                  <option value="auto">Auto · the Sun sign</option>
                  {SIGNS.map((s) => (
                    <option key={s.name} value={s.name.toLowerCase()}>{s.name}</option>
                  ))}
                </select>
              </label>
            </section>

            <section>
              {sectionTitle("Name lettering")}
              <div className="grid grid-cols-3 gap-2">
                {NAME_FONTS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFont(f.id)}
                    className={`rounded-md border px-1 py-2 transition-all ${
                      font === f.id ? "border-foreground shadow-sm" : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <span style={{ fontFamily: f.css }} className="block text-base leading-none">Aa</span>
                    <span className="block text-[10px] text-muted-foreground mt-1">{f.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section>
              {sectionTitle("Detail layers")}
              <div className="space-y-2">
                {toggles.map((t) => (
                  <label key={t.label} className={toggleCls}>
                    <span>
                      <span className="block text-sm">{t.label}</span>
                      <span className="block text-[11px] text-muted-foreground">{t.hint}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={t.value}
                      onChange={(e) => t.set(e.target.checked)}
                      className="h-4 w-4 accent-current shrink-0"
                    />
                  </label>
                ))}
              </div>
            </section>

            <section className="pt-2 space-y-3">
              <button
                onClick={() => doExport("png")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster PNG · 3000 px
              </button>
              <button
                onClick={() => doExport("pdf")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-border py-3 text-sm hover:border-foreground/50 transition-colors disabled:opacity-50"
              >
                {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Print ready PDF · 45 × 60 cm
              </button>
              <p className="text-center text-[11px] text-muted-foreground">
                Rendered in your browser. Nothing is uploaded anywhere.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
