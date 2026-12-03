"use client";
import SavedSubjectPicker from "@/components/SavedSubjectPicker";
import { useAuth } from "@/contexts/AuthContext";
import { studioBirth } from "@/lib/studioBirth";
import { useEffect, useMemo, useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, MapPin, Plus, X } from "lucide-react";
import FamilyPoster, {
  type FamilyConfig,
  type FamilyLayout,
  type FamilySubject,
} from "@/components/birthsky/FamilyPoster";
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
  toISODateString,
  to24hTimeString,
} from "@/lib/birthsky/dateTime";

const MIN_SUBJECTS = 2;
const MAX_SUBJECTS = 5;

// editable form state per person; the Date is derived at render time
interface SubjectForm {
  id: string;
  name: string;
  birthDate: DateValue;
  birthTime: TimeValue;
  cityLabel: string;
  timezone: string;
  lat: number;
  lon: number;
  utc: number;
  locationLabel: string;
}

let uid = 0;
function newSubject(name: string, day: number, month: number, year: number): SubjectForm {
  return {
    id: `s${uid++}`,
    name,
    birthDate: { day, month, year },
    birthTime: { hour12: 9, minute: 30, isPM: true },
    cityLabel: "Los Angeles, USA",
    timezone: "America/Los_Angeles",
    lat: 34.0522,
    lon: -118.2437,
    utc: -7,
    locationLabel: "Los Angeles, USA",
  };
}

interface Layers {
  showConstellations: boolean;
  showGraticule: boolean;
  showPlanets: boolean;
  showCardinals: boolean;
  showMoon: boolean;
}

const LAYER_LABELS: { key: keyof Layers; label: string; hint: string }[] = [
  { key: "showConstellations", label: "Constellation lines", hint: "The figures joined star to star" },
  { key: "showGraticule", label: "Celestial grid", hint: "The curved coordinate mesh" },
  { key: "showPlanets", label: "Planets and luminaries", hint: "Where the Sun, Moon and planets stood" },
  { key: "showMoon", label: "Moon phase mark", hint: "A small lunar phase beside each name" },
  { key: "showCardinals", label: "Compass points", hint: "N E S W on the larger discs" },
];

const LAYOUTS: { id: FamilyLayout; name: string; hint: string }[] = [
  { id: "grid", name: "Constellation", hint: "Balanced grid" },
  { id: "row", name: "Row", hint: "Side by side" },
  { id: "stack", name: "Stack", hint: "One above the next" },
];

function sectionTitle(text: string) {
  return (
    <h2 className="al-panel-title">{text}</h2>
  );
}

function subjectFromProfile(name: string, birth: NonNullable<ReturnType<typeof studioBirth>>) {
  return { name, birthDate: birth.birthDate, birthTime: birth.birthTime, lat: birth.lat, lon: birth.lng,
    timezone: birth.timezone, utc: birth.utc, cityLabel: birth.city, locationLabel: birth.city };
}

