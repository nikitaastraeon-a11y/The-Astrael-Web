"use client";
import { searchCities } from "@/lib/birthsky/geocode";
import { useState, useCallback, useRef, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { formBirth } from "@/lib/demoStore";
import ProtectedArt from "@/components/ProtectedArt";
import { Loader2, Download, FileText, Plus, X } from "lucide-react";
import DatePicker from "@/components/vedic/DatePicker";
import TimePicker from "@/components/vedic/TimePicker";
import AcgPoster, { type AcgPosterConfig, type MatStyle, type LegendMode, type PosterCity } from "@/components/astroposter/AcgPoster";
import { ACG_THEMES, type OrientationId } from "@/lib/astroposter/themes";
import { PAPER_SIZES, resolveSize, DPI } from "@/lib/astroposter/sizes";
import { downloadPosterPng, downloadPosterPdf } from "@/lib/astroposter/export";
import { WORLD_CITIES, classifyCity, VERDICT_LABEL, type City } from "@/lib/astroposter/cities";
import { astraeonApi, AstroCartographyResponse } from "@/lib/astraeonApi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Birth {
  name: string;
  year: number; month: number; day: number;
  hour12: number; minute: number; isPM: boolean;
  city: string; lat: number; lng: number; tz_str: string;
}
const DEFAULT: Birth = {
  name: "Astra", year: 1998, month: 4, day: 26,
  hour12: 9, minute: 30, isPM: true,
  city: "Mumbai, India", lat: 19.076, lng: 72.8777, tz_str: "Asia/Kolkata",
};
const to24h = (h: number, pm: boolean) => (!pm && h === 12) ? 0 : (pm && h !== 12) ? h + 12 : h;
const fmtCoords = (lat: number, lng: number) =>
  `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? "E" : "W"}`;

interface GeoResult { name: string; latitude: number; longitude: number; timezone: string; country?: string; admin1?: string }
const labelFor = (r: GeoResult) => [r.name, r.admin1, r.country].filter(Boolean).join(", ");

const ORIENTATIONS: { id: OrientationId; name: string }[] = [
  { id: "landscape", name: "Landscape" }, { id: "portrait", name: "Portrait" }, { id: "square", name: "Square" },
];
const MATS: { id: MatStyle; name: string }[] = [
  { id: "none", name: "Full bleed" }, { id: "thin", name: "Thin" }, { id: "medium", name: "Medium" }, { id: "wide", name: "Wide" },
];
const LEGENDS: { id: LegendMode; name: string }[] = [
  { id: "off", name: "Off" }, { id: "bottom", name: "Bottom" }, { id: "left", name: "Left" }, { id: "right", name: "Right" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="al-panel space-y-5">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return <p className="al-label mb-2">{children}</p>;
}
function Check({ label, val, set }: { label: string; val: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" aria-pressed={val} onClick={() => set(!val)} className="w-full flex items-center gap-2.5 text-left">
      <span className={`w-4 h-4 border shrink-0 flex items-center justify-center ${val ? "border-foreground bg-foreground text-background" : "border-border"}`}>
        {val && <span className="text-[10px] leading-none">✓</span>}
      </span>
      <span className="text-sm text-foreground">{label}</span>
    </button>
  );
}
function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <input type="text" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        className="al-input" />
    </div>
  );
}
function Segment<T extends string>({ opts, val, set }: { opts: { id: T; name: string }[]; val: T; set: (v: T) => void }) {
  return (
    <div className="al-chips">
      {opts.map(o => (
        <button key={o.id} type="button" onClick={() => set(o.id)} aria-pressed={val === o.id}
          className="al-tab flex-1 min-w-[64px] px-2">
          {o.name}
        </button>
      ))}
    </div>
  );
}

