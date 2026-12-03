"use client";
import { searchCities } from "@/lib/birthsky/geocode";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, MapPin, Search, Check, BookmarkCheck } from "lucide-react";
import { ChartLayoutPicker, RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import { demoChart } from "@/lib/mockAstrology";
import VedicChartTabs from "@/components/vedic/VedicChartTabs";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import { useAuth } from "@/contexts/AuthContext";
import { formBirth, writeDemo } from "@/lib/demoStore";
import { useSearchParams } from "@/lib/router";
import { peopleFor, relationLabel } from "@/lib/account";
import { astraeonApi } from "@/lib/astraeonApi";


interface Birth {
  name: string;
  year: number; month: number; day: number;
  hour12: number; minute: number; isPM: boolean;
  city: string; lat: number; lng: number; tz_str: string;
}

interface GeoResult {
  name: string; latitude: number; longitude: number;
  timezone: string; country?: string; admin1?: string; country_code?: string;
}

const DEFAULT: Birth = {
  name: "", year: 0, month: 0, day: 0,
  hour12: 0, minute: 0, isPM: false,
  city: "", lat: 0, lng: 0, tz_str: "",
};

const to24h = (h12: number, isPM: boolean) => {
  if (!isPM && h12 === 12) return 0;
  if (isPM && h12 !== 12) return h12 + 12;
  return h12;
};

const labelFor = (r: GeoResult) =>
  [r.name, r.admin1, r.country].filter(Boolean).join(", ");

const pad2 = (n: number) => String(n).padStart(2, "0");

// ── Reusable field primitives ────────────────────────────────────────────────

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="al-label mb-2">
      {label}
    </label>
    {children}
  </div>
);

// ── Page ─────────────────────────────────────────────────────────────────────

function SampleChart() {
  const [layout, setLayout] = useState<ChartLayout>("diamond");
  const [sample] = useState(() => demoChart({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, lat: 28.61, lng: 77.21, tz_str: "Asia/Kolkata" }));
  return <figure className="mx-auto max-w-xs lg:mx-0">
    <figcaption className="mb-3 text-sm"><strong>Sample birth chart</strong><br />
      The mark “Asc” shows the sign rising on the eastern horizon at the moment of birth. Here it is {sample.ascendant.sign}, for Delhi at noon on 1 January 2000.
    </figcaption>
    <RashiDiagram title="Sample Kundli" layout={layout} ascendantSignId={sample.ascendant.sign_id} planets={sample.planets} />
    <ChartLayoutPicker value={layout} onChange={setLayout} />
  </figure>;
}

export default function VedicChart() {
  const { profile } = useAuth();
  const [params] = useSearchParams();
  return <ChartForm key={(profile?.id ?? "guest") + ":" + (params.get("person") ?? "")} />;
}

