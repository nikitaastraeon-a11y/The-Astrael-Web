"use client";
import { useAuth } from "@/contexts/AuthContext";
import { studioBirth } from "@/lib/studioBirth";
import { useEffect, useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin } from "lucide-react";
import SkyPoster, { type PosterConfig, type SkyData } from "@/components/birthsky/SkyPoster";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import { THEMES, FRAMES, TITLE_FONTS, type FrameId, type TitleFontId } from "@/lib/birthsky/themes";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";
import {
  type DateValue,
  type TimeValue,
  computeUtcDate,
  formatDatePoster,
  formatTimePoster,
  toISODateString,
  to24hTimeString,
  parseFlexibleDate,
  parseFlexibleTime,
} from "@/lib/birthsky/dateTime";

interface Layers {
  showConstellations: boolean;
  showConstNames: boolean;
  showGraticule: boolean;
  showPlanets: boolean;
  showPlanetNames: boolean;
  showMoon: boolean;
  showCardinals: boolean;
}

const LAYER_LABELS: { key: keyof Layers; label: string; hint: string }[] = [
  { key: "showConstellations", label: "Constellation lines", hint: "The figures joined star to star" },
  { key: "showConstNames", label: "Constellation & star names", hint: "Small labels on visible figures" },
  { key: "showGraticule", label: "Celestial grid", hint: "The curved coordinate mesh" },
  { key: "showPlanets", label: "Planets & luminaries", hint: "Where Sun, Moon and planets stood" },
  { key: "showPlanetNames", label: "Planet name labels", hint: "Text names below planet markers" },
  { key: "showMoon", label: "Moon phase mark", hint: "The exact lunar phase that night" },
  { key: "showCardinals", label: "Compass points", hint: "N E S W around the horizon" },
];

function sectionTitle(text: string) {
  return <h2 className="al-panel-title">{text}</h2>;
}

