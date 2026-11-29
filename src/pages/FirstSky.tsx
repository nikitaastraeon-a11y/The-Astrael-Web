import { useEffect, useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin, Baby } from "lucide-react";
import Navbar from "@/components/Navbar";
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
    <h3 className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted-foreground mb-3">
      {text}
    </h3>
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

  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        <div className="text-center mb-12">
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-4">
            The Astrael Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium">Their First Sky</h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            A nursery keepsake of the exact sky a little one arrived under, with
            their Sun, Moon and Rising signs computed for the minute of birth.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-10 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
          >
            <div className="rounded-lg overflow-hidden border border-border shadow-2xl max-w-[560px] mx-auto">
              {data ? (
                <ProtectedArt><FirstSkyPoster ref={svgRef} config={config} data={data} className="w-full h-auto" /></ProtectedArt>
              ) : (
                <div className="aspect-[3/4] flex items-center justify-center bg-card">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            <p className="text-center font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-4">
              Live preview · real natal sky · Sun · Moon · Rising
            </p>
          </motion.div>

          <div className="space-y-8">
            <section>
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      themeId === t.id ? "border-foreground shadow-md" : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <div
                      className="h-12 rounded-md mb-2"
                      style={{ background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg }}
                    />
                    <div className="text-sm font-medium">{t.name}</div>
                  </button>
                ))}
              </div>
            </section>

            <section>
              {sectionTitle("Birth details")}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-xs text-muted-foreground block mb-1">Date</span>
                    <DatePicker
                      value={birthDate}
                      onChange={(d) => setBirthDate(d)}
                    />
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block mb-1">Time</span>
                    <TimePicker
                      value={birthTime}
                      onChange={(t) => setBirthTime(t)}
                    />
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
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
                  <summary className="cursor-pointer text-xs text-muted-foreground select-none flex items-center justify-between py-1">
                    <span>Fine tune coordinates and UTC offset</span>
                    <span className="font-mono text-[10px] text-muted-foreground/70">
                      {lat.toFixed(2)}°, {lon.toFixed(2)}° · UTC {utcOffset >= 0 ? `+${utcOffset}` : utcOffset}h ({timezone})
                    </span>
                  </summary>
                  <div className="grid grid-cols-3 gap-3 mt-3">
                    <label className="block">
                      <span className="text-xs text-muted-foreground">Latitude</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={lat}
                        onChange={(e) => setLat(Number(e.target.value))}
                        className={inputCls}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-muted-foreground">Longitude</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={lon}
                        onChange={(e) => setLon(Number(e.target.value))}
                        className={inputCls}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-muted-foreground">UTC offset</span>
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

            <section>
              {sectionTitle("Keepsake details")}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Baby className="w-3 h-3" /> Baby's name
                  </span>
                  <input value={babyName} onChange={(e) => setBabyName(e.target.value)} maxLength={28} className={inputCls} />
                </label>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Small line above / welcome</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={34} className={inputCls} />
                </label>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Location line</span>
                  <input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} maxLength={40} className={inputCls} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Weight</span>
                    <input value={weight} onChange={(e) => setWeight(e.target.value)} maxLength={12} className={inputCls} placeholder="3.4 kg" />
                  </label>
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Length</span>
                    <input value={length} onChange={(e) => setLength(e.target.value)} maxLength={12} className={inputCls} placeholder="51 cm" />
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Blessing line</span>
                  <input value={blessing} onChange={(e) => setBlessing(e.target.value)} maxLength={54} className={inputCls} />
                </label>
              </div>
            </section>

            <section>
              {sectionTitle("Layers")}
              <div className="space-y-2">
                <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors">
                  <span className="text-sm">Constellation lines in the sky disc</span>
                  <input type="checkbox" checked={showConstellations} onChange={(e) => setShowConstellations(e.target.checked)} className="h-4 w-4 accent-current shrink-0" />
                </label>
                <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors">
                  <span className="text-sm">Show weight & length stats</span>
                  <input type="checkbox" checked={showStats} onChange={(e) => setShowStats(e.target.checked)} className="h-4 w-4 accent-current shrink-0" />
                </label>
              </div>
            </section>

            <section>
              {sectionTitle("Name lettering")}
              <div className="grid grid-cols-4 gap-2">
                {TITLE_FONTS.map((f) => (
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

            <section className="pt-2 space-y-3">
              <button
                onClick={() => doExport("png")}
                disabled={!data || exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster PNG · 3000 px
              </button>
              <button
                onClick={() => doExport("pdf")}
                disabled={!data || exporting !== null}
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
