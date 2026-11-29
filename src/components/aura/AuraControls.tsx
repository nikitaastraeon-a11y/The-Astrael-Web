import React, { useState, useEffect, useRef } from "react";
import {
  AURA_PALETTE,
  COLOR_OPTIONS,
} from "@/lib/aura/palette";
import { fetchAuraSignature } from "@/lib/aura/signature";
import {
  searchCities,
  labelForGeoResult,
  type GeoResult,
} from "@/lib/birthsky/geocode";
import type {
  AuraColorId,
  AuraConfig,
  AuraMovementId,
  AuraPortraitConfig,
  AuraStylePreset,
  ChakraId,
  CustomerInfo,
} from "@/lib/aura/types";
import {
  Check,
  Compass,
  Eye,
  EyeOff,
  FileImage,
  Flame,
  Info,
  Layers,
  Loader2,
  MapPin,
  Palette,
  RefreshCw,
  Search,
  Sliders,
  Sparkles,
  Type,
  Upload,
  User,
  Wand2,
} from "lucide-react";

interface AuraControlsProps {
  mode: "card" | "portrait";
  auraConfig: AuraConfig;
  setAuraConfig: React.Dispatch<React.SetStateAction<AuraConfig>>;
  portraitConfig: AuraPortraitConfig;
  setPortraitConfig: React.Dispatch<React.SetStateAction<AuraPortraitConfig>>;
  customer: CustomerInfo;
  setCustomer: React.Dispatch<React.SetStateAction<CustomerInfo>>;
  onRegenerateSeed: () => void;
}

const MOVEMENTS: { id: AuraMovementId; name: string; desc: string }[] = [
  { id: "calm", name: "Calm", desc: "Rounded curves, slow flowing shapes, soft edges" },
  { id: "fluid", name: "Fluid", desc: "Flowing curves, overlapping organic layers" },
  { id: "radiating", name: "Radiating", desc: "Outward strokes, directional expanding contours" },
  { id: "expansive", name: "Expansive", desc: "Large outer fields, wide aura boundary" },
  { id: "contained", name: "Contained", desc: "Dense central core, tight focused boundaries" },
  { id: "intense", name: "Intense", desc: "Sharper strokes, higher contrast, energetic marks" },
  { id: "layered", name: "Layered", desc: "Multiple translucent overlapping color fields" },
  { id: "spiraling", name: "Spiraling", desc: "Asymmetric circular vortex, curved dynamic strokes" },
];

const CHAKRAS: { id: ChakraId; name: string; location: string }[] = [
  { id: "crown", name: "Crown (Sahasrara)", location: "Top of Head" },
  { id: "third-eye", name: "Third Eye (Ajna)", location: "Forehead / Intuition" },
  { id: "throat", name: "Throat (Vishuddha)", location: "Neck / Expression" },
  { id: "heart", name: "Heart (Anahata)", location: "Center Chest / Resonance" },
  { id: "solar-plexus", name: "Solar Plexus (Manipura)", location: "Upper Abdomen / Will" },
  { id: "sacral", name: "Sacral (Svadhisthana)", location: "Lower Abdomen / Creation" },
  { id: "root", name: "Root (Muladhara)", location: "Base / Grounding" },
];

const STYLE_PRESETS: { id: AuraStylePreset; name: string; desc: string }[] = [
  { id: "hand-drawn", name: "Hand Drawn", desc: "Strong pencil/pastel texture & graphite contours" },
  { id: "soft-aura", name: "Soft Aura", desc: "Soft watercolor/pastel washes with diffused edges" },
  { id: "editorial", name: "Editorial Aura", desc: "Minimal, refined, gallery aesthetic with subtle grain" },
];

