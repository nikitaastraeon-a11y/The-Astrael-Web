import { useState, useRef, useEffect } from "react";
import { Search, MapPin, Loader2, Check } from "lucide-react";
import { searchCities, labelForGeoResult, resolveUtcOffsetHours, type GeoResult } from "@/lib/birthsky/geocode";
import { CITIES, type City } from "@/lib/birthsky/cities";

export interface LocationData {
  city: string;
  label: string;
  lat: number;
  lon: number;
  timezone: string;
  utcOffset: number;
}

interface Props {
  value: string;
  onChange: (loc: LocationData) => void;
  dateStr?: string; // "YYYY-MM-DD"
  timeStr?: string; // "HH:MM"
  placeholder?: string;
  className?: string;
}

const POPULAR_CITIES: City[] = [
  { label: "Los Angeles, USA", lat: 34.0522, lon: -118.2437, utc: -8 },
  { label: "New York, USA", lat: 40.7128, lon: -74.006, utc: -5 },
  { label: "London, UK", lat: 51.5074, lon: -0.1278, utc: 0 },
  { label: "Paris, France", lat: 48.8566, lon: 2.3522, utc: 1 },
  { label: "Tokyo, Japan", lat: 35.6762, lon: 139.6503, utc: 9 },
  { label: "Mumbai, India", lat: 19.076, lon: 72.8777, utc: 5.5 },
  { label: "Sydney, Australia", lat: -33.8688, lon: 151.2093, utc: 10 },
  { label: "Dubai, UAE", lat: 25.2048, lon: 55.2708, utc: 4 },
];

export default function LocationAutocomplete({
  value,
  onChange,
  dateStr = "1996-06-27",
  timeStr = "21:26",
  placeholder = "Search any city in the world…",
  className = "",
}: Props) {
  const [inputVal, setInputVal] = useState(value);
  const [resolved, setResolved] = useState(Boolean(value));
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [showSug, setShowSug] = useState(false);
  const [searching, setSearching] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputVal(value);
    if (value) setResolved(true);
  }, [value]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      if (blurTimer.current) clearTimeout(blurTimer.current);
    };
  }, []);

  const runSearch = async (q: string) => {
    setSearching(true);
    try {
      const results = await searchCities(q);
      setSuggestions(results);
      setShowSug(true);
    } catch {
      setSuggestions([]);
    } finally {
      setSearching(false);
    }
  };

  const handleInputChange = (val: string) => {
    setInputVal(val);
    setResolved(false);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (val.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    debounceTimer.current = setTimeout(() => runSearch(val.trim()), 220);
  };

  const pickGeoResult = (r: GeoResult) => {
    const label = labelForGeoResult(r);
    const timezone = r.timezone || "UTC";
    const utcOffset = resolveUtcOffsetHours(dateStr, timeStr, timezone);

    setInputVal(label);
    setResolved(true);
    setShowSug(false);
    setSuggestions([]);

    onChange({
      city: r.name,
      label,
      lat: r.latitude,
      lon: r.longitude,
      timezone,
      utcOffset,
    });
  };

  const pickPresetCity = (c: City) => {
    const timezone =
      c.label.includes("India") ? "Asia/Kolkata"
      : c.label.includes("Los Angeles") ? "America/Los_Angeles"
      : c.label.includes("New York") ? "America/New_York"
      : c.label.includes("London") ? "Europe/London"
      : c.label.includes("Paris") ? "Europe/Paris"
      : c.label.includes("Tokyo") ? "Asia/Tokyo"
      : c.label.includes("Sydney") ? "Australia/Sydney"
      : c.label.includes("Dubai") ? "Asia/Dubai"
      : "UTC";

    const utcOffset = resolveUtcOffsetHours(dateStr, timeStr, timezone);

    setInputVal(c.label);
    setResolved(true);
    setShowSug(false);

    onChange({
      city: c.label.split(",")[0],
      label: c.label,
      lat: c.lat,
      lon: c.lon,
      timezone,
      utcOffset,
    });
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70 pointer-events-none">
          {searching ? (
            <Loader2 size={14} className="animate-spin text-foreground" />
          ) : resolved ? (
            <Check size={14} className="text-foreground/70" />
          ) : (
            <Search size={14} />
          )}
        </div>

        <input
          type="text"
          value={inputVal}
          placeholder={placeholder}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowSug(true)}
          onBlur={() => {
            blurTimer.current = setTimeout(() => setShowSug(false), 200);
          }}
          autoComplete="off"
          className="w-full bg-secondary/40 border border-border pl-9 pr-3.5 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors rounded-md"
        />
      </div>

      {/* Suggestions dropdown */}
      {showSug && (
        <div className="absolute z-30 left-0 right-0 top-full mt-1.5 border border-border bg-card shadow-2xl rounded-md max-h-64 overflow-y-auto backdrop-blur-md">
          {suggestions.length > 0 ? (
            <div>
              <div className="px-3 py-1.5 text-[9px] font-mono tracking-[0.2em] uppercase text-muted-foreground border-b border-border/40">
                Search Results
              </div>
              {suggestions.map((r, i) => (
                <button
                  key={`${r.name}-${r.latitude}-${i}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickGeoResult(r);
                  }}
                  className="w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-secondary/80 transition-colors border-b border-border/40 last:border-0"
                >
                  <MapPin size={13} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-mono text-[13px] text-foreground block truncate">{r.name}</span>
                    <span className="font-mono text-[10px] text-muted-foreground truncate block">
                      {[r.admin1, r.country].filter(Boolean).join(", ")}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : inputVal.trim().length < 2 ? (
            <div>
              <div className="px-3 py-1.5 text-[9px] font-mono tracking-[0.2em] uppercase text-muted-foreground border-b border-border/40">
                Popular Cities
              </div>
              {POPULAR_CITIES.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickPresetCity(c);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left hover:bg-secondary/80 transition-colors border-b border-border/40 last:border-0"
                >
                  <MapPin size={12} className="text-muted-foreground/60 shrink-0" />
                  <span className="font-mono text-[12px] text-foreground truncate">{c.label}</span>
                </button>
              ))}
            </div>
          ) : !searching ? (
            <div className="px-3.5 py-4 text-center text-xs font-mono text-muted-foreground">
              No matching cities found. Try another spelling.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