export default function BirthSky() {
  const { profile } = useAuth();
  const [savedBirth] = useState(() => studioBirth(profile?.birth));
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<SkyData | null>(null);

  // birth details - Norah Schoenfelder (05/19/2025 10:00am CT, Lincoln, NE)
  const [birthDate, setBirthDate] = useState<DateValue>(savedBirth?.birthDate ?? { day: 19, month: 5, year: 2025 });
  const [birthTime, setBirthTime] = useState<TimeValue>(savedBirth?.birthTime ?? { hour12: 10, minute: 0, isPM: false });
  const [cityLabel, setCityLabel] = useState(savedBirth?.city ?? "Lincoln, NE, United States");
  const [timezone, setTimezone] = useState(savedBirth?.timezone ?? "America/Chicago");
  const [lat, setLat] = useState(savedBirth?.lat ?? 40.8136);
  const [lon, setLon] = useState(savedBirth?.lng ?? -96.7026);
  const [utcOffset, setUtcOffset] = useState(savedBirth?.utc ?? -5);
  const [locationLabel, setLocationLabel] = useState(savedBirth?.city ?? "Lincoln, NE, United States");

  // look
  const [themeId, setThemeId] = useState("navy");
  const [frame, setFrame] = useState<FrameId>("circle");
  const [font, setFont] = useState<TitleFontId>("modern");
  const [title, setTitle] = useState("The day my heart was yours");
  const [names, setNames] = useState(profile?.full_name ?? "");
  const [subtitle, setSubtitle] = useState("");
  const [quote, setQuote] = useState("");
  const [use24h, setUse24h] = useState(false);
  const [layers, setLayers] = useState<Layers>({
    showConstellations: true,
    showConstNames: false,
    showGraticule: true,
    showPlanets: true,
    showPlanetNames: true,
    showMoon: true,
    showCardinals: false,
  });

  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

  // Initialize from URL query parameters if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pTheme = params.get("theme");
    if (pTheme && THEMES.some((t) => t.id === pTheme)) setThemeId(pTheme);
    const pFrame = params.get("frame");
    if (pFrame && (pFrame === "circle" || pFrame === "full" || pFrame === "arch")) setFrame(pFrame as FrameId);
    const pFont = params.get("font");
    if (pFont && TITLE_FONTS.some((f) => f.id === pFont)) setFont(pFont as TitleFontId);

    if (params.has("title")) setTitle(params.get("title")!);
    if (params.has("names")) setNames(params.get("names")!);
    if (params.has("subtitle")) setSubtitle(params.get("subtitle")!);
    if (params.has("quote")) setQuote(params.get("quote")!);
    if (params.has("location") || params.has("city")) {
      const loc = params.get("location") || params.get("city")!;
      setLocationLabel(loc);
      setCityLabel(loc);
    }
    if (params.has("lat")) setLat(parseFloat(params.get("lat")!));
    if (params.has("lon")) setLon(parseFloat(params.get("lon")!));
    if (params.has("tz")) setTimezone(params.get("tz")!);
    if (params.has("date")) {
      const d = parseFlexibleDate(params.get("date")!);
      if (d) setBirthDate(d);
    }
    if (params.has("time")) {
      const t = parseFlexibleTime(params.get("time")!);
      if (t) setBirthTime(t);
    }
    if (params.has("utcOffset")) setUtcOffset(parseFloat(params.get("utcOffset")!));
    if (params.has("use24h")) setUse24h(params.get("use24h") === "true" || params.get("use24h") === "1");

    setLayers((prev) => {
      const next = { ...prev };
      if (params.has("constNames")) next.showConstNames = params.get("constNames") === "true" || params.get("constNames") === "1";
      if (params.has("planets")) next.showPlanets = params.get("planets") === "true" || params.get("planets") === "1";
      if (params.has("planetNames")) next.showPlanetNames = params.get("planetNames") === "true" || params.get("planetNames") === "1";
      if (params.has("constellations")) next.showConstellations = params.get("constellations") === "true" || params.get("constellations") === "1";
      if (params.has("graticule")) next.showGraticule = params.get("graticule") === "true" || params.get("graticule") === "1";
      if (params.has("moon")) next.showMoon = params.get("moon") === "true" || params.get("moon") === "1";
      if (params.has("cardinals")) next.showCardinals = params.get("cardinals") === "true" || params.get("cardinals") === "1";
      return next;
    });
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([
      import("@/data/birthsky/stars.6.json"),
      import("@/data/birthsky/constellations.lines.json"),
      import("@/data/birthsky/constellations.json"),
    ]).then(([stars, lines, names]) => {
      if (!alive) return;
      setData({
        stars: (stars.default as { features: unknown[] }).features as SkyData["stars"],
        lines: (lines.default as { features: unknown[] }).features as SkyData["lines"],
        names: (names.default as { features: unknown[] }).features as SkyData["names"],
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  // Update UTC offset automatically when date, time, or timezone changes
  useEffect(() => {
    const dStr = toISODateString(birthDate);
    const tStr = to24hTimeString(birthTime);
    const resolvedOffset = resolveUtcOffsetHours(dStr, tStr, timezone);
    setUtcOffset(resolvedOffset);
  }, [birthDate, birthTime, timezone]);

  const dateStr = useMemo(() => toISODateString(birthDate), [birthDate]);
  const timeStr = useMemo(() => to24hTimeString(birthTime), [birthTime]);

  const date = useMemo(() => {
    const h24 = birthTime.isPM
      ? birthTime.hour12 === 12
        ? 12
        : birthTime.hour12 + 12
      : birthTime.hour12 === 12
      ? 0
      : birthTime.hour12;
    return computeUtcDate(birthDate.day, birthDate.month, birthDate.year, h24, birthTime.minute, utcOffset);
  }, [birthDate, birthTime, utcOffset]);

  const config: PosterConfig = {
    date,
    lat,
    lon,
    locationLabel,
    title,
    subtitle,
    names,
    quote,
    themeId,
    frame,
    font,
    birthDate,
    birthTime,
    dateDisplay: formatDatePoster(birthDate),
    timeDisplay: use24h ? to24hTimeString(birthTime) : formatTimePoster(birthTime),
    ...layers,
  };

  const handleLocationSelect = (loc: LocationData) => {
    setCityLabel(loc.label);
    setLocationLabel(loc.label);
    setLat(loc.lat);
    setLon(loc.lon);
    setTimezone(loc.timezone);
    setUtcOffset(loc.utcOffset);
  };

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const base = `birth-sky-${themeId}-${dateStr}`;
      if (kind === "png") await downloadPng(svgRef.current, `${base}.png`);
      else await downloadPdf(svgRef.current, `${base}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const inputCls = "al-input";

  return (
    <div className="al-studio">
      <header className="al-studio-head">
        <p className="al-eyebrow">Birth sky poster</p>
        <h1>The sky when you were born</h1>
        <p>
          Every star, computed for your exact minute and place on Earth.
          Pick an aesthetic, shape it, and take it home as a print.
        </p>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
        {/* poster preview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:sticky lg:top-24 min-w-0"
        >
          <div className="overflow-hidden border border-border max-w-[560px] mx-auto">
            {data ? (
              <ProtectedArt><SkyPoster ref={svgRef} config={config} data={data} className="w-full h-auto" /></ProtectedArt>
            ) : (
              <div className="aspect-[3/4] flex items-center justify-center bg-card">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3">
            Live preview · 5,044 real stars to magnitude 6.0
          </p>
        </motion.div>

        {/* controls */}
        <div className="min-w-0">
          {/* aesthetics */}
          <section className="al-panel">
            {sectionTitle("Aesthetic")}
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={themeId === t.id}
                  onClick={() => setThemeId(t.id)}
                  className={`flex flex-col text-left border bg-card p-2.5 transition-colors ${
                    themeId === t.id
                      ? "border-foreground ring-1 ring-foreground"
                      : "border-border hover:border-foreground/50"
                  }`}
                >
                  <div
                    className="h-14 mb-2 relative overflow-hidden"
                    style={{
                      background: t.bgGradient
                        ? `linear-gradient(180deg, ${t.bgGradient.join(",")})`
                        : t.bg,
                    }}
                  >
                    {[
                      [18, 30, 2.2], [34, 14, 1.4], [52, 38, 1.8], [70, 20, 2.6],
                      [86, 42, 1.2], [58, 10, 1.1], [8, 12, 1.3], [78, 8, 1.6],
                    ].map(([x, y, r], i) => (
                      <span
                        key={i}
                        className="absolute rounded-full"
                        style={{
                          left: `${x}%`,
                          top: `${y}px`,
                          width: r * 2,
                          height: r * 2,
                          background: i === 3 ? t.accent : t.star,
                        }}
                      />
                    ))}
                    <span
                      className="absolute inset-x-3 top-6 border-t"
                      style={{ borderColor: t.constellation }}
                    />
                  </div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground leading-snug mt-0.5">
                    {t.tagline}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* frame */}
          <section className="al-panel">
            {sectionTitle("Frame")}
            <div className="grid grid-cols-3 gap-2.5">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={frame === f.id}
                  onClick={() => setFrame(f.id)}
                  className={`border bg-card p-3 flex flex-col items-center gap-2 transition-colors ${
                    frame === f.id
                      ? "border-foreground ring-1 ring-foreground"
                      : "border-border hover:border-foreground/50"
                  }`}
                >
                  <svg viewBox="0 0 24 32" className="w-6 h-8">
                    <rect x="1" y="1" width="22" height="30" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
                    {f.id === "circle" && <circle cx="12" cy="13" r="8" fill="currentColor" opacity="0.8" />}
                    {f.id === "arch" && <path d="M5,24 L5,12 A7,7 0 0 1 19,12 L19,24 Z" fill="currentColor" opacity="0.8" />}
                    {f.id === "full" && <rect x="3" y="3" width="18" height="26" fill="currentColor" opacity="0.8" />}
                  </svg>
                  <span className="text-sm">{f.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* birth details */}
          <section className="al-panel">
            {sectionTitle("Birth details")}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <span className="al-label mb-1.5">Date</span>
                  <DatePicker
                    value={birthDate}
                    onChange={(d) => setBirthDate(d)}
                  />
                </div>
                <div className="min-w-0">
                  <span className="al-label mb-1.5 !flex items-center justify-between">
                    <span>Time</span>
                    <button
                      type="button"
                      onClick={() => setUse24h(!use24h)}
                      aria-label={use24h ? "Show 12 hour time on the poster" : "Show 24 hour time on the poster"}
                      className="al-num normal-case tracking-normal text-[11px] leading-none px-1.5 py-1 -my-1.5 border border-border text-foreground hover:border-foreground transition-colors"
                    >
                      {use24h ? "24h" : "12h"}
                    </button>
                  </span>
                  <TimePicker
                    value={birthTime}
                    onChange={(t) => setBirthTime(t)}
                  />
                </div>
              </div>

              <div>
                <span className="al-label mb-1.5 !flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> City
                </span>
                <LocationAutocomplete
                  value={cityLabel}
                  onChange={handleLocationSelect}
                  dateStr={dateStr}
                  timeStr={timeStr}
                />
              </div>

              <details className="text-sm">
                <summary className="cursor-pointer text-sm text-muted-foreground select-none py-1 hover:text-foreground">
                  Fine tune coordinates and UTC offset
                  <span className="block al-num text-xs text-muted-foreground mt-0.5">
                    {lat.toFixed(2)}°, {lon.toFixed(2)}° · UTC {utcOffset >= 0 ? `+${utcOffset}` : utcOffset}h ({timezone})
                  </span>
                </summary>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  <label className="block min-w-0">
                    <span className="al-label mb-1.5">Latitude</span>
                    <input
                      type="number"
                      step="0.0001"
                      value={lat}
                      onChange={(e) => setLat(Number(e.target.value))}
                      className={`${inputCls} al-num`}
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="al-label mb-1.5">Longitude</span>
                    <input
                      type="number"
                      step="0.0001"
                      value={lon}
                      onChange={(e) => setLon(Number(e.target.value))}
                      className={`${inputCls} al-num`}
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="al-label mb-1.5">UTC offset</span>
                    <input
                      type="number"
                      step="0.25"
                      value={utcOffset}
                      onChange={(e) => setUtcOffset(Number(e.target.value))}
                      className={`${inputCls} al-num`}
                    />
                  </label>
                </div>
              </details>
            </div>
          </section>

          {/* layers */}
          <section className="al-panel">
            {sectionTitle("Sky layers")}
            <div className="border-t border-border">
              {LAYER_LABELS.map(({ key, label, hint }) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer"
                >
                  <span>
                    <span className="block text-sm font-medium">{label}</span>
                    <span className="block text-xs text-muted-foreground">{hint}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={layers[key]}
                    onChange={(e) => setLayers((l) => ({ ...l, [key]: e.target.checked }))}
                    className="h-4 w-4 accent-foreground shrink-0"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* words */}
          <section className="al-panel">
            {sectionTitle("Your words")}
            <div className="space-y-4">
              <label className="block">
                <span className="al-label mb-1.5">Title</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={48} className={inputCls} placeholder="The Day You Arrived" />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-3">
                <label className="block min-w-0">
                  <span className="al-label mb-1.5">Name or names</span>
                  <input value={names} onChange={(e) => setNames(e.target.value)} maxLength={36} className={inputCls} placeholder="Skylar de la Cruz" />
                </label>
                <label className="block min-w-0">
                  <span className="al-label mb-1.5">Occasion</span>
                  <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={40} className={inputCls} placeholder="21 Years Around The Sun" />
                </label>
              </div>
              <label className="block">
                <span className="al-label mb-1.5">Location line</span>
                <input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} maxLength={40} className={inputCls} />
              </label>
              <label className="block">
                <span className="al-label mb-1.5">Dedication or quote</span>
                <textarea
                  rows={2}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className={`${inputCls} resize-none text-sm`}
                  placeholder="The universe was filled with stars,&#10;but you became the brightest part of our world."
                />
                <span className="block text-xs text-muted-foreground mt-1">Line breaks are kept on the poster.</span>
              </label>
              <div>
                <span className="al-label mb-1.5">Title lettering</span>
                <div className="grid grid-cols-4 gap-2">
                  {TITLE_FONTS.map((f) => (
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
              </div>
            </div>
          </section>

          {/* export */}
          <section className="al-panel space-y-3">
            {sectionTitle("Take it home")}
            <button
              type="button"
              onClick={() => doExport("png")}
              disabled={!data || exporting !== null}
              className="al-btn w-full"
            >
              {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download poster (PNG, 3000 px)
            </button>
            <button
              type="button"
              onClick={() => doExport("pdf")}
              disabled={!data || exporting !== null}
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
    </div>
  );
}
