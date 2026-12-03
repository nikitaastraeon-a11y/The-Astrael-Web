"use client";
import { useAuth } from "@/contexts/AuthContext";
import { studioBirth } from "@/lib/studioBirth";
import { useMemo, useRef, useState, useEffect } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin } from "lucide-react";
import MoonPoster, { type MoonConfig } from "@/components/moonposter/MoonPoster";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import { THEMES, FRAMES, TITLE_FONTS, type FrameId, type TitleFontId } from "@/lib/birthsky/themes";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";
import { birthMoon } from "@/lib/moonposter/moon";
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

interface Layers {
  showMaria: boolean;
  showCraters: boolean;
  showEarthshine: boolean;
  showStars: boolean;
  showSign: boolean;
  showTithi: boolean;
  showPhaseStrip: boolean;
  showMeaning: boolean;
}

const LAYER_LABELS: { key: keyof Layers; label: string; hint: string }[] = [
  { key: "showMaria", label: "Lunar seas", hint: "The dark maria that give the Moon its face" },
  { key: "showCraters", label: "Craters and rays", hint: "Tycho, Copernicus and the bright ray craters" },
  { key: "showEarthshine", label: "Earthshine", hint: "The dark side lit faintly by Earth" },
  { key: "showStars", label: "Star field", hint: "A scatter of stars around the disc" },
  { key: "showSign", label: "Moon sign line", hint: "Which zodiac sign the Moon occupied" },
  { key: "showTithi", label: "Vedic tithi", hint: "Paksha, tithi and lunar day" },
  { key: "showPhaseStrip", label: "Lunation strip", hint: "The full cycle with your phase marked" },
  { key: "showMeaning", label: "Phase meaning", hint: "A short line on what the phase carries" },
];

function sectionTitle(text: string) {
  return (
    <h2 className="al-panel-title">{text}</h2>
  );
}

export default function MoonPhase() {
  const { profile } = useAuth();
  const [savedBirth] = useState(() => studioBirth(profile?.birth));
  const svgRef = useRef<SVGSVGElement>(null);

  // birth details
  const [birthDate, setBirthDate] = useState<DateValue>(savedBirth?.birthDate ?? { day: 26, month: 4, year: 1998 });
  const [birthTime, setBirthTime] = useState<TimeValue>(savedBirth?.birthTime ?? { hour12: 9, minute: 30, isPM: true });
  const [cityLabel, setCityLabel] = useState(savedBirth?.city ?? "Los Angeles, USA");
  const [timezone, setTimezone] = useState(savedBirth?.timezone ?? "America/Los_Angeles");
  const [lat, setLat] = useState(savedBirth?.lat ?? 34.0522);
  const [lon, setLon] = useState(savedBirth?.lng ?? -118.2437);
  const [utcOffset, setUtcOffset] = useState(savedBirth?.utc ?? -7);
  const [locationLabel, setLocationLabel] = useState(savedBirth?.city ?? "Los Angeles, USA");

  // look
  const [themeId, setThemeId] = useState("midnight");
  const [frame, setFrame] = useState<FrameId>("circle");
  const [font, setFont] = useState<TitleFontId>("serif");
  const [title, setTitle] = useState("The moon you were born under");
  const [names, setNames] = useState(profile?.full_name ?? "Astra");
  const [layers, setLayers] = useState<Layers>({
    showMaria: true,
    showCraters: true,
    showEarthshine: true,
    showStars: true,
    showSign: true,
    showTithi: true,
    showPhaseStrip: true,
    showMeaning: true,
  });

  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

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

  const moon = useMemo(() => birthMoon(date), [date]);

  const config: MoonConfig = {
    date,
    lat,
    lon,
    locationLabel,
    title,
    names,
    themeId,
    frame,
    font,
    birthDate,
    birthTime,
    dateDisplay: formatDatePoster(birthDate),
    timeDisplay: formatTimePoster(birthTime),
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
      const base = `moon-phase-${themeId}-${dateStr}`;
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
          <p className="al-eyebrow">Moon phase poster</p>
          <h1>The moon you were born under</h1>
          <p>
            Everyone knows their birthday, and every birthday has a moon. We compute the exact
            phase down to the minute and print it as a portrait of your Moon.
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
              <ProtectedArt><MoonPoster ref={svgRef} config={config} className="w-full h-auto" /></ProtectedArt>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              Live preview · {moon.phaseName}, {moon.illumPct}% illuminated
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
                      themeId === t.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <div
                      className="h-14 mb-2 relative overflow-hidden flex items-center justify-center"
                      style={{
                        background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg,
                      }}
                    >
                      <span
                        className="rounded-full block"
                        style={{ width: 26, height: 26, background: t.star, boxShadow: `0 0 0 1px ${t.accent}` }}
                      />
                    </div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground leading-snug mt-0.5">{t.tagline}</div>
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
                      frame === f.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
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
                <p className="text-xs text-muted-foreground leading-snug">
                  The phase is the same the world over at a given instant. Time still matters near a
                  new or full moon, so the exact minute is worth setting.
                </p>
              </div>
            </section>

            {/* layers */}
            <section className="al-panel">
              {sectionTitle("Poster layers")}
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
                  <span className="al-label mb-1.5">Dedication line</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={40} className={inputCls} placeholder="The moon you were born under" />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-3">
                  <label className="block">
                    <span className="al-label mb-1.5">Name or names</span>
                    <input value={names} onChange={(e) => setNames(e.target.value)} maxLength={36} className={inputCls} placeholder="Astra" />
                  </label>
                  <label className="block">
                    <span className="al-label mb-1.5">Location line</span>
                    <input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} maxLength={40} className={inputCls} />
                  </label>
                </div>
                <div>
                  <span className="al-label mb-1.5">Phase name lettering</span>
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