export default function FamilySky() {
  const { profile } = useAuth();
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<SkyData | null>(null);

  const [subjects, setSubjects] = useState<SubjectForm[]>(() => {
    const first = newSubject(profile?.full_name ?? "Mira", 12, 6, 1990);
    const birth = studioBirth(profile?.birth);
    return [birth ? { ...first, ...subjectFromProfile(first.name, birth) } : first, newSubject("Arjun", 3, 11, 1988)];
  });

  // look
  const [themeId, setThemeId] = useState("midnight");
  const [font, setFont] = useState<TitleFontId>("serif");
  const [layout, setLayout] = useState<FamilyLayout>("grid");
  const [title, setTitle] = useState("The Constellation of Us");
  const [subtitle, setSubtitle] = useState("Every sky we were born under");
  const [layers, setLayers] = useState<Layers>({
    showConstellations: true,
    showGraticule: true,
    showPlanets: false,
    showCardinals: false,
    showMoon: true,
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

  const posterSubjects: FamilySubject[] = useMemo(
    () =>
      subjects.map((s) => {
        const h24 = s.birthTime.isPM
          ? s.birthTime.hour12 === 12
            ? 12
            : s.birthTime.hour12 + 12
          : s.birthTime.hour12 === 12
          ? 0
          : s.birthTime.hour12;
        const date = computeUtcDate(
          s.birthDate.day,
          s.birthDate.month,
          s.birthDate.year,
          h24,
          s.birthTime.minute,
          s.utc
        );
        return {
          id: s.id,
          name: s.name || "—",
          date,
          lat: s.lat,
          lon: s.lon,
          locationLabel: s.locationLabel,
          birthDate: s.birthDate,
          dateDisplay: formatDatePoster(s.birthDate, "short"),
        };
      }),
    [subjects]
  );

  const config: FamilyConfig = {
    subjects: posterSubjects,
    title,
    subtitle,
    themeId,
    font,
    layout,
    ...layers,
  };

  const update = (id: string, patch: Partial<SubjectForm>) =>
    setSubjects((list) =>
      list.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...patch };
        if (patch.birthDate || patch.birthTime || patch.timezone) {
          const dStr = toISODateString(next.birthDate);
          const tStr = to24hTimeString(next.birthTime);
          next.utc = resolveUtcOffsetHours(dStr, tStr, next.timezone || "UTC");
        }
        return next;
      })
    );

  const handleLocationSelect = (id: string, loc: LocationData) => {
    update(id, {
      cityLabel: loc.label,
      locationLabel: loc.label,
      lat: loc.lat,
      lon: loc.lon,
      timezone: loc.timezone,
      utc: loc.utcOffset,
    });
  };

  const addSubject = () => {
    if (subjects.length >= MAX_SUBJECTS) return;
    setSubjects((list) => [...list, newSubject("", 1, 1, 2000)]);
  };
  const removeSubject = (id: string) => {
    if (subjects.length <= MIN_SUBJECTS) return;
    setSubjects((list) => list.filter((s) => s.id !== id));
  };

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const base = `family-sky-${themeId}-${subjects.length}`;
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
          <p className="al-eyebrow">Family sky poster</p>
          <h1>A family of skies</h1>
          <p>
            Two to five people, each under the exact sky of the night they were born, gathered on
            one print. Made for nurseries, family gifts and pieces that remember someone.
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
                <ProtectedArt><FamilyPoster ref={svgRef} config={config} data={data} className="w-full h-auto" /></ProtectedArt>
              ) : (
                <div className="aspect-[3/4] flex items-center justify-center bg-card">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              Live preview · {subjects.length} skies from a real star catalogue
            </p>
          </motion.div>

          {/* controls */}
          <div className="min-w-0">
            {/* people */}
            <section className="al-panel">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2 className="al-panel-title !mb-0">The people · {subjects.length}</h2>
                <button
                  type="button"
                  onClick={addSubject}
                  disabled={subjects.length >= MAX_SUBJECTS}
                  className="al-btn al-ghost al-sm"
                >
                  <Plus className="w-3 h-3" /> Add person
                </button>
              </div>
              <div className="space-y-4">
                {subjects.map((s, i) => (
                  <div key={s.id} className="border border-border bg-background p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold">Sky {i + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeSubject(s.id)}
                        disabled={subjects.length <= MIN_SUBJECTS}
                        className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                        aria-label="Remove person"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <SavedSubjectPicker onPick={(name, birth) => update(s.id, subjectFromProfile(name, birth))} />
                      <label className="block">
                        <span className="al-label mb-1.5">Name</span>
                        <input
                          value={s.name}
                          onChange={(e) => update(s.id, { name: e.target.value })}
                          maxLength={24}
                          className={inputCls}
                          placeholder="Their name"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="al-label mb-1.5">Date</span>
                          <DatePicker
                            value={s.birthDate}
                            onChange={(d) => update(s.id, { birthDate: d })}
                          />
                        </div>
                        <div>
                          <span className="al-label mb-1.5">Time</span>
                          <TimePicker
                            value={s.birthTime}
                            onChange={(t) => update(s.id, { birthTime: t })}
                          />
                        </div>
                      </div>
                      <div>
                        <span className="al-label mb-1.5 !flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> City
                        </span>
                        <LocationAutocomplete
                          value={s.cityLabel}
                          onChange={(loc) => handleLocationSelect(s.id, loc)}
                          dateStr={toISODateString(s.birthDate)}
                          timeStr={to24hTimeString(s.birthTime)}
                        />
                      </div>
                      <details className="text-sm">
                        <summary className="cursor-pointer text-sm text-muted-foreground select-none py-1 hover:text-foreground">
                          Fine tune coordinates and caption
                          <span className="block al-num text-xs text-muted-foreground mt-0.5">
                            {s.lat.toFixed(2)}°, {s.lon.toFixed(2)}° · UTC {s.utc >= 0 ? `+${s.utc}` : s.utc}h
                          </span>
                        </summary>
                        <div className="grid grid-cols-3 gap-3 mt-3">
                          <label className="block min-w-0">
                            <span className="al-label mb-1.5">Latitude</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={s.lat}
                              onChange={(e) => update(s.id, { lat: Number(e.target.value) })}
                              className={inputCls}
                            />
                          </label>
                          <label className="block min-w-0">
                            <span className="al-label mb-1.5">Longitude</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={s.lon}
                              onChange={(e) => update(s.id, { lon: Number(e.target.value) })}
                              className={inputCls}
                            />
                          </label>
                          <label className="block min-w-0">
                            <span className="al-label mb-1.5">UTC offset</span>
                            <input
                              type="number"
                              step="0.25"
                              value={s.utc}
                              onChange={(e) => update(s.id, { utc: Number(e.target.value) })}
                              className={inputCls}
                            />
                          </label>
                        </div>
                        <label className="block mt-3">
                          <span className="al-label mb-1.5">Caption under the disc</span>
                          <input
                            value={s.locationLabel}
                            onChange={(e) => update(s.id, { locationLabel: e.target.value })}
                            maxLength={32}
                            className={inputCls}
                          />
                        </label>
                      </details>
                    </div>
                  </div>
                ))}
              </div>
              {subjects.length >= MAX_SUBJECTS && (
                <p className="text-xs text-muted-foreground mt-2">Up to five skies on one print.</p>
              )}
            </section>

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
                      className="h-14 mb-2 relative overflow-hidden"
                      style={{
                        background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg,
                      }}
                    >
                      {[
                        [18, 30, 2.2],
                        [34, 14, 1.4],
                        [52, 38, 1.8],
                        [70, 20, 2.6],
                        [86, 42, 1.2],
                        [58, 10, 1.1],
                        [8, 12, 1.3],
                        [78, 8, 1.6],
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
                      <span className="absolute inset-x-3 top-6 border-t" style={{ borderColor: t.constellation }} />
                    </div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground leading-snug mt-0.5">{t.tagline}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* layout */}
            <section className="al-panel">
              {sectionTitle("Arrangement")}
              <div className="grid grid-cols-3 gap-3">
                {LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={layout === l.id}
                    onClick={() => setLayout(l.id)}
                    className={`border bg-card p-3 flex flex-col items-center gap-2 transition-colors ${
                      layout === l.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <svg viewBox="0 0 24 32" className="w-6 h-8">
                      <rect x="1" y="1" width="22" height="30" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
                      {l.id === "grid" && (
                        <>
                          <circle cx="8" cy="12" r="4.5" fill="currentColor" opacity="0.8" />
                          <circle cx="16" cy="12" r="4.5" fill="currentColor" opacity="0.8" />
                          <circle cx="12" cy="22" r="4.5" fill="currentColor" opacity="0.8" />
                        </>
                      )}
                      {l.id === "row" && (
                        <>
                          <circle cx="7" cy="16" r="4.5" fill="currentColor" opacity="0.8" />
                          <circle cx="17" cy="16" r="4.5" fill="currentColor" opacity="0.8" />
                        </>
                      )}
                      {l.id === "stack" && (
                        <>
                          <circle cx="12" cy="9" r="4.5" fill="currentColor" opacity="0.8" />
                          <circle cx="12" cy="22" r="4.5" fill="currentColor" opacity="0.8" />
                        </>
                      )}
                    </svg>
                    <span className="text-sm">{l.name}</span>
                  </button>
                ))}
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
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={40}
                    className={inputCls}
                    placeholder="The Constellation of Us"
                  />
                </label>
                <label className="block">
                  <span className="al-label mb-1.5">Subtitle</span>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    maxLength={48}
                    className={inputCls}
                    placeholder="Every sky we were born under"
                  />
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
                        <span style={{ fontFamily: f.css }} className="block text-base leading-none">
                          Aa
                        </span>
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
      </main>
    </div>
  );
}
