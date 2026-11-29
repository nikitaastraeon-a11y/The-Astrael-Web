import React, { useState } from "react";
import {
  HumanDesignChartData,
  HUMAN_DESIGN_PRESETS,
} from "./humanDesignData";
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
}

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";

export const HumanDesignControls: React.FC<HumanDesignControlsProps> = ({
  currentData,
  onSelectPreset,
  onGenerateCustom,
  onExportSVG,
  onExportPNG,
  onExportPDF,
  onCopyJSON,
  isCalculating = false,
}) => {
  // Form fields
  const [name, setName] = useState(currentData.name || "Aria Winter");
  const [date, setDate] = useState(currentData.birthDate || "1994-11-18");
  const [time, setTime] = useState(currentData.birthTime || "16:22");
  const [placeQuery, setPlaceQuery] = useState(currentData.birthPlace || "New York, NY, USA");

  // Geocoding autocompletion state
  const [geoResults, setGeoResults] = useState<any[]>([]);
  const [searchingGeo, setSearchingGeo] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{
    lat: number;
    lng: number;
    tz?: string;
  } | null>(currentData.coordinates ? { ...currentData.coordinates, tz: currentData.timezone } : null);

  const [copiedJson, setCopiedJson] = useState(false);

  // Search geocoding
  const handleSearchPlace = async (q: string) => {
    setPlaceQuery(q);
    if (q.trim().length < 3) {
      setGeoResults([]);
      return;
    }
    try {
      setSearchingGeo(true);
      const res = await fetch(`${GEO_API}?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
      if (res.ok) {
        const json = await res.json();
        setGeoResults(json.results || []);
      }
    } catch {
      // Graceful fallback
    } finally {
      setSearchingGeo(false);
    }
  };

  const handleSelectLocation = (loc: any) => {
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
    <aside className="w-full lg:w-96 bg-[#121C17] border-r border-[#26372F] p-5 flex flex-col gap-5 overflow-y-auto shrink-0 text-white font-sans">
      {/* Brand & Title */}
      <div>
        <div className="text-[10px] tracking-[4px] text-amber-400 font-bold uppercase mb-1 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          The Astrael Human Design Atelier
        </div>
        <h2 className="font-serif text-2xl font-normal text-stone-100 tracking-wide">
          Chart Calculator
        </h2>
        <p className="text-xs text-[#95A89E] mt-1 leading-relaxed">
          Generate bespoke, customer-ready BodyGraphs with anatomical color blocks and deep energetic wisdom.
        </p>
      </div>

      {/* Preset Selector */}
      <div className="bg-[#182620] border border-[#27382F] rounded-xl p-3.5">
        <label className="block text-[10.5px] uppercase tracking-wider font-semibold text-amber-300 mb-2">
          Quick Verified Presets
        </label>
        <select
          value={currentData.id}
          onChange={(e) => onSelectPreset(e.target.value)}
          aria-label="Quick Verified Presets"
          className="w-full bg-[#121D18] border border-[#2F4438] text-stone-200 text-xs rounded-lg px-3 py-2 outline-none focus:border-amber-400 transition-colors"
        >
          <option value="aria_winter">🌸 Aria Winter (2/5 Manifesting Generator)</option>
          <option value="ra_uru_hu">⚡ Ra Uru Hu (5/1 Splenic Manifestor)</option>
          <option value="carl_jung">🧠 Carl Gustav Jung (2/4 Emotional Generator)</option>
          <option value="barack_obama">👁️ Barack Obama (6/2 Emotional Projector)</option>
          <option value="sandra_bullock">🌙 Sandra Bullock (2/4 Lunar Reflector)</option>
        </select>
      </div>

      {/* Customer Birth Input Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="text-[10.5px] uppercase tracking-wider font-semibold text-stone-400 mb-0.5">
          Customer Birth Details
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-[10.5px] font-mono text-[#95A89E] mb-1">
            Client / Preferred Name
          </label>
          <div className="relative">
            <User className="w-3.5 h-3.5 text-[#65796E] absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aria Winter"
              className="w-full bg-[#16231D] border border-[#27382F] rounded-lg pl-9 pr-3 py-2 text-xs text-stone-100 placeholder:text-[#55695E] outline-none focus:border-amber-400 transition-colors"
            />
          </div>
        </div>

        {/* Date and Time Row */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10.5px] font-mono text-[#95A89E] mb-1">
              Birth Date
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#65796E] absolute left-2.5 top-3 pointer-events-none" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#16231D] border border-[#27382F] rounded-lg pl-8 pr-2 py-2 text-xs text-stone-100 outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] font-mono text-[#95A89E] mb-1">
              Exact Time (24h)
            </label>
            <div className="relative">
              <Clock className="w-3.5 h-3.5 text-[#65796E] absolute left-2.5 top-3 pointer-events-none" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-[#16231D] border border-[#27382F] rounded-lg pl-8 pr-2 py-2 text-xs text-stone-100 outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Birth Location with Autocomplete */}
        <div className="relative">
          <label className="block text-[10.5px] font-mono text-[#95A89E] mb-1">
            Birth City, State/Region, Country
          </label>
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-[#65796E] absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={placeQuery}
              onChange={(e) => handleSearchPlace(e.target.value)}
              placeholder="e.g. New York, NY, USA"
              className="w-full bg-[#16231D] border border-[#27382F] rounded-lg pl-9 pr-3 py-2 text-xs text-stone-100 placeholder:text-[#55695E] outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {geoResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#131F19] border border-amber-500/40 rounded-lg shadow-2xl z-50 overflow-hidden">
              {geoResults.map((loc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectLocation(loc)}
                  className="w-full text-left px-3 py-2 text-xs text-stone-200 hover:bg-[#1C2C24] transition-colors border-b border-[#213329] last:border-0 flex items-center justify-between"
                >
                  <span>
                    {loc.name}
                    {loc.admin1 ? `, ${loc.admin1}` : ""}, {loc.country}
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono">
                    {loc.timezone || ""}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          disabled={isCalculating}
          className="mt-2 w-full py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {isCalculating ? "Calculating BodyGraph..." : "✦ Calculate BodyGraph"}
        </button>
      </form>

      {/* Chart Facts Card */}
      <div className="bg-[#182620] border border-[#283930] rounded-xl p-4 flex flex-col gap-2.5 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-[#23332A]">
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-amber-300">
            Chart Mechanics
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            Verified Engine
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[#95A89E]">Energy Type:</span>
          <span className="font-bold text-amber-300">{currentData.type}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[#95A89E]">Strategy:</span>
          <span className="font-medium text-stone-200">{currentData.strategy}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[#95A89E]">Authority:</span>
          <span className="font-semibold text-rose-300">{currentData.authority}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[#95A89E]">Profile:</span>
          <span className="font-mono text-stone-200">
            {currentData.profile} {currentData.profileName}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[#95A89E]">Definition:</span>
          <span className="text-stone-300">{currentData.definition}</span>
        </div>

        {currentData.incarnationCross && (
          <div className="pt-2 border-t border-[#23332A] text-[11px]">
            <span className="text-[#95A89E] block mb-0.5">Incarnation Cross:</span>
            <span className="text-amber-200 font-medium leading-snug block">
              {currentData.incarnationCross}
            </span>
          </div>
        )}
      </div>

      {/* Export Actions Grid */}
      <div>
        <label className="block text-[10.5px] uppercase tracking-wider font-semibold text-[#95A89E] mb-2">
          Export Customer Assets
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onExportSVG}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16231D] border border-[#27382F] hover:border-amber-400 text-stone-200 hover:text-amber-300 text-xs font-mono transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export SVG
          </button>

          <button
            onClick={onExportPNG}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16231D] border border-[#27382F] hover:border-amber-400 text-stone-200 hover:text-amber-300 text-xs font-mono transition-colors"
          >
            <FileImage className="w-3.5 h-3.5" />
            Export PNG
          </button>

          <button
            onClick={onExportPDF}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16231D] border border-[#27382F] hover:border-amber-400 text-stone-200 hover:text-amber-300 text-xs font-mono transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Vector PDF
          </button>

          <button
            onClick={handleCopyJSONClick}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#16231D] border border-[#27382F] hover:border-amber-400 text-stone-200 hover:text-amber-300 text-xs font-mono transition-colors"
          >
            {copiedJson ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedJson ? "Copied!" : "Chart JSON"}
          </button>
        </div>
      </div>
    </aside>
  );
};

