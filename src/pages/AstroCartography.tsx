import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { formBirth } from "@/lib/demoStore";
import { Loader2 } from "lucide-react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Line,
  ZoomableGroup,
} from "react-simple-maps";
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
    key: "vedic" as const,
    name: "Vedic ACG",
    subtitle: "Gochar Bhugol",
    who: "Jyotish overlay",
    system: "Same geometry · Graha meanings + Dasha activation",
    desc: "Lines computed from your natal grahas' angular positions across the globe, interpreted through Jyotish graha meanings. Uses the classical 7 grahas plus Rahu and Ketu, no outer planets by default. Your active Mahadasha and Antardasha lines are highlighted.",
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
  const mode = "vedic" as const; // The Astrael is Vedic only
  const [vedicOuter, setVedicOuter] = useState(false); // add outer planets in Vedic mode
  const { profile } = useAuth();
  const [birth, setBirth]           = useState<Birth>(() => formBirth(DEFAULT, profile));
  const [cityInput, setCityInput]   = useState(() => formBirth(DEFAULT, profile).city);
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
        // Outer planets are optional in Vedic astrocartography.
        include_outer_planets: vedicOuter,
      });
      setData(result);
    } catch (e: any) {
      setError(e.message || "Could not generate map.");
    } finally { clearTimeout(warm); setLoading(false); setWarming(false); }
  }, [birth, cityOk, vedicOuter]);

  // Planets present in the result, deduplicated
  const planets = data
    ? [...new Set(data.features.map(f => f.properties.planet))]
    : [];

  const visibleFeatures = data?.features.filter(f =>
    !activePlanet || f.properties.planet === activePlanet
  ) ?? [];

  return (
    <div className="al-studio">
      <header className="al-studio-head">
        <p className="al-eyebrow">Locational astrology</p>
        <h1>Astrocartography</h1>
        <p>
          Forty planetary lines across the Earth, computed from true geocentric RA/Dec
          and Greenwich Apparent Sidereal Time. The most astronomically precise method available.
        </p>
      </header>

      {/* Mode */}
      {MODES.map(m => (
        <div key={m.key} className="al-panel max-w-3xl mb-8">
          <div className="flex items-start justify-between gap-3">
            <h3>{m.name}</h3>
            <span className="al-badge">{m.badge}</span>
          </div>
          <p className="text-sm text-muted-foreground">{m.subtitle} · {m.who}</p>
          <p className="text-sm text-muted-foreground mb-3">{m.system}</p>
          <p className="text-[15px] text-foreground/80">{m.desc}</p>
        </div>
      ))}

      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">

          {/* ── Form ── */}
          <div className="al-panel space-y-5 min-w-0">
            <h2>Birth details</h2>

            <div>
              <label className="al-label mb-2">Name</label>
              <input
                type="text" placeholder="Your name"
                value={birth.name}
                onChange={e => setBirth(b => ({ ...b, name: e.target.value }))}
                className="al-input"
              />
            </div>

            <div>
              <label className="al-label mb-2">Date of birth</label>
              <DatePicker
                value={{ day: birth.day, month: birth.month, year: birth.year }}
                onChange={d => setBirth(b => ({ ...b, day: d.day, month: d.month, year: d.year }))}
              />
            </div>

            <div>
              <label className="al-label mb-2">Time of birth</label>
              <TimePicker
                value={{ hour12: birth.hour12, minute: birth.minute, isPM: birth.isPM }}
                onChange={t => setBirth(b => ({ ...b, hour12: t.hour12, minute: t.minute, isPM: t.isPM }))}
              />
            </div>

            <div>
              <label className="al-label mb-2">Place of birth</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Start typing a city…"
                  value={cityInput}
                  onChange={e => handleCity(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSug(true)}
                  onBlur={() => setTimeout(() => setShowSug(false), 150)}
                  className="al-input"
                />
                {showSug && suggestions.length > 0 && (
                  <div className="absolute z-30 left-0 right-0 top-full mt-1 border border-border bg-card max-h-52 overflow-y-auto">
                    {suggestions.map((r, i) => (
                      <button key={i} type="button"
                        onMouseDown={e => { e.preventDefault(); pickCity(r); }}
                        className="w-full text-left px-3 py-2.5 hover:bg-secondary border-b border-border last:border-0">
                        <span className="text-sm text-foreground block">{r.name}</span>
                        <span className="text-xs text-muted-foreground">{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {cityOk && (
                <p className="al-num text-xs text-muted-foreground mt-1.5">
                  {birth.lat.toFixed(3)}°, {birth.lng.toFixed(3)}° · {birth.tz_str}
                </p>
              )}
            </div>

            {/* Optional outer planets */}
            {mode === "vedic" && (
              <button
                type="button"
                onClick={() => setVedicOuter(v => !v)}
                aria-pressed={vedicOuter}
                className="w-full flex items-start gap-3 text-left border border-border bg-background px-3.5 py-3 hover:border-foreground transition-colors"
              >
                <span className={`mt-0.5 w-4 h-4 border shrink-0 flex items-center justify-center ${
                  vedicOuter ? "border-foreground bg-foreground text-background" : "border-border"
                }`}>
                  {vedicOuter && <span className="text-[10px] leading-none">✓</span>}
                </span>
                <span>
                  <span className="text-sm font-semibold text-foreground block">Add outer planets</span>
                  <span className="text-xs text-muted-foreground leading-snug block mt-0.5">
                    Uranus, Neptune, Pluto. Non-traditional in Jyotish, off by default.
                  </span>
                </span>
              </button>
            )}

            <button
              onClick={generate}
              disabled={loading}
              className="al-btn w-full"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? (warming ? "Waking server…" : "Computing lines…") : "Generate map"}
            </button>
            {loading && warming && (
              <p className="text-xs text-muted-foreground text-center -mt-2">
                Free server waking up. The first call of the day takes about 30s.
              </p>
            )}
            {error && <p className="text-sm text-destructive text-center">{error}</p>}

            {/* Dasha overlay badge */}
            {data?.dasha_overlay?.mahadasha && (
              <div className="border border-border bg-background px-4 py-3">
                <p className="al-label mb-1.5">Active dasha</p>
                <p className="text-[15px] font-semibold text-foreground">
                  {data.dasha_overlay.mahadasha} MD · {data.dasha_overlay.antardasha ?? "—"} AD
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  These planet lines are highlighted on the map
                </p>
              </div>
            )}

            {/* Planet filter */}
            {data && (
              <div>
                <p className="al-label mb-3">Filter planet</p>
                <div className="al-tabs">
                  <button
                    type="button"
                    onClick={() => setActive(null)}
                    aria-pressed={!activePlanet}
                    className="al-tab"
                  >All</button>
                  {planets.map(p => {
                    const isActive = data.dasha_overlay.active_planets?.includes(p);
                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setActive(prev => prev === p ? null : p)}
                        aria-pressed={activePlanet === p}
                        className="al-tab flex items-center gap-1.5"
                      >
                        <span className="w-2 h-2 rounded-full inline-block shrink-0"
                          style={{ background: data.planet_colors[p] }} />
                        {p}
                        {isActive && mode === "vedic" && <span className="text-[10px] text-al-gold" aria-label="active dasha">★</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Map + tooltip ── */}
          <div className="space-y-4 min-w-0">
            <div className="relative border border-border bg-[#0a0a0a] overflow-hidden" style={{ aspectRatio: "2/1" }}>
              {!data && !loading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-sm text-[#8a8a8a] px-4 text-center">
                    Enter your birth details to draw your map
                  </p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#8a8a8a]">
                  <Loader2 className="animate-spin" size={20} />
                  <p className="text-sm">Computing 40 planetary lines…</p>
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
                <div className="absolute bottom-3 left-3 right-3 border border-border bg-card px-4 py-3 pointer-events-none">
                  <div className="flex items-start gap-3">
                    <PlanetGlyph name={hovered.planet} size={18} className="shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-foreground">{hovered.planet}</span>
                        <span className="text-xs text-muted-foreground">{hovered.angle_label}</span>
                        {hovered.is_dasha_active && mode === "vedic" && (
                          <span className="al-badge">Active dasha</span>
                        )}
                      </div>
                      <p className="text-sm text-foreground mb-1">{hovered.keyword}</p>
                      <p className="text-[13px] text-muted-foreground leading-snug">{hovered.theme}</p>
                      <p className="text-xs text-muted-foreground mt-1">{hovered.angle_meaning}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 px-1 text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="currentColor" strokeWidth="1.5" /></svg>
                <span className="text-xs">MC / ASC (solid)</span>
              </div>
              <div className="flex items-center gap-2">
                <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4,3" /></svg>
                <span className="text-xs">IC / DSC (dashed)</span>
              </div>
              {mode === "vedic" && (
                <div className="flex items-center gap-2">
                  <svg width="24" height="8" className="text-foreground"><line x1="0" y1="4" x2="24" y2="4" stroke="currentColor" strokeWidth="2.5" /></svg>
                  <span className="text-xs">Active dasha planet</span>
                </div>
              )}
            </div>

            {/* Parans */}
            {data && data.parans.length > 0 && (
              <div className="border border-border bg-card">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <p className="al-label">Parans, in mundo</p>
                  <p className="al-num text-xs text-muted-foreground">{data.parans.length} total</p>
                </div>
                <p className="text-sm text-muted-foreground px-4 py-2.5 border-b border-border">
                  Latitudes where two planetary lines are angular at the same moment. Their influence spans the whole circle of that latitude.
                </p>
                <div className="max-h-48 overflow-y-auto divide-y divide-border">
                  {data.parans
                    .filter(par => !activePlanet || par.planet1 === activePlanet || par.planet2 === activePlanet)
                    .slice(0, 60)
                    .map((par, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2">
                      <span className="al-num text-xs text-muted-foreground w-16 shrink-0">
                        {par.latitude > 0 ? `${par.latitude}°N` : `${Math.abs(par.latitude)}°S`}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: data.planet_colors[par.planet1] }} />
                        <span className="text-foreground">{par.planet1}</span>
                        <span className="text-xs text-muted-foreground">{par.angle1}</span>
                        <span className="text-xs text-muted-foreground mx-1">/</span>
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: data.planet_colors[par.planet2] }} />
                        <span className="text-foreground">{par.planet2}</span>
                        <span className="text-xs text-muted-foreground">{par.angle2}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
      </div>
    </div>
  );
}
