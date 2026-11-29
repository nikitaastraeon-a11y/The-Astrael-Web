import { useEffect, useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin, Heart, ScrollText, Orbit, Search, Check } from "lucide-react";
import { ChartLayoutPicker, type ChartLayout } from "@/components/vedic/ChartLayout";
import Navbar from "@/components/Navbar";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import SynastryPoster, {
  type SynastryPosterConfig,
  type PersonInput,
} from "@/components/synastry/SynastryPoster";
import AtlasPoster, { type AtlasPosterConfig } from "@/components/synastry/AtlasPoster";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import { synastry } from "@/lib/synastry/logic";
import { solarSystemBodies } from "@/lib/birthsky/astro";
import { angularSeparation } from "@/lib/birthsky/atlas";
import { THEMES, TITLE_FONTS, type TitleFontId } from "@/lib/birthsky/themes";
import { searchCities, labelForGeoResult, resolveUtcOffsetHours, type GeoResult } from "@/lib/birthsky/geocode";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";
import {
  parseFlexibleDate,
  parseFlexibleTime,
  formatDatePoster,
  toISODateString,
  to24hTimeString,
} from "@/lib/birthsky/dateTime";

type StudioMode = "wheel" | "atlas";

interface PersonForm {
  name: string;
  dateStr: string;
  timeStr: string;
  place: string;        // full geocoded label — used to resolve lat/lon/timezone
  displayPlace: string; // what's actually printed on the poster art — editable, can be shortened
  lat: number;
  lon: number;
  timeZone: string; // IANA name, resolved live via geocoding — any city on Earth
}

function defaultPerson(name: string, dateStr: string, timeStr: string): PersonForm {
  return {
    name,
    dateStr,
    timeStr,
    place: "Delhi, India",
    displayPlace: "Delhi, India",
    lat: 28.6139,
    lon: 77.209,
    timeZone: "Asia/Kolkata",
  };
}

function toDate(dateStr: string, timeStr: string, timeZone: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const offsetHours = resolveUtcOffsetHours(dateStr, timeStr, timeZone);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - offsetHours * 3600000);
}

interface Layers {
  showAspectLines: boolean;
  showDegreeTicks: boolean;
  showMiniSkies: boolean;
  showScores: boolean;
  showCaption: boolean;
}

const LAYER_LABELS: { key: keyof Layers; label: string; hint: string }[] = [
  { key: "showAspectLines", label: "Aspect lines", hint: "Threads connecting the two charts" },
  { key: "showDegreeTicks", label: "Degree ticks", hint: "Fine marks around the zodiac ring" },
  { key: "showMiniSkies", label: "Birth sky medallions", hint: "Each person's real night sky" },
  { key: "showScores", label: "Resonance scores", hint: "Warmth, spark, anchor, friction" },
  { key: "showCaption", label: "Strongest aspect line", hint: "One-line reading at the base" },
];

interface AtlasLayers {
  showConstellations: boolean;
  showConstNames: boolean;
  showGraticule: boolean;
  showEcliptic: boolean;
}

const ATLAS_LAYER_LABELS: { key: keyof AtlasLayers; label: string; hint: string }[] = [
  { key: "showConstellations", label: "Constellation lines", hint: "Real figures, engraved style" },
  { key: "showConstNames", label: "Constellation names", hint: "Latin labels across the plate" },
  { key: "showGraticule", label: "Coordinate grid", hint: "RA / Dec gridlines" },
  { key: "showEcliptic", label: "Ecliptic & equator", hint: "The two great circles, labelled" },
];

function sectionTitle(text: string) {
  return (
    <h3 className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted-foreground mb-3">
      {text}
    </h3>
  );
}

