import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Line,
  ZoomableGroup,
} from "react-simple-maps";
import Navbar from "@/components/Navbar";
import PlanetGlyph from "@/components/vedic/PlanetGlyph";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import { astraeonApi, AstroCartographyResponse, ACGFeature } from "@/lib/astraeonApi";

// Natural Earth 110m — served from CDN, lightweight (~70 KB)
const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const GEO_OPEN = "https://geocoding-api.open-meteo.com/v1/search";

// ── Mode descriptor cards ───────────────────────────────────────────────────

const MODES = [
  {
    key: "western" as const,
    name: "Western ACG",
    subtitle: "AstroCartoGraphy",
    who: "Jim Lewis, 1976",
    system: "Tropical zodiac · Universal interpretation",
    desc: "The original technique. Lines are computed from your natal planets' angular positions across the globe. Includes the outer planets Uranus, Neptune and Pluto, as modern Western practice expects.",
    badge: "12 bodies",
  },
  {
    key: "vedic" as const,
    name: "Vedic ACG",
    subtitle: "Gochar Bhugol",
    who: "Jyotish overlay",
    system: "Same geometry · Graha meanings + Dasha activation",
    desc: "Identical line positions, the geometry is zodiac-independent. Interpreted through Jyotish graha meanings. Uses the classical 7 grahas plus Rahu and Ketu, no outer planets by default. Your active Mahadasha and Antardasha lines are highlighted.",
    badge: "9 grahas",
  },
];

// ── Birth form defaults ─────────────────────────────────────────────────────

interface Birth {
  name: string;
  year: number; month: number; day: number;
  hour12: number; minute: number; isPM: boolean;
  city: string; lat: number; lng: number; tz_str: string;
}

const DEFAULT: Birth = {
  name: "", year: 2002, month: 3, day: 4,
  hour12: 6, minute: 31, isPM: true,
  city: "Nagpur, Maharashtra, India", lat: 21.1458, lng: 79.0882, tz_str: "Asia/Kolkata",
};

const to24h = (h: number, pm: boolean) => (!pm && h === 12) ? 0 : (pm && h !== 12) ? h + 12 : h;

interface GeoResult { name: string; latitude: number; longitude: number; timezone: string; country?: string; admin1?: string }
const labelFor = (r: GeoResult) => [r.name, r.admin1, r.country].filter(Boolean).join(", ");

// ── Angle styling ───────────────────────────────────────────────────────────

const ANGLE_STYLE: Record<string, { dash: string; opacity: number }> = {
  MC:  { dash: "none",   opacity: 1.0 },
  IC:  { dash: "4,3",   opacity: 0.75 },
  ASC: { dash: "none",   opacity: 1.0 },
  DSC: { dash: "4,3",   opacity: 0.75 },
};

// ── Main page ───────────────────────────────────────────────────────────────

