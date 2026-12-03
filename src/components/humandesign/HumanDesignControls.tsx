import { useAuth } from "@/contexts/AuthContext";
import { searchCities, type GeoResult } from "@/lib/birthsky/geocode";
import React, { useState } from "react";
import { HumanDesignChartData } from "./humanDesignData";
import { exampleChart, HUMAN_DESIGN_EXAMPLES } from "@/lib/humanDesign";

const typeLabel = (type: string) => type.charAt(0) + type.slice(1).toLowerCase();
/** "Ra Uru Hu (5/1 Manifestor)", from the calculated chart so the label always matches it. */
const EXAMPLE_OPTIONS = HUMAN_DESIGN_EXAMPLES.map((ex) => {
  const chart = exampleChart(ex.id)!;
  return { id: ex.id, label: `${ex.name} (${chart.profile} ${typeLabel(chart.type)})` };
});
import {
  Sparkles,
  Download,
  Copy,
  Check,
  FileImage,
  FileText,
  MapPin,
  Calendar,
  Clock,
  User,
  Search,
  Layers,
  Award,
} from "lucide-react";

interface HumanDesignControlsProps {
  currentData: HumanDesignChartData;
  onSelectPreset: (presetId: string) => void;
  onGenerateCustom: (formData: {
    name: string;
    birthDate: string;
    birthTime: string;
    birthPlace: string;
    lat?: number;
    lng?: number;
    timezone?: string;
  }) => void;
  onExportSVG: () => void;
  onExportPNG: () => void;
  onExportPDF: () => void;
  onCopyJSON: () => void;
  isCalculating?: boolean;
  error?: string;
}