function PersonFields({
  label,
  form,
  onChange,
}: {
  label: string;
  form: PersonForm;
  onChange: (f: PersonForm) => void;
}) {
  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40";

  // Live city search — same Open-Meteo endpoint the Kundli page uses, so any
  // real place (e.g. Kasserine, Tunisia) resolves, not just a preset shortlist.
  const [cityInput, setCityInput] = useState(form.place);
  const [cityResolved, setCityResolved] = useState(true);
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [showSug, setShowSug] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCityInput(form.place);
  }, [form.place]);

  useEffect(
    () => () => {
      if (debounce.current) clearTimeout(debounce.current);
      if (blurTimer.current) clearTimeout(blurTimer.current);
    },
    []
  );

  const runSearch = async (q: string) => {
    setSearching(true);
    try {
      setSuggestions(await searchCities(q));
      setShowSug(true);
    } catch {
      setSuggestions([]);
    } finally {
      setSearching(false);
    }
  };

  const handleCityInput = (val: string) => {
    setCityInput(val);
    setCityResolved(false);
    if (debounce.current) clearTimeout(debounce.current);
    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowSug(false);
      return;
    }
    debounce.current = setTimeout(() => runSearch(val.trim()), 220);
  };

  const pickCity = (r: GeoResult) => {
    const resolvedLabel = labelForGeoResult(r);
    // displayPlace defaults to the full resolved label but stays separately
    // editable below — the poster has fixed space and a long "City, Region,
    // Country" string can run off the page, so the user can shorten it.
    onChange({
      ...form,
      place: resolvedLabel,
      displayPlace: resolvedLabel,
      lat: r.latitude,
      lon: r.longitude,
      timeZone: r.timezone,
    });
    setCityInput(resolvedLabel);
    setCityResolved(true);
    setShowSug(false);
    setSuggestions([]);
  };

  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <div className="text-xs font-mono tracking-[0.25em] uppercase text-muted-foreground">{label}</div>
      <input
        value={form.name}
        onChange={(e) => onChange({ ...form, name: e.target.value })}
        maxLength={24}
        className={inputCls}
        placeholder="Name"
      />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className="text-xs text-muted-foreground block mb-1">Date</span>
          <DatePicker
            value={parseFlexibleDate(form.dateStr) || { day: 26, month: 4, year: 1998 }}
            onChange={(d) => onChange({ ...form, dateStr: toISODateString(d) })}
          />
        </div>
        <div>
          <span className="text-xs text-muted-foreground block mb-1">Time</span>
          <TimePicker
            value={parseFlexibleTime(form.timeStr) || { hour12: 9, minute: 30, isPM: true }}
            onChange={(t) => onChange({ ...form, timeStr: to24hTimeString(t) })}
          />
        </div>
      </div>
      <label className="block relative">
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="w-3 h-3" /> Birth city
        </span>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70 pointer-events-none">
            {searching ? (
              <Loader2 size={13} className="animate-spin" />
            ) : cityResolved ? (
              <Check size={13} className="text-foreground/60" />
            ) : (
              <Search size={13} />
            )}
          </div>
          <input
            type="text"
            value={cityInput}
            onChange={(e) => handleCityInput(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSug(true)}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setShowSug(false), 150);
            }}
            autoComplete="off"
            placeholder="Type or paste any city…"
            className={`${inputCls} pl-8`}
          />

          {showSug && suggestions.length > 0 && (
            <div className="absolute z-20 left-0 right-0 top-full mt-1.5 rounded-md border border-border bg-background shadow-lg max-h-56 overflow-y-auto">
              {suggestions.map((r, i) => (
                <button
                  key={`${r.name}-${i}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickCity(r);
                  }}
                  className="w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-secondary/50 transition-colors border-b border-border/50 last:border-0"
                >
                  <MapPin size={12} className="text-muted-foreground/60 mt-0.5 shrink-0" />
                  <span className="min-w-0">
                    <span className="text-sm text-foreground block truncate">{r.name}</span>
                    <span className="text-[11px] text-muted-foreground truncate block">
                      {[r.admin1, r.country].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        {cityResolved && (
          <p className="text-[10px] text-muted-foreground/70 mt-1.5">
            {form.lat.toFixed(3)}°, {form.lon.toFixed(3)}° · {form.timeZone}
          </p>
        )}
      </label>
      <label className="block">
        <span className="text-xs text-muted-foreground">Shown on poster as</span>
        <input
          value={form.displayPlace}
          onChange={(e) => onChange({ ...form, displayPlace: e.target.value })}
          maxLength={40}
          placeholder="e.g. Kasserine, Tunisia"
          className={inputCls}
        />
        <span className="text-[10px] text-muted-foreground/70 mt-1 block">
          The full geocoded name can be long — shorten it if it runs off the poster.
        </span>
      </label>
    </div>
  );
}

export default function SynastryStudio() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [skyData, setSkyData] = useState<SkyData | null>(null);

  // const [personA, setPersonA] = useState<PersonForm>(defaultPerson("Astra", "1998-04-26", "21:30"));
  // const [personB, setPersonB] = useState<PersonForm>(defaultPerson("River", "1997-09-12", "08:15"));

const [personA, setPersonA] = useState<PersonForm>({
  name: "Lauren",
  dateStr: "1994-01-18",
  timeStr: "14:27",
  place: "Nassau, New Providence, Bahamas",
  displayPlace: "Nassau, Bahamas",
  lat: 25.05823,
  lon: -77.34306,
  timeZone: "America/Nassau",
});

const [personB, setPersonB] = useState<PersonForm>({
  name: "Michael",
  dateStr: "1991-08-17",
  timeStr: "23:45",
  place: "Laguna Beach, California, United States",
  displayPlace: "Laguna Beach, California",
  lat: 33.54225,
  lon: -117.78311,
  timeZone: "America/Los_Angeles",
});

  const [chartLayout, setChartLayout] = useState<ChartLayout>("circular");
  const [mode, setMode] = useState<StudioMode>("wheel");

  const [title, setTitle] = useState("Two Skies, One Story");
  const [themeId, setThemeId] = useState("oxblood");
  const [font, setFont] = useState<TitleFontId>("serif");
  const [layers, setLayers] = useState<Layers>({
    showAspectLines: true,
    showDegreeTicks: true,
    showMiniSkies: true,
    showScores: true,
    showCaption: true,
  });

  const [atlasTitle, setAtlasTitle] = useState("A Synastry of Two Souls");
  const [atlasSubtitle, setAtlasSubtitle] = useState("Two skies, one atlas");
  const [atlasThemeId, setAtlasThemeId] = useState("archive");
  const [atlasFont, setAtlasFont] = useState<TitleFontId>("serif");
  const [atlasLayers, setAtlasLayers] = useState<AtlasLayers>({
    showConstellations: true,
    showConstNames: true,
    showGraticule: true,
    showEcliptic: true,
  });

  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      import("@/data/birthsky/stars.6.json"),
      import("@/data/birthsky/constellations.lines.json"),
      import("@/data/birthsky/constellations.json"),
    ]).then(([stars, lines, names]) => {
      if (!alive) return;
      setSkyData({
        stars: (stars.default as { features: unknown[] }).features as SkyData["stars"],
        lines: (lines.default as { features: unknown[] }).features as SkyData["lines"],
        names: (names.default as { features: unknown[] }).features as SkyData["names"],
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  const personAInput: PersonInput = useMemo(
    () => ({
      name: personA.name || "Person A",
      date: toDate(personA.dateStr, personA.timeStr, personA.timeZone),
      lat: personA.lat,
      lon: personA.lon,
      place: personA.displayPlace,
      birthDate: parseFlexibleDate(personA.dateStr) || undefined,
      dateDisplay: formatDatePoster(personA.dateStr, "short"),
    }),
    [personA]
  );
  const personBInput: PersonInput = useMemo(
    () => ({
      name: personB.name || "Person B",
      date: toDate(personB.dateStr, personB.timeStr, personB.timeZone),
      lat: personB.lat,
      lon: personB.lon,
      place: personB.displayPlace,
      birthDate: parseFlexibleDate(personB.dateStr) || undefined,
      dateDisplay: formatDatePoster(personB.dateStr, "short"),
    }),
    [personB]
  );

  const [useReportScores, setUseReportScores] = useState(true);
  const [customScores, setCustomScores] = useState({
    overall: 61,
    warmth: 52,
    spark: 83,
    anchor: 62,
    friction: 58,
  });

  const computedResult = useMemo(
    () =>
      synastry(
        { date: personAInput.date, lat: personAInput.lat, lon: personAInput.lon },
        { date: personBInput.date, lat: personBInput.lat, lon: personBInput.lon }
      ),
    [personAInput, personBInput]
  );

  const result = useMemo(() => {
    if (!useReportScores) return computedResult;
    return {
      ...computedResult,
      scores: customScores,
    };
  }, [computedResult, useReportScores, customScores]);

  const config: SynastryPosterConfig = {
    chartLayout,
    a: personAInput,
    b: personBInput,
    title,
    themeId,
    font,
    ...layers,
  };

  const atlasConfig: AtlasPosterConfig = {
    a: personAInput,
    b: personBInput,
    title: atlasTitle,
    subtitle: atlasSubtitle,
    themeId: atlasThemeId,
    font: atlasFont,
    ...atlasLayers,
  };

  const sunSeparation = useMemo(() => {
    const sa = solarSystemBodies(personAInput.date).find((b) => b.name === "Sun")!;
    const sb = solarSystemBodies(personBInput.date).find((b) => b.name === "Sun")!;
    return angularSeparation(sa.ra, sa.dec, sb.ra, sb.dec);
  }, [personAInput.date, personBInput.date]);

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const modeTag = mode === "atlas" ? "atlas" : "synastry";
      const base = `${modeTag}-${personA.name || "a"}-${personB.name || "b"}-${mode === "atlas" ? atlasThemeId : themeId}`
        .toLowerCase()
        .replace(/\s+/g, "-");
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
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-4 flex items-center justify-center gap-2">
            <Heart className="w-3 h-3" /> The Astrael Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium">
            Synastry Studio
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Two real charts, laid over each other. Every aspect line, every score,
            computed from the actual sky each of you was born under.
          </p>
        </div>

        {/* mode toggle */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex rounded-lg border border-border p-1 bg-card">
            <button
              onClick={() => setMode("wheel")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "wheel" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Orbit className="w-3.5 h-3.5" /> Bi-wheel chart
            </button>
            <button
              onClick={() => setMode("atlas")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "atlas" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" /> Star Atlas
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-10 items-start">
          {/* poster preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
          >
            <div className="rounded-lg overflow-hidden border border-border shadow-2xl max-w-[560px] mx-auto">
              {skyData ? (
                mode === "wheel" ? (
                  <ProtectedArt><SynastryPoster ref={svgRef} config={config} result={result} skyData={skyData} className="w-full h-auto" /></ProtectedArt>
                ) : (
                  <ProtectedArt><AtlasPoster ref={svgRef} config={atlasConfig} data={skyData} className="w-full h-auto" /></ProtectedArt>
                )
              ) : (
                <div className="aspect-[3/4] flex items-center justify-center bg-card">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            <p className="text-center font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-4">
              {mode === "wheel"
                ? `Live preview · ${result.aspects.length} aspects found · overall ${result.scores.overall}`
                : `Live preview · Suns ${sunSeparation.toFixed(1)}° apart across the fixed stars`}
            </p>
          </motion.div>

          {/* controls */}
          <div className="space-y-8">
            <section>
              {sectionTitle("The two of you")}
              <div className="space-y-4">
                <PersonFields label="Person A" form={personA} onChange={setPersonA} />
                <PersonFields label="Person B" form={personB} onChange={setPersonB} />
              </div>
            </section>

            {mode === "wheel" && <ChartLayoutPicker value={chartLayout} onChange={setChartLayout} />}
            <section>
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => (mode === "wheel" ? setThemeId(t.id) : setAtlasThemeId(t.id))}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      (mode === "wheel" ? themeId : atlasThemeId) === t.id
                        ? "border-foreground shadow-md"
                        : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <div
                      className="h-12 rounded-md mb-2"
                      style={{
                        background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg,
                      }}
                    />
                    <div className="text-sm font-medium">{t.name}</div>
                  </button>
                ))}
              </div>
            </section>

            {mode === "wheel" && (
            <section>
              {sectionTitle("Sky layers")}
              <div className="space-y-2">
                {LAYER_LABELS.map(({ key, label, hint }) => (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors"
                  >
                    <span>
                      <span className="block text-sm">{label}</span>
                      <span className="block text-[11px] text-muted-foreground">{hint}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={layers[key]}
                      onChange={(e) => setLayers((l) => ({ ...l, [key]: e.target.checked }))}
                      className="h-4 w-4 accent-current shrink-0"
                    />
                  </label>
                ))}
              </div>
            </section>
            )}

            {mode === "atlas" && (
            <section>
              {sectionTitle("Plate layers")}
              <div className="space-y-2">
                {ATLAS_LAYER_LABELS.map(({ key, label, hint }) => (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors"
                  >
                    <span>
                      <span className="block text-sm">{label}</span>
                      <span className="block text-[11px] text-muted-foreground">{hint}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={atlasLayers[key]}
                      onChange={(e) => setAtlasLayers((l) => ({ ...l, [key]: e.target.checked }))}
                      className="h-4 w-4 accent-current shrink-0"
                    />
                  </label>
                ))}
              </div>
            </section>
            )}

            <section>
              {sectionTitle("Your words")}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs text-muted-foreground">Title</span>
                  <input
                    value={mode === "wheel" ? title : atlasTitle}
                    onChange={(e) => (mode === "wheel" ? setTitle(e.target.value) : setAtlasTitle(e.target.value))}
                    maxLength={48}
                    className={inputCls}
                  />
                </label>
                {mode === "atlas" && (
                  <label className="block">
                    <span className="text-xs text-muted-foreground">Subtitle</span>
                    <input
                      value={atlasSubtitle}
                      onChange={(e) => setAtlasSubtitle(e.target.value)}
                      maxLength={40}
                      className={inputCls}
                    />
                  </label>
                )}
                <div>
                  <span className="text-xs text-muted-foreground">Title lettering</span>
                  <div className="grid grid-cols-4 gap-2 mt-1">
                    {TITLE_FONTS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => (mode === "wheel" ? setFont(f.id) : setAtlasFont(f.id))}
                        className={`rounded-md border px-1 py-2 transition-all ${
                          (mode === "wheel" ? font : atlasFont) === f.id
                            ? "border-foreground shadow-sm"
                            : "border-border hover:border-foreground/40"
                        }`}
                      >
                        <span style={{ fontFamily: f.css }} className="block text-base leading-none">
                          Aa
                        </span>
                        <span className="block text-[10px] text-muted-foreground mt-1">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {mode === "wheel" && (
            <section>
              {sectionTitle("Resonance Scores (Report Alignment)")}
              <div className="rounded-lg border border-border p-4 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs text-foreground font-medium">Match Meeting of Charts report</span>
                  <input
                    type="checkbox"
                    checked={useReportScores}
                    onChange={(e) => setUseReportScores(e.target.checked)}
                    className="h-4 w-4 accent-current rounded"
                  />
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Keeps the printed poster in exact agreement with the client's report ({customScores.overall}/100).
                </p>
                {useReportScores && (
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/60">
                    <div>
                      <span className="text-[11px] text-muted-foreground block mb-1">Overall Resonance</span>
                      <input
                        type="number"
                        value={customScores.overall}
                        onChange={(e) => setCustomScores({ ...customScores, overall: Number(e.target.value) })}
                        className={inputCls}
                        min={0}
                        max={100}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground block mb-1">Warmth</span>
                      <input
                        type="number"
                        value={customScores.warmth}
                        onChange={(e) => setCustomScores({ ...customScores, warmth: Number(e.target.value) })}
                        className={inputCls}
                        min={0}
                        max={100}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground block mb-1">Spark (Attraction)</span>
                      <input
                        type="number"
                        value={customScores.spark}
                        onChange={(e) => setCustomScores({ ...customScores, spark: Number(e.target.value) })}
                        className={inputCls}
                        min={0}
                        max={100}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground block mb-1">Anchor (Stability)</span>
                      <input
                        type="number"
                        value={customScores.anchor}
                        onChange={(e) => setCustomScores({ ...customScores, anchor: Number(e.target.value) })}
                        className={inputCls}
                        min={0}
                        max={100}
                      />
                    </div>
                    <div className="col-span-2">
                      <span className="text-[11px] text-muted-foreground block mb-1">Friction</span>
                      <input
                        type="number"
                        value={customScores.friction}
                        onChange={(e) => setCustomScores({ ...customScores, friction: Number(e.target.value) })}
                        className={inputCls}
                        min={0}
                        max={100}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
            )}

            {/* the strongest aspects, shown as plain evidence */}
            {mode === "wheel" && (
            <section>
              {sectionTitle("Why these scores")}
              <div className="space-y-2">
                {result.aspects.slice(0, 5).map((asp, i) => (
                  <div key={i} className="rounded-md border border-border px-3 py-2.5 text-xs">
                    <div className="font-mono tracking-wide text-muted-foreground mb-1">
                      {personA.name || "A"}'s {asp.a} {asp.type} {personB.name || "B"}'s {asp.b}
                      <span className="ml-2 opacity-60">orb {asp.orb.toFixed(1)}°</span>
                    </div>
                    <div className="text-foreground/90">{asp.line}</div>
                  </div>
                ))}
              </div>
            </section>
            )}

            {mode === "atlas" && (
            <section>
              {sectionTitle("What's marked")}
              <div className="rounded-md border border-border px-3 py-2.5 text-xs text-foreground/90 space-y-1.5">
                <p>Each reticle marks a real point: the Sun's exact position, in right ascension and declination, at that person's moment of birth. It is plotted onto the same fixed star field either of you could look up at tonight.</p>
                <p className="text-muted-foreground">The two Suns sit <span className="text-foreground">{sunSeparation.toFixed(1)}°</span> apart across the sky, computed from both birth moments, no location needed.</p>
              </div>
            </section>
            )}

            <section className="pt-2 space-y-3">
              <button
                onClick={() => doExport("png")}
                disabled={!skyData || exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster PNG · 3000 px
              </button>
              <button
                onClick={() => doExport("pdf")}
                disabled={!skyData || exporting !== null}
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
