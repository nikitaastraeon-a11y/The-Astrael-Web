import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, MapPin, Search, Check, BookmarkCheck } from "lucide-react";
import VedicChartTabs from "@/components/vedic/VedicChartTabs";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import { useAuth } from "@/contexts/AuthContext";
import { formBirth, writeDemo } from "@/lib/demoStore";
import { useSearchParams } from "react-router-dom";
import { peopleFor, relationLabel } from "@/lib/account";
import { astraeonApi } from "@/lib/astraeonApi";

const GEO = "https://geocoding-api.open-meteo.com/v1/search";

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
    <label className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/80 mb-2 block">
      {label}
    </label>
    {children}
  </div>
);

// ── Page ─────────────────────────────────────────────────────────────────────

export default function VedicChart() {
  const { user, profile } = useAuth();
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
  const [editing, setEditing]           = useState(false);
  const cityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const set = <K extends keyof Birth>(k: K, v: Birth[K]) =>
    setBirth((b) => ({ ...b, [k]: v }));

  // ── Fast autocomplete via Open-Meteo ──
  const searchCity = async (q: string) => {
    setSearching(true);
    try {
      const res = await fetch(`${GEO}?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
      const d = await res.json();
      setSuggestions(d.results ?? []);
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
    <div className="min-h-screen bg-background">
      <div className="pt-24 pb-20 px-6">
        {kundliData && !editing ? (
        /* ── Results: full-width chart, form tucked away ── */
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border border-border bg-card px-4 py-3.5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-xl text-foreground leading-none">{birth.name || "Your Kundli"}</span>
              <span className="font-mono text-[12px] text-muted-foreground">{pad2(birth.day)}/{pad2(birth.month)}/{birth.year}</span>
              <span className="font-mono text-[12px] text-muted-foreground">{pad2(birth.hour12)}:{pad2(birth.minute)} {birth.isPM ? "PM" : "AM"}</span>
              <span className="font-mono text-[12px] text-muted-foreground">{birth.city}</span>
            </div>
            <button onClick={() => setEditing(true)}
              className="font-mono text-[10px] tracking-[0.12em] uppercase text-foreground border border-border px-3 py-1.5 hover:bg-secondary/60 transition-colors shrink-0">
              ✎ Edit details
            </button>
          </div>
          <VedicChartTabs kundliData={kundliData} birth={birth} />
        </div>
        ) : (
        /* ── Form: first visit, or editing an existing chart ── */
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Intro */}
          <motion.div className="text-center lg:text-left lg:pt-6"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {editing && (
              <button onClick={() => setEditing(false)}
                className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground hover:text-foreground transition-colors mb-6 inline-flex items-center gap-1.5">
                ← Back to your chart
              </button>
            )}
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-muted-foreground mb-4">
              {person ? `Vedic Astrology · ${relationLabel(person)}` : "Vedic Astrology"}
            </p>
            <h1 className="font-tech text-5xl md:text-6xl font-light text-foreground mb-4 tracking-tight">
              {person ? `${person.name.split(" ")[0]}’s Kundli` : "Your Kundli"}
            </h1>
            <p className="font-body text-[15px] text-foreground/75 leading-[1.8] max-w-sm mx-auto lg:mx-0 mb-7">
              Enter the moment and place you were born. We compute the exact sky with
              the Swiss Ephemeris, the same engine professional astrologers trust.
            </p>
            <ul className="space-y-3 max-w-sm mx-auto lg:mx-0 text-left">
              {[
                ["☉", "Your Lagna, the sign rising in the east"],
                ["◈", "D1 Lagna + D9 Navamsa charts with live aspects"],
                ["☿", "Each planet's sign, house, nakshatra & dignity"],
                ["☽", "Vimshottari daśā, four levels deep"],
              ].map(([icon, text]) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="text-foreground/60 text-base leading-6 w-5 text-center shrink-0">{icon}</span>
                  <span className="font-body text-[14px] text-muted-foreground leading-6">{text}</span>
                </li>
              ))}
            </ul>
            <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground/60 mt-7">
              Lahiri Ayanāṃśa · Whole-Sign Houses
            </p>
          </motion.div>

          {/* Form card */}
          <motion.div className="w-full max-w-md mx-auto lg:mx-0 lg:ml-auto border border-border glass-card p-7 md:p-8 space-y-7"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>

            <Field label="Full Name">
              <input type="text" placeholder="Your name"
                value={birth.name}
                onChange={(e) => set("name", e.target.value)}
                className="w-full bg-secondary/40 border border-border px-3.5 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors" />
            </Field>

            <Field label="Date of Birth">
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
                  className="w-full bg-secondary/40 border border-border pl-9 pr-3.5 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors" />

                {/* Suggestions dropdown */}
                {showSug && suggestions.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 top-full mt-1.5 border border-border bg-card shadow-lg max-h-64 overflow-y-auto">
                    {suggestions.map((r, i) => (
                      <button key={`${r.name}-${i}`} type="button"
                        onMouseDown={(e) => { e.preventDefault(); pickCity(r); }}
                        className="w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-secondary/70 transition-colors border-b border-border/50 last:border-0">
                        <MapPin size={13} className="text-muted-foreground/60 mt-0.5 shrink-0" />
                        <span className="min-w-0">
                          <span className="font-mono text-[13px] text-foreground block truncate">{r.name}</span>
                          <span className="font-mono text-[10px] text-muted-foreground truncate block">
                            {[r.admin1, r.country].filter(Boolean).join(", ")}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {cityResolved && (
                <p className="font-mono text-[10px] text-muted-foreground/70 mt-2 flex items-center gap-2">
                  <span>{birth.lat.toFixed(3)}°, {birth.lng.toFixed(3)}°</span>
                  <span className="text-muted-foreground/40">·</span>
                  <span>{birth.tz_str}</span>
                </p>
              )}
            </Field>

            {/* Submit */}
            <div className="pt-1">
              <button onClick={generate} disabled={loading || searching}
                className="w-full py-4 bg-foreground text-background font-mono text-[11px] tracking-[0.25em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                {loading && <Loader2 size={13} className="animate-spin" />}
                {loading ? (warming ? "Warming up server…" : "Calculating planets…") : "Generate Kundli ✦"}
              </button>
              {loading && warming && (
                <p className="font-mono text-[10px] text-muted-foreground/70 text-center mt-2.5 leading-relaxed">
                  Free server waking up. The first chart of the day takes about 30s.
                </p>
              )}
              {error && (
                <p className="font-mono text-[10px] text-destructive mt-3 text-center">{error}</p>
              )}
              {saved && (
                <p className="font-mono text-[10px] text-muted-foreground mt-2.5 text-center flex items-center justify-center gap-1.5">
                  <BookmarkCheck size={11} className="text-foreground/60" />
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