function ChartForm() {
  const { user, profile, saveBirth } = useAuth();
  // Signed-in users never retype their details: start from the saved profile.
  // ?person=<id> opens the chart of someone saved under People on the dashboard.
  const [params] = useSearchParams();
  const person = profile ? peopleFor(profile).find((p) => p.id === params.get("person")) : undefined;
  const subject = person && profile ? { ...profile, full_name: person.name, birth: person.birth } : profile;
  const [birth, setBirth]               = useState<Birth>(() => formBirth(DEFAULT, subject));
  const [cityInput, setCityInput]       = useState(() => subject?.birth?.city ?? "");
  const [cityResolved, setCityResolved] = useState(() => !!subject?.birth);
  const [suggestions, setSuggestions]   = useState<GeoResult[]>([]);
  const [showSug, setShowSug]           = useState(false);
  const [searching, setSearching]       = useState(false);
  const [loading, setLoading]           = useState(false);
  const [warming, setWarming]           = useState(false);
  const [kundliData, setKundliData]     = useState<any>(null);
  const [error, setError]               = useState("");
  const [saved, setSaved]               = useState(false);
  const [changeDetails, setChangeDetails] = useState(false);
  const showBirthFields = !subject?.birth || changeDetails;
  const [editing, setEditing]           = useState(false);
  const cityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const set = <K extends keyof Birth>(k: K, v: Birth[K]) =>
    setBirth((b) => ({ ...b, [k]: v }));

  // ── Fast autocomplete via Open-Meteo ──
  const searchCity = async (q: string) => {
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

  const handleCityChange = (val: string) => {
    setCityInput(val);
    setCityResolved(false);
    if (cityTimer.current) clearTimeout(cityTimer.current);
    if (val.trim().length < 2) { setSuggestions([]); setShowSug(false); return; }
    cityTimer.current = setTimeout(() => searchCity(val.trim()), 220);
  };

  const pickCity = (r: GeoResult) => {
    const label = labelFor(r);
    setBirth((b) => ({ ...b, city: label, lat: r.latitude, lng: r.longitude, tz_str: r.timezone }));
    setCityInput(label);
    setCityResolved(true);
    setShowSug(false);
    setSuggestions([]);
  };

  useEffect(() => () => {
    if (cityTimer.current) clearTimeout(cityTimer.current);
    if (blurTimer.current) clearTimeout(blurTimer.current);
  }, []);

  const generate = async () => {
    if (!birth.day || !birth.month || !birth.year) { setError("Please enter your date of birth."); return; }
    if (birth.hour12 === 0 && birth.minute === 0 && !birth.isPM) { setError("Please select your birth time."); return; }
    if (!cityResolved || !birth.city) { setError("Please search and select your birth city from the list."); return; }
    setLoading(true); setWarming(false); setError(""); setKundliData(null); setSaved(false);
    const warmTimer = setTimeout(() => setWarming(true), 6000);
    try {
      const data = await astraeonApi.kundli({
        name: birth.name,
        year: birth.year, month: birth.month, day: birth.day,
        hour: to24h(birth.hour12, birth.isPM), minute: birth.minute,
        lat: birth.lat, lng: birth.lng, tz_str: birth.tz_str || "AUTO",
      });
      setKundliData(data);
      setEditing(false);

      // Someone else's chart never replaces the visitor's own saved Kundli.
      if (user && !person) {
        // Demo mode: the saved Kundli lives in this browser (read back on /dashboard).
        saveBirth({ date: [birth.year, pad2(birth.month), pad2(birth.day)].join("-"), time: pad2(to24h(birth.hour12, birth.isPM)) + ":" + pad2(birth.minute), city: birth.city, lat: birth.lat, lng: birth.lng, timezone: birth.tz_str });
        writeDemo("kundli." + user.id, {
          name:         birth.name,
          birth_year:   birth.year,
          birth_month:  birth.month,
          birth_day:    birth.day,
          birth_hour:   to24h(birth.hour12, birth.isPM),
          birth_minute: birth.minute,
          city:         birth.city,
          lat:          birth.lat,
          lng:          birth.lng,
          tz_str:       birth.tz_str,
          kundli_data:  data,
          saved_at:     new Date().toISOString(),
        });
        setSaved(true);
      }
    } catch (e: any) {
      setError(e.message || "Failed to generate chart. Please try again.");
    } finally { clearTimeout(warmTimer); setLoading(false); setWarming(false); }
  };

  return (
    <div className="bg-background">
      <div className="al-studio">
        {kundliData && !editing ? (
        /* ── Results: full-width chart, form tucked away ── */
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border border-border bg-card px-4 py-3.5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-xl font-extrabold tracking-tight text-foreground leading-none">{birth.name || "Your Kundli"}</span>
              <span className="al-num text-sm text-muted-foreground">{pad2(birth.day)}/{pad2(birth.month)}/{birth.year}</span>
              <span className="al-num text-sm text-muted-foreground">{pad2(birth.hour12)}:{pad2(birth.minute)} {birth.isPM ? "PM" : "AM"}</span>
              <span className="text-sm text-muted-foreground">{birth.city}</span>
            </div>
            <button onClick={() => (setChangeDetails(true), setEditing(true))}
              className="al-btn al-ghost al-sm shrink-0">
              Edit details
            </button>
          </div>
          <VedicChartTabs kundliData={kundliData} birth={birth} />
        </div>
        ) : (
        /* ── Form: first visit, or editing an existing chart ── */
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Intro */}
          <motion.div className="min-w-0"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {editing && (
              <button onClick={() => setEditing(false)}
                className="al-link text-sm mb-6 inline-flex items-center gap-1.5">
                ← Back to your chart
              </button>
            )}
            <p className="al-eyebrow">
              {person ? `Vedic Astrology · ${relationLabel(person)}` : "Vedic Astrology"}
            </p>
            <h1 className="text-[clamp(2.2rem,5vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-foreground mb-4">
              {person ? `${person.name.split(" ")[0]}’s birth chart` : "Your Vedic birth chart"}
            </h1>
            <p className="text-[1.1rem] text-muted-foreground leading-[1.55] max-w-md mb-7">
              Your Kundli is a map of the sky at your birth. Add your birth time and place to see your Lagna, the sign rising in the east, plus your Moon sign and the twelve houses of your chart.
            </p>
            <div className="hidden lg:block"><SampleChart /></div>
            <details className="lg:hidden text-left"><summary className="al-link cursor-pointer">See a sample chart</summary><SampleChart /></details>
          </motion.div>

          {/* Form card */}
          <motion.div className="al-panel w-full max-w-md lg:ml-auto space-y-6"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>

            {!subject?.full_name && <Field label="Name (optional)">
              <input type="text" placeholder="Your name"
                value={birth.name}
                onChange={(e) => set("name", e.target.value)}
                className="al-input placeholder:text-muted-foreground" />
            </Field>}
            {!showBirthFields && <div className="space-y-2">
              <h2 className="font-semibold">Saved birth details for {subject.full_name}</h2>
              <p>{subject.birth.date} · {subject.birth.time}<br />{subject.birth.city}</p>
              <button type="button" className="al-link" onClick={() => setChangeDetails(true)}>Edit details</button>
            </div>}
            {showBirthFields && <><Field label="Date of Birth">
              <DatePicker
                value={{ day: birth.day, month: birth.month, year: birth.year }}
                onChange={(d) => setBirth((b) => ({ ...b, day: d.day, month: d.month, year: d.year }))}
              />
            </Field>

            <Field label="Time of Birth">
              <TimePicker
                value={{ hour12: birth.hour12, minute: birth.minute, isPM: birth.isPM }}
                onChange={(t) => setBirth((b) => ({ ...b, hour12: t.hour12, minute: t.minute, isPM: t.isPM }))}
              />
            </Field>

            <Field label="Place of Birth">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70 pointer-events-none">
                  {searching ? <Loader2 size={14} className="animate-spin" />
                    : cityResolved ? <Check size={14} className="text-foreground/60" />
                    : <Search size={14} />}
                </div>
                <input type="text" placeholder="Start typing a city…"
                  value={cityInput}
                  onChange={(e) => handleCityChange(e.target.value)}
                  onFocus={() => suggestions.length && setShowSug(true)}
                  onBlur={() => { blurTimer.current = setTimeout(() => setShowSug(false), 150); }}
                  autoComplete="off"
                  className="al-input !pl-9 placeholder:text-muted-foreground" />

                {/* Suggestions dropdown */}
                {showSug && suggestions.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 top-full mt-1.5 border border-border bg-card shadow-sm max-h-64 overflow-y-auto">
                    {suggestions.map((r, i) => (
                      <button key={`${r.name}-${i}`} type="button"
                        onMouseDown={e => e.preventDefault()} onClick={() => pickCity(r)}
                        className="w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-secondary/70 transition-colors border-b border-border/50 last:border-0">
                        <MapPin size={13} className="text-muted-foreground/60 mt-0.5 shrink-0" />
                        <span className="min-w-0">
                          <span className="text-[.92rem] text-foreground block truncate">{r.name}</span>
                          <span className="text-xs text-muted-foreground truncate block">
                            {[r.admin1, r.country].filter(Boolean).join(", ")}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {cityResolved && (
                <p className="al-num text-xs text-muted-foreground mt-2 flex flex-wrap items-center gap-2">
                  <span>{birth.lat.toFixed(3)}°, {birth.lng.toFixed(3)}°</span>
                  <span className="text-muted-foreground/40">·</span>
                  <span>{birth.tz_str}</span>
                </p>
              )}
            </Field></>}

            {/* Submit */}
            <div className="pt-1">
              <button onClick={generate} disabled={loading || searching}
                className="al-btn w-full">
                {loading && <Loader2 size={13} className="animate-spin" />}
                {loading ? (warming ? "Warming up server…" : "Calculating planets…") : "Create your birth chart"}
              </button>
              {loading && warming && (
                <p className="text-sm text-muted-foreground text-center mt-2.5 leading-relaxed">
                  Free server waking up. The first chart of the day takes about 30s.
                </p>
              )}
              {error && (
                <p className="text-sm text-destructive mt-3 text-center">{error}</p>
              )}
              {saved && (
                <p className="text-sm text-muted-foreground mt-2.5 text-center flex items-center justify-center gap-1.5">
                  <BookmarkCheck size={14} className="text-al-gold" />
                  Saved to your dashboard
                </p>
              )}
            </div>
          </motion.div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