export const AuraControls: React.FC<AuraControlsProps> = ({
  mode,
  auraConfig,
  setAuraConfig,
  portraitConfig,
  setPortraitConfig,
  customer,
  setCustomer,
  onRegenerateSeed,
}) => {
  const [activeTab, setActiveTab] = useState<"colors" | "dynamics" | "text" | "photo" | "customer">(
    mode === "portrait" ? "photo" : "colors"
  );

  // Geocoding city search state
  const [cityInput, setCityInput] = useState(customer.place);
  const [cityResolved, setCityResolved] = useState(true);
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [showSug, setShowSug] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCityInput(customer.place);
  }, [customer.place]);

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
    setCustomer({
      ...customer,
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

  // Derive the aura from the customer's REAL chart.
  //
  // This used to call calculateVedicAura(), which guessed the Moon's longitude
  // from calendar arithmetic and was measured 176 degrees out on a real birth
  // date: 13 nakshatras wrong, so the archetype, colours and every "planetary
  // strength" it produced were unrelated to the customer. It now goes to the
  // Swiss Ephemeris via the Astraeon API and scores classical factors only.
  // Async, because real positions have to be fetched rather than invented.
  const [deriving, setDeriving] = useState(false);
  const [deriveError, setDeriveError] = useState<string | null>(null);

  const handleAutoCalculateVedic = async () => {
    if (deriving) return;
    setDeriving(true);
    setDeriveError(null);
    try {
      const sig = await fetchAuraSignature({
        name: customer.name,
        year: Number(customer.dateStr.slice(0, 4)),
        month: Number(customer.dateStr.slice(5, 7)),
        day: Number(customer.dateStr.slice(8, 10)),
        hour: Number(customer.timeStr.slice(0, 2)),
        minute: Number(customer.timeStr.slice(3, 5)),
        lat: customer.lat,
        lng: customer.lon,
        tz_str: customer.timeZone || "AUTO",
      });
      const [p1, p2, p3] = sig.signature;
      setAuraConfig((prev) => ({
        ...prev,
        primaryColor: p1.id,
        secondaryColor: p2.id,
        accentColor: p3.id,
        primaryStrength: Math.round(p1.share * 2.4),
        secondaryStrength: Math.round(p2.share * 2.4),
        accentStrength: Math.round(p3.share * 2.4),
        movement: sig.movement,
        chakras: sig.emphasisedChakras,
        archetype: sig.archetype,
        planetaryStrengths: sig.planetaryStrengths,
        textConfig: {
          ...prev.textConfig,
          archetypeText: sig.archetype,
          auraCodeText: sig.auraCode,
        },
      }));
    } catch (err) {
      setDeriveError(
        err instanceof Error ? err.message : "Could not reach the ephemeris.",
      );
    } finally {
      setDeriving(false);
    }
  };

  // Image Upload Handler for Mode B
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        setPortraitConfig((prev) => ({
          ...prev,
          imageSrc: src,
          imageElement: img,
        }));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  // Granular text update helper
  const updateTextConfig = (updates: Partial<typeof auraConfig.textConfig>) => {
    setAuraConfig((prev) => ({
      ...prev,
      textConfig: {
        ...prev.textConfig,
        ...updates,
      },
    }));
  };

  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40";

  return (
    <div className="space-y-6">
      {/* Control Tabs */}
      <div className="flex items-center justify-between border-b border-border/80 pb-2">
        <div className="flex gap-1.5 overflow-x-auto py-1">
          {mode === "portrait" && (
            <button
              onClick={() => setActiveTab("photo")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider uppercase transition-colors shrink-0 ${
                activeTab === "photo"
                  ? "bg-foreground text-background font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <FileImage size={13} /> Aura Portrait
            </button>
          )}
          <button
            onClick={() => setActiveTab("colors")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider uppercase transition-colors shrink-0 ${
              activeTab === "colors"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
            }`}
          >
            <Palette size={13} /> Palette
          </button>
          <button
            onClick={() => setActiveTab("dynamics")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider uppercase transition-colors shrink-0 ${
              activeTab === "dynamics"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
            }`}
          >
            <Compass size={13} /> Energy
          </button>
          {mode === "card" && (
            <button
              onClick={() => setActiveTab("text")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider uppercase transition-colors shrink-0 ${
                activeTab === "text"
                  ? "bg-foreground text-background font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <Type size={13} /> Card Text
            </button>
          )}
          <button
            onClick={() => setActiveTab("customer")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wider uppercase transition-colors shrink-0 ${
              activeTab === "customer"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
            }`}
          >
            <User size={13} /> Details
          </button>
        </div>

        {/* Regenerate Seed button */}
        <button
          onClick={onRegenerateSeed}
          className="flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground p-1.5 rounded border border-border/60 hover:border-foreground/40 transition-colors shrink-0"
          title="Regenerate organic composition with new seed"
        >
          <RefreshCw size={13} />
          <span className="hidden sm:inline">New Seed</span>
        </button>
      </div>

      {/* ----------------- TAB: PHOTO & AURA BACKGROUND (MODE B) ----------------- */}
      {activeTab === "photo" && mode === "portrait" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Upload Box */}
          <div className="rounded-lg border border-dashed border-border p-5 text-center bg-card/40">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-secondary/60 flex items-center justify-center text-muted-foreground">
                <Upload size={18} />
              </div>
              <div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-md bg-foreground text-background text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  {portraitConfig.imageSrc ? "Replace Portrait Photo" : "Upload Portrait Photo"}
                </button>
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Natural identity & face are 100% preserved
                </p>
              </div>
            </div>
          </div>

          {/* Polaroid Frame Toggle */}
          <div className="rounded-lg border border-border p-3.5 flex items-center justify-between bg-card/60">
            <div>
              <span className="text-xs font-medium text-foreground block">
                Polaroid Studio Frame
              </span>
              <span className="text-[11px] text-muted-foreground">
                Classic vintage white instant-film mount with caption
              </span>
            </div>
            <input
              type="checkbox"
              checked={portraitConfig.showPolaroidFrame}
              onChange={(e) =>
                setPortraitConfig({ ...portraitConfig, showPolaroidFrame: e.target.checked })
              }
              className="h-4 w-4 accent-foreground cursor-pointer"
            />
          </div>

          {/* Background Aura Chromotherapy Controls */}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider uppercase text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1.5">
                <Sparkles size={13} /> Background Aura Color Flooding
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Fills the photo atmosphere and background with chromatic energetic colors (AuraCam 6000 style).
            </p>

            {/* Background Aura Intensity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Background Aura Intensity</span>
                <span className="font-mono">{portraitConfig.backgroundAuraIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.backgroundAuraIntensity}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    backgroundAuraIntensity: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Background Aura Spread */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Background Color Spread</span>
                <span className="font-mono">{portraitConfig.backgroundAuraSpread}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={portraitConfig.backgroundAuraSpread}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    backgroundAuraSpread: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Top Crown Halo Arch */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Top Crown / Sky Arch Strength</span>
                <span className="font-mono">{portraitConfig.crownHaloStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.crownHaloStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    crownHaloStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Left Field Wash */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Left Field Aura Wash</span>
                <span className="font-mono">{portraitConfig.leftFieldStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.leftFieldStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    leftFieldStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Right Field Wash */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Right Field Aura Wash</span>
                <span className="font-mono">{portraitConfig.rightFieldStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.rightFieldStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    rightFieldStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>
          </div>

          {/* Portrait Mask & Layer Controls */}
          <div className="rounded-lg border border-border p-4 space-y-4 bg-card/60">
            <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
              Subject Aura Layering
            </div>

            {/* Blend mode */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Layer Blend Mode</label>
              <select
                value={portraitConfig.blendMode}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    blendMode: e.target.value as AuraPortraitConfig["blendMode"],
                  })
                }
                className={inputCls}
              >
                <option value="screen">Screen (Luminous spiritual aura)</option>
                <option value="lighten">Lighten (Soft radiant wash)</option>
                <option value="overlay">Overlay (Rich artistic contrast)</option>
                <option value="multiply">Multiply (Deep painterly pastel)</option>
                <option value="color-dodge">Color Dodge (Intense glowing energy)</option>
                <option value="normal">Normal (Direct watercolor layering)</option>
              </select>
            </div>

            {/* Head Aura */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Head Radiance Halo</span>
                <span className="font-mono">{portraitConfig.headAuraStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.headAuraStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    headAuraStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Shoulder Aura */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Shoulder Aura Flares</span>
                <span className="font-mono">{portraitConfig.shoulderAuraStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.shoulderAuraStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    shoulderAuraStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Center Void / Face Isolation Controls */}
            <div className="space-y-1.5 p-3 rounded-lg border border-primary/20 bg-secondary/30">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-foreground">Center Void Width (Keeps Face Empty)</span>
                <span className="font-mono">{portraitConfig.centerVoidRadius ?? 70}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={portraitConfig.centerVoidRadius ?? 70}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    centerVoidRadius: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
              <span className="text-[10px] text-muted-foreground block">
                Higher values keep a wider center corridor completely free of aura.
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Center Void Height</span>
                <span className="font-mono">{portraitConfig.centerVoidHeight ?? 85}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={portraitConfig.centerVoidHeight ?? 85}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    centerVoidHeight: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Film Grain */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Vintage Polaroid Film Grain</span>
                <span className="font-mono">{portraitConfig.filmGrainStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={portraitConfig.filmGrainStrength}
                onChange={(e) =>
                  setPortraitConfig({
                    ...portraitConfig,
                    filmGrainStrength: Number(e.target.value),
                  })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB: COLORS ----------------- */}
      {activeTab === "colors" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Style Presets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
                Artistic Style Preset
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STYLE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setAuraConfig({ ...auraConfig, stylePreset: p.id })}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    auraConfig.stylePreset === p.id
                      ? "border-foreground bg-secondary/60 shadow-xs"
                      : "border-border hover:border-foreground/40 bg-card"
                  }`}
                >
                  <div className="text-xs font-medium text-foreground">{p.name}</div>
                  <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                    {p.id === "hand-drawn" ? "Pencil & pastel" : p.id === "soft-aura" ? "Watercolor wash" : "Minimal grain"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Spectrum Mode Toggle (3-Color Focused vs Full 9-Graha Spectrum) */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider uppercase text-foreground font-semibold flex items-center gap-1.5">
                <Sparkles size={13} className="text-amber-500" /> Aura Color System
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAuraConfig({ ...auraConfig, auraSpectrumMode: "full-planetary" })}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  auraConfig.auraSpectrumMode === "full-planetary"
                    ? "border-foreground bg-secondary/80 font-medium shadow-xs"
                    : "border-border text-muted-foreground hover:border-foreground/40 bg-card"
                }`}
              >
                <div className="text-xs font-medium text-foreground">Full 9-Graha Spectrum</div>
                <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  All 9 planetary colors woven by strength
                </div>
              </button>
              <button
                onClick={() => setAuraConfig({ ...auraConfig, auraSpectrumMode: "tri-color" })}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  auraConfig.auraSpectrumMode !== "full-planetary"
                    ? "border-foreground bg-secondary/80 font-medium shadow-xs"
                    : "border-border text-muted-foreground hover:border-foreground/40 bg-card"
                }`}
              >
                <div className="text-xs font-medium text-foreground">Tri-Color Harmony</div>
                <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  Focused Primary, Secondary & Accent
                </div>
              </button>
            </div>
          </div>

          {/* If Full 9-Graha Spectrum Mode is Active */}
          {auraConfig.auraSpectrumMode === "full-planetary" ? (
            <div className="rounded-lg border border-border p-4 space-y-4 bg-card/60">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-foreground font-medium block">
                    9 Vedic Grahas (Planetary Aura Strengths)
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Whatever planet is higher will dominate the aura composition.
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {(
                  [
                    { id: "sun", name: "Surya (Sun)", hex: "#C9A84E", role: "Gold / Vitality" },
                    { id: "moon", name: "Chandra (Moon)", hex: "#B8BEC8", role: "Silver / Mind" },
                    { id: "mars", name: "Mangala (Mars)", hex: "#C63B3B", role: "Red / Primal Fire" },
                    { id: "mercury", name: "Budha (Mercury)", hex: "#4D9A72", role: "Green / Healing" },
                    { id: "jupiter", name: "Guru (Jupiter)", hex: "#D8B83E", role: "Yellow / Wisdom" },
                    { id: "venus", name: "Shukra (Venus)", hex: "#C9829B", role: "Pink / Harmony" },
                    { id: "saturn", name: "Shani (Saturn)", hex: "#514A9D", role: "Indigo / Depth" },
                    { id: "rahu", name: "Rahu (North Node)", hex: "#76539C", role: "Violet / Astral" },
                    { id: "ketu", name: "Ketu (South Node)", hex: "#686A73", role: "Charcoal / Root" },
                  ] as const
                ).map((p) => {
                  const val = auraConfig.planetaryStrengths?.[p.id] ?? 60;
                  return (
                    <div key={p.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-medium">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block border border-black/20"
                            style={{ backgroundColor: p.hex }}
                          />
                          <span>{p.name}</span>
                          <span className="text-[10px] text-muted-foreground/80 font-normal hidden sm:inline">
                            · {p.role}
                          </span>
                        </span>
                        <span className="font-mono text-muted-foreground">{val}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={val}
                        onChange={(e) =>
                          setAuraConfig({
                            ...auraConfig,
                            planetaryStrengths: {
                              ...auraConfig.planetaryStrengths,
                              [p.id]: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* 3-Color Focused Mode */
            <>
              {/* Primary Color */}
              <div className="rounded-lg border border-border p-3.5 space-y-3 bg-card/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono tracking-wider uppercase text-foreground font-medium flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 inline-block"
                      style={{ backgroundColor: AURA_PALETTE[auraConfig.primaryColor].hex }}
                    />
                    Primary Aura Color
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {auraConfig.primaryStrength}%
                  </span>
                </div>
                <select
                  value={auraConfig.primaryColor}
                  onChange={(e) =>
                    setAuraConfig({ ...auraConfig, primaryColor: e.target.value as AuraColorId })
                  }
                  className={inputCls}
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground shrink-0">Strength</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={auraConfig.primaryStrength}
                    onChange={(e) =>
                      setAuraConfig({ ...auraConfig, primaryStrength: Number(e.target.value) })
                    }
                    className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
                  />
                </div>
              </div>

              {/* Secondary Color */}
              <div className="rounded-lg border border-border p-3.5 space-y-3 bg-card/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono tracking-wider uppercase text-foreground font-medium flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 inline-block"
                      style={{ backgroundColor: AURA_PALETTE[auraConfig.secondaryColor].hex }}
                    />
                    Secondary Aura Color
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {auraConfig.secondaryStrength}%
                  </span>
                </div>
                <select
                  value={auraConfig.secondaryColor}
                  onChange={(e) =>
                    setAuraConfig({ ...auraConfig, secondaryColor: e.target.value as AuraColorId })
                  }
                  className={inputCls}
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground shrink-0">Strength</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={auraConfig.secondaryStrength}
                    onChange={(e) =>
                      setAuraConfig({ ...auraConfig, secondaryStrength: Number(e.target.value) })
                    }
                    className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div className="rounded-lg border border-border p-3.5 space-y-3 bg-card/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono tracking-wider uppercase text-foreground font-medium flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20 inline-block"
                      style={{ backgroundColor: AURA_PALETTE[auraConfig.accentColor].hex }}
                    />
                    Accent Aura Color
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {auraConfig.accentStrength}%
                  </span>
                </div>
                <select
                  value={auraConfig.accentColor}
                  onChange={(e) =>
                    setAuraConfig({ ...auraConfig, accentColor: e.target.value as AuraColorId })
                  }
                  className={inputCls}
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground shrink-0">Strength</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={auraConfig.accentStrength}
                    onChange={(e) =>
                      setAuraConfig({ ...auraConfig, accentStrength: Number(e.target.value) })
                    }
                    className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
                  />
                </div>
              </div>
            </>
          )}

          {/* Quick Palette Overview Pills */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/20">
            <div className="text-xs text-muted-foreground">Active Aura Harmony</div>
            <div className="flex items-center gap-2 font-mono text-xs font-medium">
              <span className="flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: AURA_PALETTE[auraConfig.primaryColor].hex }}
                />
                {AURA_PALETTE[auraConfig.primaryColor].name}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: AURA_PALETTE[auraConfig.secondaryColor].hex }}
                />
                {AURA_PALETTE[auraConfig.secondaryColor].name}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: AURA_PALETTE[auraConfig.accentColor].hex }}
                />
                {AURA_PALETTE[auraConfig.accentColor].name}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB: DYNAMICS & CHAKRAS ----------------- */}
      {activeTab === "dynamics" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Movement Selection */}
          <div>
            <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
              Aura Movement
            </div>
            <select
              value={auraConfig.movement}
              onChange={(e) =>
                setAuraConfig({ ...auraConfig, movement: e.target.value as AuraMovementId })
              }
              className={inputCls}
            >
              {MOVEMENTS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.desc}
                </option>
              ))}
            </select>
          </div>

          {/* Chakra Multi-Select */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
                Chakra Energy Emphasis
              </span>
              <span className="text-[11px] text-muted-foreground">
                {auraConfig.chakras.length} selected
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CHAKRAS.map((ch) => {
                const isSelected = auraConfig.chakras.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      if (isSelected) {
                        setAuraConfig({
                          ...auraConfig,
                          chakras: auraConfig.chakras.filter((c) => c !== ch.id),
                        });
                      } else {
                        setAuraConfig({
                          ...auraConfig,
                          chakras: [...auraConfig.chakras, ch.id],
                        });
                      }
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-md border text-left transition-all ${
                      isSelected
                        ? "border-foreground bg-secondary/80 font-medium"
                        : "border-border hover:border-foreground/40 bg-card text-muted-foreground"
                    }`}
                  >
                    <div>
                      <div className="text-xs">{ch.name.split(" ")[0]}</div>
                      <div className="text-[10px] opacity-70">{ch.location}</div>
                    </div>
                    {isSelected && <Check size={13} className="text-foreground shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine Tuning Sliders */}
          <div className="rounded-lg border border-border p-4 space-y-4 bg-card/60">
            <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
              Energetic Field Controls
            </div>

            {/* Aura Intensity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Aura Intensity</span>
                <span className="font-mono">{auraConfig.intensity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={auraConfig.intensity}
                onChange={(e) =>
                  setAuraConfig({ ...auraConfig, intensity: Number(e.target.value) })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Aura Spread */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Aura Spread</span>
                <span className="font-mono">{auraConfig.spread}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={auraConfig.spread}
                onChange={(e) =>
                  setAuraConfig({ ...auraConfig, spread: Number(e.target.value) })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Aura Opacity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Aura Opacity</span>
                <span className="font-mono">{auraConfig.opacity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={auraConfig.opacity}
                onChange={(e) =>
                  setAuraConfig({ ...auraConfig, opacity: Number(e.target.value) })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Hand Drawn Intensity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Hand-Drawn Stroke Intensity</span>
                <span className="font-mono">{auraConfig.handDrawnIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={auraConfig.handDrawnIntensity}
                onChange={(e) =>
                  setAuraConfig({ ...auraConfig, handDrawnIntensity: Number(e.target.value) })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>

            {/* Paper Texture Strength */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Scanned Paper & Pastel Grain</span>
                <span className="font-mono">{auraConfig.textureStrength}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={auraConfig.textureStrength}
                onChange={(e) =>
                  setAuraConfig({ ...auraConfig, textureStrength: Number(e.target.value) })
                }
                className="w-full h-1.5 rounded-lg bg-secondary accent-foreground cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* ----------------- TAB: GRANULAR CARD TEXT (MODE A) ----------------- */}
      {activeTab === "text" && mode === "card" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Quick Preset Buttons */}
          <div className="flex items-center justify-between pb-1">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
              Aura Card Text Elements
            </span>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  updateTextConfig({
                    showHeader: true,
                    showName: true,
                    showArchetype: true,
                    showAuraCode: true,
                    showColorGrid: true,
                    showFooter: true,
                  })
                }
                className="text-[11px] font-mono text-muted-foreground hover:text-foreground underline underline-offset-2"
              >
                Show All
              </button>
              <button
                onClick={() =>
                  updateTextConfig({
                    showHeader: false,
                    showName: false,
                    showArchetype: false,
                    showAuraCode: false,
                    showColorGrid: false,
                    showFooter: false,
                  })
                }
                className="text-[11px] font-mono text-muted-foreground hover:text-foreground underline underline-offset-2"
              >
                Hide All
              </button>
            </div>
          </div>

          {/* 1. Header / Top Seal Text */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                Top Header / Seal Text
              </span>
              <input
                type="checkbox"
                checked={auraConfig.textConfig.showHeader}
                onChange={(e) => updateTextConfig({ showHeader: e.target.checked })}
                className="h-4 w-4 accent-foreground cursor-pointer"
              />
            </div>
            {auraConfig.textConfig.showHeader && (
              <input
                type="text"
                value={auraConfig.textConfig.headerText}
                onChange={(e) => updateTextConfig({ headerText: e.target.value })}
                placeholder="ASTRAEON · VEDIC ENERGETIC STUDY"
                className={inputCls}
              />
            )}
          </div>

          {/* 2. Customer Name / Main Title */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                Customer Name / Title
              </span>
              <input
                type="checkbox"
                checked={auraConfig.textConfig.showName}
                onChange={(e) => updateTextConfig({ showName: e.target.checked })}
                className="h-4 w-4 accent-foreground cursor-pointer"
              />
            </div>
            {auraConfig.textConfig.showName && (
              <input
                type="text"
                value={auraConfig.textConfig.nameText}
                onChange={(e) => updateTextConfig({ nameText: e.target.value })}
                placeholder="YOUR AURA (or Custom Name)"
                className={inputCls}
              />
            )}
          </div>

          {/* 3. Archetype Title */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                Aura Archetype Line
              </span>
              <input
                type="checkbox"
                checked={auraConfig.textConfig.showArchetype}
                onChange={(e) => updateTextConfig({ showArchetype: e.target.checked })}
                className="h-4 w-4 accent-foreground cursor-pointer"
              />
            </div>
            {auraConfig.textConfig.showArchetype && (
              <input
                type="text"
                value={auraConfig.textConfig.archetypeText}
                onChange={(e) => updateTextConfig({ archetypeText: e.target.value })}
                placeholder="The Intuitive Observer"
                className={inputCls}
              />
            )}
          </div>

          {/* 4. Aura Code Line */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                Aura Code Line
              </span>
              <input
                type="checkbox"
                checked={auraConfig.textConfig.showAuraCode}
                onChange={(e) => updateTextConfig({ showAuraCode: e.target.checked })}
                className="h-4 w-4 accent-foreground cursor-pointer"
              />
            </div>
            {auraConfig.textConfig.showAuraCode && (
              <input
                type="text"
                value={auraConfig.textConfig.auraCodeText}
                onChange={(e) => updateTextConfig({ auraCodeText: e.target.value })}
                placeholder="Leave blank for automatic: INDIGO · BLUE · GOLD"
                className={inputCls}
              />
            )}
          </div>

          {/* 5. 3-Color Spectrum Matrix */}
          <div className="rounded-lg border border-border p-3.5 flex items-center justify-between bg-card/60">
            <div>
              <span className="text-xs font-medium text-foreground block">
                3-Color Spectrum Breakdown Grid
              </span>
              <span className="text-[11px] text-muted-foreground">
                Primary Resonance · Secondary Field · Accent Force
              </span>
            </div>
            <input
              type="checkbox"
              checked={auraConfig.textConfig.showColorGrid}
              onChange={(e) => updateTextConfig({ showColorGrid: e.target.checked })}
              className="h-4 w-4 accent-foreground cursor-pointer"
            />
          </div>

          {/* 6. Footer Metadata */}
          <div className="rounded-lg border border-border p-3.5 space-y-2.5 bg-card/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                Footer Seed & Movement Line
              </span>
              <input
                type="checkbox"
                checked={auraConfig.textConfig.showFooter}
                onChange={(e) => updateTextConfig({ showFooter: e.target.checked })}
                className="h-4 w-4 accent-foreground cursor-pointer"
              />
            </div>
            {auraConfig.textConfig.showFooter && (
              <input
                type="text"
                value={auraConfig.textConfig.footerText}
                onChange={(e) => updateTextConfig({ footerText: e.target.value })}
                placeholder="Leave blank for automatic Seed & Movement stamp"
                className={inputCls}
              />
            )}
          </div>
        </div>
      )}

      {/* ----------------- TAB: CUSTOMER & VEDIC ----------------- */}
      {activeTab === "customer" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Vedic Calculation Banner */}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider uppercase text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1.5">
                <Wand2 size={13} /> Vedic Chart Aura Mapping
              </span>
              <button
                onClick={handleAutoCalculateVedic}
                className="px-2.5 py-1 rounded bg-amber-600 dark:bg-amber-500 text-white font-mono text-[11px] tracking-wider uppercase hover:opacity-90 transition-opacity"
              >
                Auto-Calculate
              </button>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Calculates your Moon Nakshatra, Ascendant energy, and planetary harmonies to
              automatically configure colors, movement, and chakra alignments.
            </p>
          </div>

          {/* Customer Fields */}
          <div className="rounded-lg border border-border p-4 space-y-3 bg-card/60">
            <label className="block">
              <span className="text-xs text-muted-foreground">Customer Name</span>
              <input
                type="text"
                value={customer.name}
                onChange={(e) => {
                  setCustomer({ ...customer, name: e.target.value });
                  if (!auraConfig.textConfig.nameText) {
                    updateTextConfig({ nameText: e.target.value });
                  }
                }}
                placeholder="e.g. Nikita Astraeon"
                className={inputCls}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-muted-foreground">Birth Date</span>
                <input
                  type="date"
                  value={customer.dateStr}
                  onChange={(e) => setCustomer({ ...customer, dateStr: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="text-xs text-muted-foreground">Birth Time</span>
                <input
                  type="time"
                  value={customer.timeStr}
                  onChange={(e) => setCustomer({ ...customer, timeStr: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>

            {/* City Search */}
            <label className="block relative">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Birthplace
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
                  placeholder="Type any city in the world…"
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
                  {customer.lat.toFixed(3)}°, {customer.lon.toFixed(3)}° · {customer.timeZone}
                </p>
              )}
            </label>
          </div>

          {/* Card Presentation Theme */}
          {mode === "card" && (
            <div className="rounded-lg border border-border p-4 space-y-3 bg-card/60">
              <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
                Card Presentation Style
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAuraConfig({ ...auraConfig, cardDisplayMode: "full-card" })}
                  className={`p-2.5 rounded-md border text-center text-xs transition-all ${
                    auraConfig.cardDisplayMode === "full-card"
                      ? "border-foreground bg-secondary/80 font-medium"
                      : "border-border text-muted-foreground hover:border-foreground/40"
                  }`}
                >
                  Aura Card (With Typography)
                </button>
                <button
                  onClick={() => setAuraConfig({ ...auraConfig, cardDisplayMode: "artwork-only" })}
                  className={`p-2.5 rounded-md border text-center text-xs transition-all ${
                    auraConfig.cardDisplayMode === "artwork-only"
                      ? "border-foreground bg-secondary/80 font-medium"
                      : "border-border text-muted-foreground hover:border-foreground/40"
                  }`}
                >
                  Artwork Only (Pure Drawing)
                </button>
              </div>

              {/* Theme Selector */}
              <div className="pt-2">
                <span className="text-xs text-muted-foreground block mb-1.5">Background Paper Theme</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "warm-cream", name: "Warm Cream" },
                    { id: "parchment", name: "Parchment" },
                    { id: "velvet-dark", name: "Velvet Dark" },
                    { id: "pure-minimal", name: "Pure Minimal" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() =>
                        setAuraConfig({
                          ...auraConfig,
                          cardTheme: t.id as AuraConfig["cardTheme"],
                        })
                      }
                      className={`px-3 py-2 rounded-md border text-xs text-left transition-all ${
                        auraConfig.cardTheme === t.id
                          ? "border-foreground bg-secondary/80 font-medium"
                          : "border-border text-muted-foreground hover:border-foreground/40"
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