export default function AstroPoster() {
  const svgRef = useRef<SVGSVGElement>(null);

  const mode = "vedic" as const; // The Astrael is Vedic only
  const [vedicOuter, setVedicOuter] = useState(false);
  const { profile } = useAuth();
  const [birth, setBirth] = useState<Birth>(() => formBirth(DEFAULT, profile));
  const [cityInput, setCityInput] = useState(() => formBirth(DEFAULT, profile).city);
  const [cityOk, setCityOk] = useState(true);
  const [suggestions, setSug] = useState<GeoResult[]>([]);
  const [showSug, setShowSug] = useState(false);
  const [loading, setLoading] = useState(false);
  const [warming, setWarming] = useState(false);
  const [data, setData] = useState<AstroCartographyResponse | null>(null);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState<"" | "png" | "pdf">("");

  // Look
  const [themeId, setThemeId] = useState("noir");
  const [orientation, setOrientation] = useState<OrientationId>("landscape");
  const [sizeId, setSizeId] = useState("A2");
  const [lineWeight, setLineWeight] = useState(3);
  const [matStyle, setMatStyle] = useState<MatStyle>("medium");
  const [frameRule, setFrameRule] = useState(true);
  const [showLand, setShowLand] = useState(true);
  const [showGraticule, setShowGraticule] = useState(true);
  const [showGlow, setShowGlow] = useState(true);
  const [only, setOnly] = useState<string[]>([]);

  // Personalize text
  const [title, setTitle] = useState("Astrocartography");
  const [name, setName] = useState(() => profile?.full_name ?? DEFAULT.name);
  const [birthLine, setBirthLine] = useState(() => `${MONTHS[birth.month - 1]} ${birth.day}, ${birth.year} · ${birth.city}`);
  const [coordsLine, setCoordsLine] = useState(() => fmtCoords(birth.lat, birth.lng));
  const [customLine, setCustomLine] = useState("");
  const [legend, setLegend] = useState<LegendMode>("bottom");

  // Cities
  const [citiesOn, setCitiesOn] = useState(true);
  const [cityVerdict, setCityVerdict] = useState(true);
  const [cityLabels, setCityLabels] = useState(true);
  const [enabledCities, setEnabledCities] = useState<Set<string>>(
    () => new Set(["New York", "London", "Tokyo", "Sydney", "Mumbai", "Bali", "San Francisco", "Rio de Janeiro"])
  );
  const [customCities, setCustomCities] = useState<City[]>([]);
  const [cityQuery, setCityQuery] = useState("");
  const [citySug, setCitySug] = useState<GeoResult[]>([]);

  // ── Birth-city autocomplete ────────────────────────────────────────────────
  const searchCity = async (q: string, into: (r: GeoResult[]) => void) => {
    try {
      into(await searchCities(q));
    } catch { /* ignore */ }
  };
  const handleCity = (v: string) => {
    setCityInput(v); setCityOk(false);
    if (v.length >= 2) setTimeout(() => searchCity(v, r => { setSug(r); setShowSug(true); }), 220);
    else { setSug([]); setShowSug(false); }
  };
  const pickCity = (r: GeoResult) => {
    const l = labelFor(r);
    setBirth(b => ({ ...b, city: l, lat: r.latitude, lng: r.longitude, tz_str: r.timezone }));
    setCityInput(l); setCityOk(true); setShowSug(false); setSug([]);
  };

  const generate = useCallback(async () => {
    if (!cityOk) { setError("Pick your birth city from the dropdown first."); return; }
    setLoading(true); setWarming(false); setError(""); setData(null); setOnly([]);
    const warm = setTimeout(() => setWarming(true), 6000);
    try {
      const result = await astraeonApi.astrocartography({
        name: birth.name, year: birth.year, month: birth.month, day: birth.day,
        hour: to24h(birth.hour12, birth.isPM), minute: birth.minute,
        lat: birth.lat, lng: birth.lng, tz_str: birth.tz_str || "AUTO",
        mode, include_parans: false, include_dasha_overlay: false,
        include_outer_planets: vedicOuter,
      });
      setData(result);
      // Refresh the personalization defaults from the chart just generated.
      setName(birth.name);
      setBirthLine(`${MONTHS[birth.month - 1]} ${birth.day}, ${birth.year} · ${birth.city}`);
      setCoordsLine(fmtCoords(birth.lat, birth.lng));
    } catch (e: any) {
      setError(e.message || "Could not generate map.");
    } finally { clearTimeout(warm); setLoading(false); setWarming(false); }
  }, [birth, cityOk, vedicOuter]);

  const size = resolveSize(PAPER_SIZES.find(s => s.id === sizeId)!, orientation);
  const natal = data?.natal_positions ?? [];
  const planets = useMemo(() => data ? [...new Set(data.features.map(f => f.properties.planet))] : [], [data]);

  // Classify every enabled city against the real lines.
  const posterCities: PosterCity[] = useMemo(() => {
    if (!data || !citiesOn) return [];
    const chosen: City[] = [
      ...WORLD_CITIES.filter(c => enabledCities.has(c.name)),
      ...customCities,
    ];
    return chosen.map(c => ({
      name: c.name, lat: c.lat, lon: c.lon,
      verdict: classifyCity(data.features, c.lat, c.lon).verdict,
    }));
  }, [data, citiesOn, enabledCities, customCities]);

  const config: AcgPosterConfig = {
    themeId, orientation, aspect: size.aspect,
    showLand, showGraticule, showGlow, showLines: true, lineWeight, onlyPlanets: only,
    matStyle, frameRule,
    title, name, birthLine, coordsLine, customLine,
    legend, cityVerdict, cityLabels,
  };

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const base = `astrocartography-${(name || "poster").replace(/\s+/g, "-").toLowerCase()}-${sizeId}-${orientation}`;
      if (kind === "png") await downloadPosterPng(svgRef.current, size, `${base}.png`);
      else await downloadPosterPdf(svgRef.current, size, `${base}.pdf`);
    } catch (e: any) { setError(e.message || "Export failed."); }
    finally { setExporting(""); }
  };

  const toggleCity = (n: string) =>
    setEnabledCities(prev => { const s = new Set(prev); s.has(n) ? s.delete(n) : s.add(n); return s; });
  const addCustomCity = (r: GeoResult) => {
    setCustomCities(prev => prev.some(c => c.name === r.name) ? prev : [...prev, { name: r.name, country: r.country ?? "", lat: r.latitude, lon: r.longitude }]);
    setCityQuery(""); setCitySug([]);
  };

  return (
    <div className="al-studio">
        <header className="al-studio-head">
          <p className="al-eyebrow">Wall art · 300 DPI</p>
          <h1>Astrocartography poster</h1>
          <p>
            Your planetary lines across the whole Earth, composed as a framable print. Add a mat,
            your name and birth details, every planet's sign and degree, and the cities that fall
            on your best (and hardest) lines. Export at true print resolution in any size.
          </p>
        </header>

        <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
          {/* ── Controls ── */}
          <div className="min-w-0">
            {/* Birth details */}
            <Section title="Birth details">
              <TextField label="Name" value={birth.name} onChange={v => setBirth(b => ({ ...b, name: v }))} placeholder="Your name" />
              <div><Label>Date of Birth</Label>
                <DatePicker value={{ day: birth.day, month: birth.month, year: birth.year }}
                  onChange={d => setBirth(b => ({ ...b, day: d.day, month: d.month, year: d.year }))} />
              </div>
              <div><Label>Time of Birth</Label>
                <TimePicker value={{ hour12: birth.hour12, minute: birth.minute, isPM: birth.isPM }}
                  onChange={t => setBirth(b => ({ ...b, hour12: t.hour12, minute: t.minute, isPM: t.isPM }))} />
              </div>
              <div>
                <Label>Place of Birth</Label>
                <div className="relative">
                  <input type="text" placeholder="Start typing a city…" value={cityInput}
                    onChange={e => handleCity(e.target.value)}
                    onFocus={() => suggestions.length > 0 && setShowSug(true)}
                    onBlur={() => setTimeout(() => setShowSug(false), 150)}
                    className="al-input" />
                  {showSug && suggestions.length > 0 && (
                    <div className="absolute z-30 left-0 right-0 top-full mt-1 border border-border bg-card max-h-52 overflow-y-auto">
                      {suggestions.map((r, i) => (
                        <button key={i} type="button" onMouseDown={e => { e.preventDefault(); pickCity(r); }}
                          className="w-full text-left px-3 py-2.5 hover:bg-secondary border-b border-border last:border-0">
                          <span className="text-sm text-foreground block">{r.name}</span>
                          <span className="text-xs text-muted-foreground">{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <Check label="Add outer planets (Uranus/Neptune/Pluto)" val={vedicOuter} set={setVedicOuter} />
              <button onClick={generate} disabled={loading}
                className="al-btn w-full">
                {loading && <Loader2 size={14} className="animate-spin" />}
                {loading ? (warming ? "Waking server…" : "Computing lines…") : data ? "Regenerate poster" : "Generate poster"}
              </button>
              {loading && warming && <p className="text-xs text-muted-foreground text-center -mt-2">Free server waking up. The first call takes about 30s.</p>}
              {error && <p className="text-sm text-destructive text-center">{error}</p>}
            </Section>

            {/* Aesthetic + size */}
            <Section title="The look">
              <div>
                <Label>Aesthetic</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ACG_THEMES.map(t => (
                    <button key={t.id} type="button" onClick={() => setThemeId(t.id)} aria-pressed={themeId === t.id}
                      className="al-tab text-left">
                      {t.name}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-snug">{ACG_THEMES.find(t => t.id === themeId)?.tagline}</p>
              </div>
              <div><Label>Orientation</Label><Segment opts={ORIENTATIONS} val={orientation} set={setOrientation as (v: string) => void} /></div>
              <div>
                <Label>Paper size · {DPI} DPI</Label>
                <div className="grid grid-cols-4 gap-2">
                  {PAPER_SIZES.map(s => (
                    <button key={s.id} type="button" onClick={() => setSizeId(s.id)} aria-pressed={sizeId === s.id}
                      className="al-tab px-1">
                      {s.name}
                    </button>
                  ))}
                </div>
                <p className="al-num text-xs text-muted-foreground mt-2">{size.wmm} × {size.hmm} mm · {size.wpx.toLocaleString("en-US")} × {size.hpx.toLocaleString("en-US")} px</p>
              </div>
              <div><Label>Line weight · {lineWeight.toFixed(1)}</Label>
                <input type="range" min={1} max={7} step={0.5} value={lineWeight} onChange={e => setLineWeight(parseFloat(e.target.value))} className="w-full accent-foreground" />
              </div>
            </Section>

            {/* Framing */}
            <Section title="Framing & margin">
              <div><Label>Mat / margin</Label><Segment opts={MATS} val={matStyle} set={setMatStyle as (v: string) => void} /></div>
              <Check label="Hairline frame around map" val={frameRule} set={setFrameRule} />
              <p className="text-xs text-muted-foreground leading-snug">A mat leaves clean paper around the map so it sits well in a frame, and makes room for text below.</p>
            </Section>

            {/* Map layers */}
            <Section title="Map layers">
              <Check label="Landmass" val={showLand} set={setShowLand} />
              <Check label="Coordinate grid" val={showGraticule} set={setShowGraticule} />
              <Check label="Line glow" val={showGlow} set={setShowGlow} />
              {data && (
                <div>
                  <Label>Show planets</Label>
                  <div className="al-chips">
                    <button type="button" onClick={() => setOnly([])} aria-pressed={only.length === 0} className="al-tab">All</button>
                    {planets.map(p => {
                      const on = only.length === 0 || only.includes(p);
                      return (
                        <button key={p} onClick={() => setOnly(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])}
                          type="button" className={`al-tab ${on ? "" : "text-muted-foreground"}`} aria-pressed={only.length > 0 && on}>{p}</button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Section>

            {/* Personalize text */}
            <Section title="Text & personalize">
              <TextField label="Title (small caps)" value={title} onChange={setTitle} placeholder="e.g. Astrocartography" />
              <TextField label="Name" value={name} onChange={setName} placeholder="Your name" />
              <TextField label="Birth line" value={birthLine} onChange={setBirthLine} placeholder="April 26, 1998 · Mumbai" />
              <TextField label="Coordinates line" value={coordsLine} onChange={setCoordsLine} placeholder="19.08° N, 72.88° E" />
              <TextField label="Custom line (quote, dedication…)" value={customLine} onChange={setCustomLine} placeholder="Optional" />
              <p className="text-xs text-muted-foreground">Leave a field empty to hide it. Use a Medium/Wide mat to give text room.</p>
              <div><Label>Planet sign & degrees</Label><Segment opts={LEGENDS} val={legend} set={setLegend as (v: string) => void} /></div>
            </Section>

            {/* Cities */}
            <Section title="Places on your lines">
              <Check label="Show city markers" val={citiesOn} set={setCitiesOn} />
              {citiesOn && (
                <>
                  <Check label="Colour by verdict (favourable / challenging)" val={cityVerdict} set={setCityVerdict} />
                  <Check label="Show city names" val={cityLabels} set={setCityLabels} />
                  {cityVerdict && (
                    <div className="flex gap-4 flex-wrap pt-1">
                      {(["favorable", "challenging", "neutral"] as const).map(v => (
                        <span key={v} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: v === "favorable" ? "#57a373" : v === "challenging" ? "#c05f47" : "var(--foreground)" }} />
                          {VERDICT_LABEL[v]}
                        </span>
                      ))}
                    </div>
                  )}
                  <div>
                    <Label>World cities</Label>
                    <div className="al-chips max-h-44 overflow-y-auto">
                      {WORLD_CITIES.map(c => {
                        const on = enabledCities.has(c.name);
                        return (
                          <button key={c.name} onClick={() => toggleCity(c.name)}
                            type="button" aria-pressed={on} className="al-tab">{c.name}</button>
                        );
                      })}
                    </div>
                  </div>
                  {customCities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {customCities.map((c, i) => (
                        <span key={i} className="al-badge al-badge--ink">
                          {c.name}
                          <button type="button" aria-label={`Remove ${c.name}`} onClick={() => setCustomCities(prev => prev.filter((_, j) => j !== i))}><X size={11} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div>
                    <Label>Add any city</Label>
                    <div className="relative">
                      <input type="text" value={cityQuery} placeholder="Search a city to add…"
                        onChange={e => { setCityQuery(e.target.value); if (e.target.value.length >= 2) setTimeout(() => searchCity(e.target.value, setCitySug), 220); else setCitySug([]); }}
                        className="al-input" />
                      {citySug.length > 0 && (
                        <div className="absolute z-30 left-0 right-0 top-full mt-1 border border-border bg-card max-h-48 overflow-y-auto">
                          {citySug.map((r, i) => (
                            <button key={i} type="button" onMouseDown={e => { e.preventDefault(); addCustomCity(r); }}
                              className="w-full text-left px-3 py-2 hover:bg-secondary border-b border-border last:border-0 flex items-center gap-2">
                              <Plus size={12} className="text-muted-foreground" />
                              <span className="text-sm text-foreground">{r.name}</span>
                              <span className="text-xs text-muted-foreground">{[r.admin1, r.country].filter(Boolean).join(", ")}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </Section>

            {/* Export */}
            <Section title="Download">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => doExport("png")} disabled={!data || !!exporting}
                  className="al-btn al-ghost al-sm">
                  {exporting === "png" ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />} PNG
                </button>
                <button onClick={() => doExport("pdf")} disabled={!data || !!exporting}
                  className="al-btn al-ghost al-sm">
                  {exporting === "pdf" ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} />} PDF
                </button>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">PNG at exact {sizeId} pixels @ {DPI} DPI · PDF at true {size.wmm}×{size.hmm} mm.</p>
            </Section>
          </div>

          {/* ── Live preview ── */}
          <div className="lg:sticky lg:top-24 min-w-0">
            <div className="al-canvas min-h-[60vh]">
              {!data && !loading && (
                <p className="text-sm text-muted-foreground text-center">
                  Enter birth details and generate<br />to preview your poster
                </p>
              )}
              {loading && (
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <Loader2 className="animate-spin" size={22} />
                  <p className="text-sm">Computing planetary lines…</p>
                </div>
              )}
              {data && (
                <div className="border border-border" style={{ maxWidth: "100%", maxHeight: "80vh", aspectRatio: `${size.wmm} / ${size.hmm}`, width: size.aspect >= 1 ? "100%" : "auto", height: size.aspect >= 1 ? "auto" : "80vh" }}>
                  <ProtectedArt className="w-full h-full"><AcgPoster ref={svgRef} config={config} features={data.features} natal={natal} cities={posterCities} className="w-full h-full block" /></ProtectedArt>
                </div>
              )}
            </div>
          </div>
        </div>
    </div>
  );
}