export const HumanDesignControls: React.FC<HumanDesignControlsProps> = ({
  currentData,
  onSelectPreset,
  onGenerateCustom,
  onExportSVG,
  onExportPNG,
  onExportPDF,
  onCopyJSON,
  isCalculating = false,
  error = "",
}) => {
  const { profile } = useAuth();
  const birth = profile?.birth;
  // Form fields
  // Prefilled only from the visitor's own saved details, never from an example chart.
  const [name, setName] = useState(profile?.full_name || "");
  const [date, setDate] = useState(birth?.date || "");
  const [time, setTime] = useState(birth?.time || "");
  const [placeQuery, setPlaceQuery] = useState(birth?.city || "");

  // Geocoding autocompletion state
  const [geoResults, setGeoResults] = useState<GeoResult[]>([]);
  const [searchingGeo, setSearchingGeo] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{
    lat: number;
    lng: number;
    tz?: string;
  } | null>(birth ? { lat: birth.lat, lng: birth.lng, tz: birth.timezone } : null);

  const [copiedJson, setCopiedJson] = useState(false);

  // Search geocoding
  const handleSearchPlace = async (q: string) => {
    setPlaceQuery(q);
    setSelectedCoords(null); // a typed place must be chosen again from the list
    if (q.trim().length < 3) {
      setGeoResults([]);
      return;
    }
    try {
      setSearchingGeo(true);
      setGeoResults(await searchCities(q));
    } catch {
      // Graceful fallback
    } finally {
      setSearchingGeo(false);
    }
  };

  const handleSelectLocation = (loc: GeoResult) => {
    const label = `${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ""}, ${loc.country || ""}`;
    setPlaceQuery(label);
    setSelectedCoords({
      lat: loc.latitude,
      lng: loc.longitude,
      tz: loc.timezone,
    });
    setGeoResults([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateCustom({
      name,
      birthDate: date,
      birthTime: time,
      birthPlace: placeQuery,
      lat: selectedCoords?.lat,
      lng: selectedCoords?.lng,
      timezone: selectedCoords?.tz,
    });
  };

  const handleCopyJSONClick = () => {
    onCopyJSON();
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <aside className="min-w-0">
      {/* Presets */}
      <div className="al-panel">
        <label htmlFor="hd-preset" className="al-label mb-2">
          Example charts
        </label>
        <select
          id="hd-preset"
          value={EXAMPLE_OPTIONS.some((o) => o.id === currentData.id) ? currentData.id : ""}
          onChange={(e) => onSelectPreset(e.target.value)}
          className="al-input"
        >
          <option value="" disabled>Choose an example…</option>
          {EXAMPLE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
        {EXAMPLE_OPTIONS.some((o) => o.id === currentData.id) && (
          <p className="al-fine mt-2">Showing an example. Enter your birth details below for your own bodygraph.</p>
        )}
      </div>

      {/* Birth details */}
      <form onSubmit={handleSubmit} className="al-panel flex flex-col gap-4">
        <h2 className="al-panel-title !mb-0">Birth details</h2>

        <div>
          <label htmlFor="hd-name" className="al-label mb-1.5">
            Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="hd-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="al-input !pl-9 placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label htmlFor="hd-date" className="al-label mb-1.5">
              Birth date
            </label>
            <input
              id="hd-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="al-input !px-2 text-sm"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="hd-time" className="al-label mb-1.5">
              Birth time
            </label>
            <input
              id="hd-time"
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="al-input !px-2 text-sm"
            />
          </div>
        </div>

        <div className="relative">
          <label htmlFor="hd-place" className="al-label mb-1.5">
            Birth place
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="hd-place"
              type="text"
              value={placeQuery}
              onChange={(e) => handleSearchPlace(e.target.value)}
              placeholder="City, region, country"
              autoComplete="off"
              className="al-input !pl-9 placeholder:text-muted-foreground"
            />
          </div>

          {/* Autocomplete dropdown */}
          {geoResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border shadow-sm z-50 overflow-hidden">
              {geoResults.map((loc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectLocation(loc)}
                  className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors border-b border-border last:border-0 flex items-center justify-between gap-2"
                >
                  <span className="min-w-0 truncate">
                    {loc.name}
                    {loc.admin1 ? `, ${loc.admin1}` : ""}, {loc.country}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {loc.timezone || ""}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={isCalculating} className="al-btn w-full">
          {isCalculating ? "Calculating bodygraph..." : "Calculate bodygraph"}
        </button>
        {error && <p role="alert" className="al-error text-sm">{error}</p>}
      </form>

      {/* Chart facts */}
      <div className="al-panel">
        <h2>Chart mechanics</h2>
        <dl className="al-kv">
          <div>
            <dt>Type</dt>
            <dd>{currentData.type}</dd>
          </div>
          <div>
            <dt>Strategy</dt>
            <dd>{currentData.strategy}</dd>
          </div>
          <div>
            <dt>Authority</dt>
            <dd>{currentData.authority}</dd>
          </div>
          <div>
            <dt>Profile</dt>
            <dd>
              <span className="al-num">{currentData.profile}</span> {currentData.profileName}
            </dd>
          </div>
          <div>
            <dt>Definition</dt>
            <dd>{currentData.definition}</dd>
          </div>
        </dl>
        {currentData.incarnationCross && (
          <div className="mt-3 pt-3 border-t border-border">
            <span className="al-label mb-1">Incarnation cross</span>
            <p className="text-sm font-semibold leading-snug">{currentData.incarnationCross}</p>
          </div>
        )}
      </div>

      {/* Export */}
      <div className="al-panel">
        <h2>Save the chart</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onExportSVG} className="al-btn al-ghost al-sm">
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export SVG
          </button>
          <button type="button" onClick={onExportPNG} className="al-btn al-ghost al-sm">
            <FileImage className="w-3.5 h-3.5" aria-hidden="true" />
            Export PNG
          </button>
          <button type="button" onClick={onExportPDF} className="al-btn al-ghost al-sm">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Print / PDF
          </button>
          <button type="button" onClick={handleCopyJSONClick} className="al-btn al-ghost al-sm">
            {copiedJson ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copiedJson ? "Copied" : "Copy chart JSON"}
          </button>
        </div>
      </div>
    </aside>
  );
};

