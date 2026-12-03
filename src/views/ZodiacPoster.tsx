"use client";
import { useAuth } from "@/contexts/AuthContext";
import { studioBirth } from "@/lib/studioBirth";
import { useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2 } from "lucide-react";
import { ChartLayoutPicker, type ChartLayout } from "@/components/vedic/ChartLayout";
import ZodiacPosterArt, { type ZodiacPosterConfig } from "@/components/zodiacposter/ZodiacPoster";
import { ZODIAC_THEMES, NAME_FONTS, type NameFontId } from "@/lib/zodiacposter/themes";
import { CITIES } from "@/lib/birthsky/cities";
import { SIGNS } from "@/lib/birthsky/zodiac";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";

const DEFAULT_CITY = CITIES.find((c) => c.label === "New York, USA") ?? CITIES[0];

function sectionTitle(text: string) {
  return (
    <h2 className="al-panel-title">{text}</h2>
  );
}

export default function ZodiacPoster() {
  const { profile } = useAuth();
  const [savedBirth] = useState(() => studioBirth(profile?.birth));
  const svgRef = useRef<SVGSVGElement>(null);

  const [name, setName] = useState(profile?.full_name ?? "Hayley");
  const [dateStr, setDateStr] = useState(savedBirth?.date ?? "1991-04-11");
  const [timeStr, setTimeStr] = useState(savedBirth?.time ?? "09:30");
  const [cityLabel, setCityLabel] = useState(savedBirth?.city ?? DEFAULT_CITY.label);
  const [lat, setLat] = useState(savedBirth?.lat ?? DEFAULT_CITY.lat);
  const [lon, setLon] = useState(savedBirth?.lng ?? DEFAULT_CITY.lon);
  const [utcOffset, setUtcOffset] = useState(savedBirth?.utc ?? DEFAULT_CITY.utc);
  const [place, setPlace] = useState(savedBirth?.city ?? "NY, USA");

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
    if (savedBirth && label === savedBirth.city) {
      setLat(savedBirth.lat);
      setLon(savedBirth.lng);
      setUtcOffset(savedBirth.utc);
      setPlace(savedBirth.city);
      return;
    }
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

  const inputCls = "al-input";
  const toggleCls =
    "flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer";

  const toggles: { label: string; hint: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: "Constellation figure", hint: "The big gold line-art of the sign", value: showFigure, set: setShowFigure },
    { label: "Aspect lines", hint: "The web of real planetary aspects", value: showAspectLines, set: setShowAspectLines },
    { label: "Degree ticks", hint: "Fine 5° graduations inside the ring", value: showDegreeTicks, set: setShowDegreeTicks },
    { label: "Rising sign at the left", hint: "Rotate the wheel so the Ascendant sits on the horizon", value: anchorRising, set: setAnchorRising },
    { label: "Sun · Moon · Rising line", hint: "The big three, small print in the corner", value: showBigThree, set: setShowBigThree },
  ];

  return (
    <div className="al-studio">
      <main>
        <header className="al-studio-head">
          <p className="al-eyebrow">Zodiac poster</p>
          <h1>Zodiac portrait</h1>
          <p>
            Frame your sidereal birth chart in ink and starlight. Choose a chart layout, palette and constellation for your print.
          </p>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
          {/* preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24 min-w-0"
          >
            <div className="overflow-hidden border border-border max-w-[560px] mx-auto">
              <ProtectedArt><ZodiacPosterArt ref={svgRef} config={config} className="w-full h-auto" /></ProtectedArt>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              Live preview with real planetary positions
            </p>
          </motion.div>

          {/* controls */}
          <div className="min-w-0">
            <section className="al-panel">
              {sectionTitle("Birth moment")}
              <div className="space-y-4">
                <label className="block">
                  <span className="al-label mb-1.5">Name on the poster</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className={inputCls} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block min-w-0">
                    <span className="al-label mb-1.5">Date</span>
                    <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="al-label mb-1.5">Local time</span>
                    <input type="time" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className={inputCls} />
                  </label>
                </div>
                <label className="block">
                  <span className="al-label mb-1.5">Birth city</span>
                  <select value={cityLabel} onChange={(e) => pickCity(e.target.value)} className={inputCls}>
                    {savedBirth && !CITIES.some((city) => city.label === savedBirth.city) && <option value={savedBirth.city}>{savedBirth.city}</option>}
                    {CITIES.map((c) => (
                      <option key={c.label} value={c.label}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <label className="block min-w-0">
                    <span className="al-label mb-1.5">Latitude</span>
                    <input type="number" step="0.0001" value={lat} onChange={(e) => setLat(Number(e.target.value))} className={`${inputCls} al-num`} />
                  </label>
                  <label className="block">
                    <span className="al-label mb-1.5">Longitude</span>
                    <input type="number" step="0.0001" value={lon} onChange={(e) => setLon(Number(e.target.value))} className={`${inputCls} al-num`} />
                  </label>
                  <label className="block">
                    <span className="al-label mb-1.5">UTC offset</span>
                    <input type="number" step="0.25" value={utcOffset} onChange={(e) => setUtcOffset(Number(e.target.value))} className={`${inputCls} al-num`} />
                  </label>
                </div>
                <label className="block">
                  <span className="al-label mb-1.5">Place line on the poster</span>
                  <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={34} className={inputCls} />
                </label>
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-2.5">
                {ZODIAC_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={themeId === t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`flex flex-col text-left border bg-card p-2.5 transition-colors ${
                      themeId === t.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <div
                      className="h-12 mb-2"
                      style={{ background: `linear-gradient(90deg, ${t.night.bg} 50%, ${t.day.bg} 50%)` }}
                    />
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground leading-snug mt-0.5">{t.tagline}</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Chart and figure")}
              <div className="mb-4"><ChartLayoutPicker value={chartLayout} onChange={setChartLayout} /></div>
              <label className="block">
                <span className="al-label mb-1.5">Constellation artwork</span>
                <select value={figureSign} onChange={(e) => setFigureSign(e.target.value)} className={inputCls}>
                  <option value="auto">Auto · the Sun sign</option>
                  {SIGNS.map((s) => (
                    <option key={s.name} value={s.name.toLowerCase()}>{s.name}</option>
                  ))}
                </select>
              </label>
            </section>

            <section className="al-panel">
              {sectionTitle("Name lettering")}
              <div className="grid grid-cols-3 gap-2">
                {NAME_FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={font === f.id}
                    onClick={() => setFont(f.id)}
                    className={`border bg-card px-1 py-2 transition-colors ${
                      font === f.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <span style={{ fontFamily: f.css }} className="block text-base leading-none">Aa</span>
                    <span className="block text-[11px] text-muted-foreground mt-1">{f.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Detail layers")}
              <div className="border-t border-border">
                {toggles.map((t) => (
                  <label key={t.label} className={toggleCls}>
                    <span>
                      <span className="block text-sm font-medium">{t.label}</span>
                      <span className="block text-xs text-muted-foreground">{t.hint}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={t.value}
                      onChange={(e) => t.set(e.target.checked)}
                      className="h-4 w-4 accent-foreground shrink-0"
                    />
                  </label>
                ))}
              </div>
            </section>

            <section className="al-panel space-y-3">
              {sectionTitle("Take it home")}
              <button
                type="button"
                onClick={() => doExport("png")}
                disabled={exporting !== null}
                className="al-btn w-full"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster (PNG, 3000 px)
              </button>
              <button
                type="button"
                onClick={() => doExport("pdf")}
                disabled={exporting !== null}
                className="al-btn al-ghost w-full"
              >
                {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Print ready PDF (45 × 60 cm)
              </button>
              <p className="text-center text-xs text-muted-foreground">
                Rendered in your browser. Nothing is uploaded anywhere.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
