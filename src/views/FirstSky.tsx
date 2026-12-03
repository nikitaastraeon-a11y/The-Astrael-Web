"use client";
import SavedSubjectPicker from "@/components/SavedSubjectPicker";
import { useEffect, useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin, Baby } from "lucide-react";
import FirstSkyPoster, { type FirstSkyConfig } from "@/components/firstsky/FirstSkyPoster";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import { THEMES, TITLE_FONTS, type TitleFontId } from "@/lib/birthsky/themes";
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
} from "@/lib/birthsky/dateTime";

function sectionTitle(text: string) {
  return (
    <h2 className="al-panel-title">{text}</h2>
  );
}

export default function FirstSky() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<SkyData | null>(null);

  const [birthDate, setBirthDate] = useState<DateValue>({ day: 14, month: 2, year: 2026 });
  const [birthTime, setBirthTime] = useState<TimeValue>({ hour12: 4, minute: 12, isPM: false });
  const [cityLabel, setCityLabel] = useState("Los Angeles, USA");
  const [timezone, setTimezone] = useState("America/Los_Angeles");
  const [lat, setLat] = useState(34.0522);
  const [lon, setLon] = useState(-118.2437);
  const [utcOffset, setUtcOffset] = useState(-8);
  const [locationLabel, setLocationLabel] = useState("Los Angeles, USA");

  const [babyName, setBabyName] = useState("Aria Rose");
  const [title, setTitle] = useState("Welcome to the world");
  const [weight, setWeight] = useState("3.4 kg");
  const [length, setLength] = useState("51 cm");
  const [blessing, setBlessing] = useState("May the stars always light your way.");
  const [showStats, setShowStats] = useState(true);
  const [showConstellations, setShowConstellations] = useState(true);

  const [themeId, setThemeId] = useState("indigo");
  const [font, setFont] = useState<TitleFontId>("calligraphy");
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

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

  const config: FirstSkyConfig = {
    date,
    lat,
    lon,
    locationLabel,
    title,
    babyName,
    weight,
    length,
    blessing,
    themeId,
    font,
    showStats,
    showConstellations,
    birthDate,
    birthTime,
    dateDisplay: formatDatePoster(birthDate, "with-weekday"),
    timeDisplay: formatTimePoster(birthTime),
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
      const base = `first-sky-${themeId}-${dateStr}`;
      if (kind === "png") await downloadPng(svgRef.current, `${base}.png`);
      else await downloadPdf(svgRef.current, `${base}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const inputCls = "al-input";

  return (
    <div className="al-studio">
      <main>
        <header className="al-studio-head">
          <p className="al-eyebrow">Nursery poster</p>
          <h1>Their first sky</h1>
          <p>
            A nursery keepsake of the exact sky a little one arrived under, with
            their Sun, Moon and Rising signs computed for the minute of birth.
          </p>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24 min-w-0"
          >
            <div className="overflow-hidden border border-border max-w-[560px] mx-auto">
              {data ? (
                <ProtectedArt><FirstSkyPoster ref={svgRef} config={config} data={data} className="w-full h-auto" /></ProtectedArt>
              ) : (
                <div className="aspect-[3/4] flex items-center justify-center bg-card">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              Live preview of the real natal sky, with Sun, Moon and Rising
            </p>
          </motion.div>

          <div className="min-w-0">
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
                      themeId === t.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <div
                      className="h-12 mb-2"
                      style={{ background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg }}
                    />
                    <div className="text-sm font-semibold">{t.name}</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Birth details")}
              <SavedSubjectPicker onPick={(name, birth) => {
                setBabyName(name);
                setBirthDate(birth.birthDate);
                setBirthTime(birth.birthTime);
                setCityLabel(birth.city);
                setLocationLabel(birth.city);
                setLat(birth.lat);
                setLon(birth.lng);
                setTimezone(birth.timezone);
                setUtcOffset(birth.utc);
              }} />
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="al-label mb-1.5">Date</span>
                    <DatePicker
                      value={birthDate}
                      onChange={(d) => setBirthDate(d)}
                    />
                  </div>
                  <div>
                    <span className="al-label mb-1.5">Time</span>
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
                        className={inputCls}
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="al-label mb-1.5">Longitude</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={lon}
                        onChange={(e) => setLon(Number(e.target.value))}
                        className={inputCls}
                      />
                    </label>
                    <label className="block min-w-0">
                      <span className="al-label mb-1.5">UTC offset</span>
                      <input
                        type="number"
                        step="0.25"
                        value={utcOffset}
                        onChange={(e) => setUtcOffset(Number(e.target.value))}
                        className={inputCls}
                      />
                    </label>
                  </div>
                </details>
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Keepsake details")}
              <div className="space-y-4">
                <label className="block">
                  <span className="al-label mb-1.5 !flex items-center gap-1">
                    <Baby className="w-3 h-3" /> Baby's name
                  </span>
                  <input value={babyName} onChange={(e) => setBabyName(e.target.value)} maxLength={28} className={inputCls} />
                </label>
                <label className="block">
                  <span className="al-label mb-1.5">Welcome line</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={34} className={inputCls} />
                </label>
                <label className="block">
                  <span className="al-label mb-1.5">Location line</span>
                  <input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} maxLength={40} className={inputCls} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="al-label mb-1.5">Weight</span>
                    <input value={weight} onChange={(e) => setWeight(e.target.value)} maxLength={12} className={inputCls} placeholder="3.4 kg" />
                  </label>
                  <label className="block">
                    <span className="al-label mb-1.5">Length</span>
                    <input value={length} onChange={(e) => setLength(e.target.value)} maxLength={12} className={inputCls} placeholder="51 cm" />
                  </label>
                </div>
                <label className="block">
                  <span className="al-label mb-1.5">Blessing line</span>
                  <input value={blessing} onChange={(e) => setBlessing(e.target.value)} maxLength={54} className={inputCls} />
                </label>
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Layers")}
              <div className="border-t border-border">
                <label className="flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer">
                  <span className="text-sm">Constellation lines in the sky disc</span>
                  <input type="checkbox" checked={showConstellations} onChange={(e) => setShowConstellations(e.target.checked)} className="h-4 w-4 accent-foreground shrink-0" />
                </label>
                <label className="flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer">
                  <span className="text-sm">Show weight & length stats</span>
                  <input type="checkbox" checked={showStats} onChange={(e) => setShowStats(e.target.checked)} className="h-4 w-4 accent-foreground shrink-0" />
                </label>
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Name lettering")}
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
            </section>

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
      </main>
    </div>
  );
}