export default function AstroCartography() {
  const [mode, setMode]             = useState<"western" | "vedic">("vedic");
  const [vedicOuter, setVedicOuter] = useState(false); // add outer planets in Vedic mode
  const [birth, setBirth]           = useState<Birth>(DEFAULT);
  const [cityInput, setCityInput]   = useState(DEFAULT.city);
  const [cityOk, setCityOk]         = useState(true);
  const [suggestions, setSug]       = useState<GeoResult[]>([]);
  const [showSug, setShowSug]       = useState(false);
  const [searching, setSearching]   = useState(false);
  const [loading, setLoading]       = useState(false);
  const [warming, setWarming]       = useState(false);
  const [data, setData]             = useState<AstroCartographyResponse | null>(null);
  const [error, setError]           = useState("");
  const [hovered, setHovered]       = useState<ACGFeature["properties"] | null>(null);
  const [activePlanet, setActive]   = useState<string | null>(null);

  // City autocomplete
  const searchCity = async (q: string) => {
    setSearching(true);
    try {
      const res = await fetch(`${GEO_OPEN}?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
      const d = await res.json();
      setSug(d.results ?? []);
      setShowSug(true);
    } finally { setSearching(false); }
  };

  const handleCity = (v: string) => {
    setCityInput(v); setCityOk(false);
    if (v.length >= 2) setTimeout(() => searchCity(v), 220);
    else { setSug([]); setShowSug(false); }
  };

  const pickCity = (r: GeoResult) => {
    const label = labelFor(r);
    setBirth(b => ({ ...b, city: label, lat: r.latitude, lng: r.longitude, tz_str: r.timezone }));
    setCityInput(label); setCityOk(true); setShowSug(false); setSug([]);
  };

  const generate = useCallback(async () => {
    if (!cityOk) { setError("Pick your birth city from the dropdown first."); return; }
    setLoading(true); setWarming(false); setError(""); setData(null); setActive(null);
    const warm = setTimeout(() => setWarming(true), 6000);
    try {
      const result = await astraeonApi.astrocartography({
        name: birth.name,
        year: birth.year, month: birth.month, day: birth.day,
        hour: to24h(birth.hour12, birth.isPM), minute: birth.minute,
        lat: birth.lat, lng: birth.lng, tz_str: birth.tz_str || "AUTO",
        mode, include_parans: true, include_dasha_overlay: true,
        // Western always includes outer planets; Vedic follows the toggle.
        include_outer_planets: mode === "vedic" ? vedicOuter : true,
      });
      setData(result);
    } catch (e: any) {
      setError(e.message || "Could not generate map.");
    } finally { clearTimeout(warm); setLoading(false); setWarming(false); }
  }, [birth, mode, cityOk, vedicOuter]);

  // Planets present in the result, deduplicated
  const planets = data
    ? [...new Set(data.features.map(f => f.properties.planet))]
    : [];

  const visibleFeatures = data?.features.filter(f =>
    !activePlanet || f.properties.planet === activePlanet
  ) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20 px-6 max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-muted-foreground mb-3">
            Locational Astrology · In Mundo
          </p>
          <h1 className="font-tech text-5xl md:text-6xl font-light text-foreground mb-3 tracking-tight">
            Astrocartography
          </h1>
          <p className="font-body text-[15px] text-foreground/70 leading-[1.8] max-w-2xl mb-8">
            Forty planetary lines across the Earth — computed from true geocentric RA/Dec
            and Greenwich Apparent Sidereal Time. The most astronomically precise method available.
          </p>
        </motion.div>

        {/* Mode selector */}
        <div className="grid md:grid-cols-2 gap-4 mb-10 max-w-3xl">
          {MODES.map(m => (
            <button
              key={m.key}
              onClick={() => setMode(m.key)}
              className={`text-left p-5 border transition-all ${
                mode === m.key
                  ? "border-foreground bg-foreground/5"
                  : "border-border hover:border-foreground/40"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-tech text-[18px] text-foreground">{m.name}</span>
                <span className={`font-mono text-[9px] tracking-[0.18em] uppercase px-2 py-0.5 border ${
                  mode === m.key ? "border-foreground text-foreground" : "border-border text-muted-foreground"
                }`}>{m.badge}</span>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground/80 mb-2">{m.subtitle} · {m.who}</p>
              <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground/60 mb-3">{m.system}</p>
              <p className="font-body text-[13px] text-foreground/65 leading-[1.7]">{m.desc}</p>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[340px_1fr] gap-8 items-start">

          {/* ── Form ── */}
          <div className="border border-border bg-card p-6 space-y-6">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Birth details</p>

            <div>
              <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/80 mb-2 block">Name</label>
              <input
                type="text" placeholder="Your name"
                value={birth.name}
                onChange={e => setBirth(b => ({ ...b, name: e.target.value }))}
                className="w-full bg-secondary/40 border border-border px-3 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 transition-colors"
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/80 mb-2 block">Date of Birth</label>
              <DatePicker
                value={{ day: birth.day, month: birth.month, year: birth.year }}
                onChange={d => setBirth(b => ({ ...b, day: d.day, month: d.month, year: d.year }))}
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/80 mb-2 block">Time of Birth</label>
              <TimePicker
                value={{ hour12: birth.hour12, minute: birth.minute, isPM: birth.isPM }}
                onChange={t => setBirth(b => ({ ...b, hour12: t.hour12, minute: t.minute, isPM: t.isPM }))}
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/80 mb-2 block">Place of Birth</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Start typing a city…"
                  value={cityInput}
                  onChange={e => handleCity(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSug(true)}
                  onBlur={() => setTimeout(() => setShowSug(false), 150)}
                  className="w-full bg-secondary/40 border border-border px-3 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 transition-colors"
                />
                {showSug && suggestions.length > 0 && (
                  <div className="absolute z-30 left-0 right-0 top-full mt-1 border border-border bg-card shadow-lg max-h-52 overflow-y-auto">
                    {suggestions.map((r, i) => (
                      <button key={i} type="button"
                        onMouseDown={e => { e.preventDefault(); pickCity(r); }}
                        className="w-full text-left px-3 py-2.5 hover:bg-secondary/70 border-b border-border/40 last:border-0">
                        <span className="font-mono text-[12px] text-foreground block">{r.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {cityOk && (
                <p className="font-mono text-[10px] text-muted-foreground/60 mt-1.5">
                  {birth.lat.toFixed(3)}°, {birth.lng.toFixed(3)}° · {birth.tz_str}
                </p>
              )}
            </div>

            {/* Outer-planet toggle: only meaningful in Vedic mode (Western always includes them) */}
            {mode === "vedic" && (
              <button
                type="button"
                onClick={() => setVedicOuter(v => !v)}
                className="w-full flex items-start gap-3 text-left border border-border px-3.5 py-3 hover:border-foreground/40 transition-colors"
              >
                <span className={`mt-0.5 w-4 h-4 border shrink-0 flex items-center justify-center ${
                  vedicOuter ? "border-foreground bg-foreground text-background" : "border-border"
                }`}>
                  {vedicOuter && <span className="text-[10px] leading-none">✓</span>}
                </span>
                <span>
                  <span className="font-mono text-[11px] text-foreground block">Add outer planets</span>
                  <span className="font-mono text-[10px] text-muted-foreground/70 leading-snug block mt-0.5">
                    Uranus, Neptune, Pluto. Non-traditional in Jyotish, off by default.
                  </span>
                </span>
              </button>
            )}

            <button
              onClick={generate}
              disabled={loading}
              className="w-full py-3.5 bg-foreground text-background font-mono text-[11px] tracking-[0.25em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={13} className="animate-spin" />}
              {loading ? (warming ? "Waking server…" : "Computing lines…") : "Generate Map ✦"}
            </button>
            {loading && warming && (
              <p className="font-mono text-[10px] text-muted-foreground/60 text-center -mt-3">
                Free server waking up — first call of the day takes ~30s.
              </p>
            )}
            {error && <p className="font-mono text-[10px] text-destructive text-center">{error}</p>}

            {/* Dasha overlay badge */}
            {data?.dasha_overlay?.mahadasha && (
              <div className="border border-border px-4 py-3 bg-secondary/20">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground mb-1.5">Active Dasha</p>
                <p className="font-mono text-[13px] text-foreground">
                  {data.dasha_overlay.mahadasha} MD · {data.dasha_overlay.antardasha ?? "—"} AD
                </p>
                <p className="font-mono text-[10px] text-muted-foreground/70 mt-1">
                  {mode === "vedic" ? "These planet lines are highlighted on the map" : "Switch to Vedic mode to see dasha activation"}
                </p>
              </div>
            )}

            {/* Planet filter */}
            {data && (
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground mb-3">Filter planet</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setActive(null)}
                    className={`font-mono text-[10px] px-2.5 py-1.5 border transition-colors ${
                      !activePlanet ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/50"
                    }`}
                  >All</button>
                  {planets.map(p => {
                    const isActive = data.dasha_overlay.active_planets?.includes(p);
                    return (
                      <button
                        key={p}
                        onClick={() => setActive(prev => prev === p ? null : p)}
                        className={`flex items-center gap-1.5 font-mono text-[10px] px-2.5 py-1.5 border transition-colors ${
                          activePlanet === p ? "border-foreground bg-foreground text-background"
                          : isActive && mode === "vedic" ? "border-foreground/60 text-foreground"
                          : "border-border text-muted-foreground hover:border-foreground/40"
                        }`}
                        style={activePlanet === p ? {} : { borderColor: data.planet_colors[p] + "60" }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full inline-block shrink-0"
                          style={{ background: data.planet_colors[p] }} />
                        {p}
                        {isActive && mode === "vedic" && <span className="text-[8px]">★</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Map + tooltip ── */}
          <div className="space-y-4">
            <div className="relative border border-border bg-[#0a0a0a] overflow-hidden" style={{ aspectRatio: "2/1" }}>
              {!data && !loading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted-foreground/40">
                    Enter birth details to generate your map
                  </p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground/60">
                  <Loader2 className="animate-spin" size={20} />
                  <p className="font-mono text-[11px] tracking-[0.15em] uppercase">Computing 40 planetary lines…</p>
                </div>
              )}

              <ComposableMap
                projection="geoEquirectangular"
                width={800}
                height={400}
                style={{ width: "100%", height: "100%" }}
              >
                <ZoomableGroup zoom={1}>
                  {/* World outlines */}
                  <Geographies geography={GEO_URL}>
                    {({ geographies }) =>
                      geographies.map(geo => (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          fill="#111111"
                          stroke="#2a2a2a"
                          strokeWidth={0.4}
                          style={{ default: { outline: "none" }, hover: { outline: "none" }, pressed: { outline: "none" } }}
                        />
                      ))
                    }
                  </Geographies>

                  {/* Planetary lines */}
                  {visibleFeatures.map((feat, i) => {
                    const p = feat.properties;
                    const style = ANGLE_STYLE[p.angle];
                    const isActive = p.is_dasha_active && mode === "vedic";
                    const color = isActive ? "#ffffff" : p.color;
                    const width = isActive ? 1.5 : activePlanet === p.planet ? 1.2 : 0.7;
                    const opacity = isActive ? 1 : activePlanet ? (activePlanet === p.planet ? style.opacity : 0.15) : style.opacity * 0.8;

                    return (
                      <Line
                        key={i}
                        coordinates={feat.geometry.coordinates as [number, number][]}
                        stroke={color}
                        strokeWidth={width}
                        strokeOpacity={opacity}
                        strokeDasharray={style.dash}
                        strokeLinecap="round"
                        onMouseEnter={() => setHovered(p)}
                        onMouseLeave={() => setHovered(null)}
                        style={{ cursor: "pointer" }}
                      />
                    );
                  })}
                </ZoomableGroup>
              </ComposableMap>

              {/* Hover tooltip */}
              {hovered && (
                <div className="absolute bottom-3 left-3 right-3 border border-border/80 bg-background/95 backdrop-blur-sm px-4 py-3 pointer-events-none">
                  <div className="flex items-start gap-3">
                    <PlanetGlyph name={hovered.planet} size={18} className="shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="font-mono text-[12px] text-foreground">{hovered.planet}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{hovered.angle_label}</span>
                        {hovered.is_dasha_active && mode === "vedic" && (
                          <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-foreground/60 border border-foreground/30 px-1.5 py-0.5">Active Dasha</span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-foreground/80 mb-1">{hovered.keyword}</p>
                      <p className="font-body text-[12px] text-muted-foreground leading-snug">{hovered.theme}</p>
                      <p className="font-mono text-[10px] text-muted-foreground/50 mt-1">{hovered.angle_meaning}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 px-1">
              <div className="flex items-center gap-2">
                <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="#888" strokeWidth="1.5" /></svg>
                <span className="font-mono text-[10px] text-muted-foreground">MC / ASC (solid)</span>
              </div>
              <div className="flex items-center gap-2">
                <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="#888" strokeWidth="1.5" strokeDasharray="4,3" /></svg>
                <span className="font-mono text-[10px] text-muted-foreground">IC / DSC (dashed)</span>
              </div>
              {mode === "vedic" && (
                <div className="flex items-center gap-2">
                  <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="white" strokeWidth="2" /></svg>
                  <span className="font-mono text-[10px] text-muted-foreground">Active dasha planet</span>
                </div>
              )}
            </div>

            {/* Parans */}
            {data && data.parans.length > 0 && (
              <div className="border border-border bg-card">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
                    Parans — in mundo
                  </p>
                  <p className="font-mono text-[10px] text-muted-foreground/60">{data.parans.length} total</p>
                </div>
                <p className="font-body text-[12px] text-muted-foreground/70 px-4 py-2.5 border-b border-border/50">
                  Latitudes where two planetary lines are simultaneously angular — their influence spans the entire circle of that latitude worldwide.
                </p>
                <div className="max-h-48 overflow-y-auto divide-y divide-border/40">
                  {data.parans
                    .filter(par => !activePlanet || par.planet1 === activePlanet || par.planet2 === activePlanet)
                    .slice(0, 60)
                    .map((par, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2">
                      <span className="font-mono text-[11px] text-muted-foreground/80 w-14 shrink-0">
                        {par.latitude > 0 ? `${par.latitude}°N` : `${Math.abs(par.latitude)}°S`}
                      </span>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: data.planet_colors[par.planet1] }} />
                        <span className="font-mono text-[11px] text-foreground">{par.planet1}</span>
                        <span className="font-mono text-[10px] text-muted-foreground/60">{par.angle1}</span>
                        <span className="font-mono text-[10px] text-muted-foreground/40 mx-1">/</span>
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: data.planet_colors[par.planet2] }} />
                        <span className="font-mono text-[11px] text-foreground">{par.planet2}</span>
                        <span className="font-mono text-[10px] text-muted-foreground/60">{par.angle2}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
