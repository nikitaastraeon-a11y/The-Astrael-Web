"use client";
import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import { Link } from "@/lib/router";
import { Search, Star, ChevronDown, ChevronUp, ArrowLeft, Globe, Loader2 } from "lucide-react";
import { constellations3D, type Constellation3D } from "@/data/constellation3DData";
import CelestialSphere from "@/components/CelestialSphere";
import { usePlanetaryPositions, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import { PlanetDetailCard } from "@/components/celestial/PlanetDetailCard";

const StarUniverse = () => {
  const [search, setSearch] = useState("");
  const [zodiacOnly, setZodiacOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);
  const [constellationsOpen, setConstellationsOpen] = useState(true);
  const [planetsOpen, setPlanetsOpen] = useState(true);
  const { planets, loading: planetsLoading, lastUpdated, refetch } = usePlanetaryPositions();

  const filteredConstellations = useMemo(() => {
    let list = constellations3D;
    if (zodiacOnly) list = list.filter((c) => c.isZodiac);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.abbreviation.toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, zodiacOnly]);

  const visibleIds = useMemo(
    () => new Set(filteredConstellations.map((c) => c.id)),
    [filteredConstellations]
  );

  const selected = constellations3D.find((c) => c.id === selectedId) || null;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
    <Navbar />
    <div className="flex flex-1 min-h-0 w-full overflow-hidden" style={{ background: "#060810" }}>
      {/* Sidebar */}
      <aside
        className="w-64 min-w-[256px] flex flex-col border-r h-full overflow-hidden"
        style={{
          background: "rgba(10, 16, 24, 0.95)",
          borderColor: "rgba(100,150,200,0.1)",
          color: "#c8d0dc",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Header */}
        <div className="p-4 pb-3 border-b" style={{ borderColor: "rgba(100,150,200,0.08)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={16} />
            </Link>
            <Globe size={18} style={{ color: "#d4af37" }} />
            <h1 className="font-display text-lg tracking-wide" style={{ color: "#d4af37" }}>
              Celestial Atlas
            </h1>
          </div>
          <p className="font-mono text-xs mt-1" style={{ color: "rgba(150,170,200,0.5)" }}>
            3D Interactive Star Map
          </p>
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2"
              style={{ color: "rgba(150,170,200,0.4)" }}
            />
            <input
              type="text"
              placeholder="Search constellations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm font-mono rounded-md border focus:outline-none focus:ring-1"
              style={{
                background: "rgba(100,150,200,0.06)",
                borderColor: "rgba(100,150,200,0.12)",
                color: "#c8d0dc",
                caretColor: "#d4af37",
              }}
            />
          </div>
        </div>

        {/* Zodiac filter */}
        <div className="px-3 pb-2">
          <button
            onClick={() => setZodiacOnly(!zodiacOnly)}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm font-mono transition-all"
            style={{
              background: zodiacOnly ? "rgba(212,175,55,0.12)" : "rgba(100,150,200,0.05)",
              color: zodiacOnly ? "#d4af37" : "rgba(150,170,200,0.55)",
              border: `1px solid ${zodiacOnly ? "rgba(212,175,55,0.25)" : "rgba(100,150,200,0.08)"}`,
            }}
          >
            <Star size={14} />
            Zodiac Only
          </button>
        </div>

        {/* Constellation list */}
        <div className="flex-1 overflow-y-auto">
          <button
            onClick={() => setConstellationsOpen(!constellationsOpen)}
            className="flex items-center justify-between w-full px-4 py-2.5 text-sm font-mono"
            style={{ color: "#7a90a8" }}
          >
            <span className="flex items-center gap-2">
              <span style={{ color: "#5a9a4d" }}>◎</span>
              Constellations ({filteredConstellations.length})
            </span>
            {constellationsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {constellationsOpen && (
            <div className="px-2 pb-2 space-y-0.5">
              {filteredConstellations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setSelectedId(c.id === selectedId ? null : c.id); setSelectedPlanet(null); }}
                  className="flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-mono transition-all"
                  style={{
                    background: selectedId === c.id ? "rgba(212,175,55,0.1)" : "transparent",
                    color: selectedId === c.id ? "#d4af37" : "#7a90a8",
                  }}
                >
                  <span className="flex items-center gap-2">
                    {c.isZodiac && (
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: selectedId === c.id ? "#d4af37" : "#4a6a8a" }} />
                    )}
                    {c.name}
                  </span>
                  <span style={{ color: "rgba(150,170,200,0.3)", fontSize: "11px" }}>{c.abbreviation}</span>
                </button>
              ))}
            </div>
          )}

          {/* Planets section */}
          <button
            onClick={() => setPlanetsOpen(!planetsOpen)}
            className="flex items-center justify-between w-full px-4 py-2.5 text-sm font-mono"
            style={{ color: "#7a90a8" }}
          >
            <span className="flex items-center gap-2">
              <span style={{ color: "#d4af37" }}>☉</span>
              Planets {planetsLoading ? "" : `(${planets.length})`}
            </span>
            {planetsLoading ? <Loader2 size={14} className="animate-spin" style={{ color: "#d4af37" }} /> : planetsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {planetsOpen && !planetsLoading && (
            <div className="px-2 pb-2 space-y-0.5">
              {planets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => { setSelectedPlanet(p.name === selectedPlanet ? null : p.name); setSelectedId(null); }}
                  className="flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-mono transition-all"
                  style={{
                    background: selectedPlanet === p.name ? "rgba(212,175,55,0.1)" : "transparent",
                    color: selectedPlanet === p.name ? getPlanetColor(p.name) : "#7a90a8",
                  }}
                >
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: getPlanetColor(p.name) }} />
                      {p.name}
                      {p.is_retrograde && <span style={{ color: "#ff6b6b", fontSize: "10px" }}>℞</span>}
                    </span>
                    <span style={{ color: "rgba(150,170,200,0.3)", fontSize: "11px" }}>{p.sign}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-4 py-3 text-[11px] font-mono border-t"
          style={{ color: "rgba(150,170,200,0.3)", borderColor: "rgba(100,150,200,0.08)" }}
        >
          Drag to orbit · Scroll to zoom · Click to select
        </div>
      </aside>

      {/* 3D Canvas */}
      <main className="flex-1 relative">
        <CelestialSphere
          selectedId={selectedId}
          visibleIds={visibleIds}
          onSelect={(id) => { setSelectedId(id); if (id) setSelectedPlanet(null); }}
          planets={planets}
          selectedPlanet={selectedPlanet}
          onSelectPlanet={(name) => { setSelectedPlanet(name); if (name) setSelectedId(null); }}
        />

        {/* Selected constellation info panel */}
        {selected && (
          <div
            className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-5 rounded-xl max-w-lg text-center animate-fade-in"
            style={{
              background: "rgba(8, 14, 22, 0.92)",
              border: "1px solid rgba(212,175,55,0.2)",
              backdropFilter: "blur(16px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <h3 className="font-display text-xl" style={{ color: "#d4af37" }}>{selected.name}</h3>
              <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ color: "rgba(212,175,55,0.6)", background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)" }}>{selected.abbreviation}</span>
              {selected.isZodiac && (
                <span className="font-mono text-xs px-2 py-0.5 rounded" style={{ color: "rgba(100,180,255,0.7)", background: "rgba(100,180,255,0.08)", border: "1px solid rgba(100,180,255,0.15)" }}>Zodiac</span>
              )}
            </div>
            <p className="text-sm font-body mb-2" style={{ color: "rgba(200,210,220,0.7)" }}>{selected.description}</p>
            <p className="text-xs font-body" style={{ color: "rgba(180,195,210,0.5)" }}>{selected.mythology}</p>
            <div className="flex items-center justify-center gap-4 mt-3 text-xs font-mono" style={{ color: "rgba(150,170,200,0.4)" }}>
              <span>Stars: {selected.stars.length}</span>
              <span>·</span>
              <span>Best viewed: {selected.bestSeason}</span>
            </div>
          </div>
        )}

        {/* Selected planet detail card with aspects */}
        {selectedPlanet && (() => {
          const p = planets.find((pl) => pl.name === selectedPlanet);
          if (!p) return null;
          return (
            <PlanetDetailCard
              planet={p}
              allPlanets={planets}
              lastUpdated={lastUpdated}
              onClose={() => setSelectedPlanet(null)}
            />
          );
        })()}
      </main>
    </div>
    </div>
  );
};

export default StarUniverse;
