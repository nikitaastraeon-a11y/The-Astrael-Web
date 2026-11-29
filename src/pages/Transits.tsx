import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Sparkles, Compass } from "lucide-react";
import Navbar from "@/components/Navbar";
import PlanetGlyph from "@/components/vedic/PlanetGlyph";
import { astraeonApi, TransitResponse, TransitEvent } from "@/lib/astraeonApi";

// ── Date-range presets ─────────────────────────────────────────────────────────

type PresetKey = "today" | "week" | "month" | "year" | "lastYear";

const iso = (d: Date) => d.toISOString().slice(0, 10);

function rangeFor(key: PresetKey): { start: string; end: string } {
  const now = new Date();
  const y = now.getFullYear();
  switch (key) {
    case "today": {
      const s = new Date(now); s.setHours(0, 0, 0, 0);
      const e = new Date(s); e.setDate(e.getDate() + 1);
      return { start: iso(s), end: iso(e) };
    }
    case "week": {
      const s = new Date(now); s.setDate(s.getDate() - s.getDay()); s.setHours(0, 0, 0, 0);
      const e = new Date(s); e.setDate(e.getDate() + 7);
      return { start: iso(s), end: iso(e) };
    }
    case "month": {
      return { start: iso(new Date(y, now.getMonth(), 1)), end: iso(new Date(y, now.getMonth() + 1, 1)) };
    }
    case "year":
      return { start: `${y}-01-01`, end: `${y}-12-31` };
    case "lastYear":
      return { start: `${y - 1}-01-01`, end: `${y - 1}-12-31` };
  }
}

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
  { key: "lastYear", label: "Last Year" },
];

// ── Event styling ──────────────────────────────────────────────────────────────

const EVENT_MARK: Record<TransitEvent["type"], string> = {
  ingress: "→",
  retrograde: "℞",
  direct: "D",
  moon_phase: "☽",
};

const fmtDay = (isoStr: string) =>
  new Date(isoStr).toLocaleDateString(undefined, { day: "2-digit", month: "short" });
const fmtTime = (isoStr: string) =>
  new Date(isoStr).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
const monthKey = (isoStr: string) =>
  new Date(isoStr).toLocaleDateString(undefined, { month: "long", year: "numeric" });

// ── Page ────────────────────────────────────────────────────────────────────────

export default function Transits() {
  const [preset, setPreset] = useState<PresetKey>("month");
  const [data, setData] = useState<TransitResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [warming, setWarming] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (key: PresetKey) => {
    setLoading(true); setWarming(false); setError(""); setData(null);
    const warm = setTimeout(() => setWarming(true), 6000);
    try {
      const { start, end } = rangeFor(key);
      setData(await astraeonApi.transits({ start, end }));
    } catch (e: any) {
      setError(e.message || "Could not load transits.");
    } finally {
      clearTimeout(warm); setLoading(false); setWarming(false);
    }
  }, []);

  useEffect(() => { load(preset); }, [preset, load]);

  // Group events by month for long ranges.
  const groups: [string, TransitEvent[]][] = [];
  if (data) {
    const map = new Map<string, TransitEvent[]>();
    for (const ev of data.events) {
      const k = monthKey(ev.date);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(ev);
    }
    groups.push(...map.entries());
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20 px-6 max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-muted-foreground mb-3">
            Gochar · Sky Transits
          </p>
          <h1 className="font-tech text-5xl md:text-6xl font-light text-foreground mb-4 tracking-tight">
            Transits
          </h1>
          <p className="font-body text-[15px] text-foreground/70 leading-[1.8] max-w-xl mb-4">
            Where the planets move and what shifts, computed live with the Swiss Ephemeris.
            Sign changes, retrograde and direct stations, and the phases of the Moon.
          </p>

          <div className="mb-8">
            <Link
              to="/chart-studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-bold tracking-wide transition hover:opacity-90 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Launch Beautified Astrolabe Wheel (Sydney 2025 Transit) →</span>
            </Link>
          </div>
        </motion.div>

        {/* Preset switcher */}
        <div className="flex flex-wrap gap-2 mb-10">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPreset(p.key)}
              className={`font-mono text-[10px] tracking-[0.16em] uppercase px-4 py-2.5 border transition-colors ${
                preset === p.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Loading / error */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
            <Loader2 className="animate-spin" size={22} />
            <p className="font-mono text-[11px] tracking-[0.15em] uppercase">
              {warming ? "Waking the server…" : "Scanning the sky…"}
            </p>
          </div>
        )}
        {error && !loading && (
          <p className="font-mono text-[11px] text-destructive text-center py-16">{error}</p>
        )}

        {data && !loading && (
          <div className="grid lg:grid-cols-[300px_1fr] gap-10 items-start">

            {/* Current sky snapshot */}
            <div className="border border-border bg-card">
              <div className="px-4 py-3 border-b border-border">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
                  Sky at range start
                </p>
              </div>
              <div className="divide-y divide-border/60">
                {data.positions.map((p) => (
                  <div key={p.name} className="flex items-center gap-3 px-4 py-2.5">
                    <PlanetGlyph name={p.name} size={17} className="text-foreground/80 shrink-0" />
                    <span className="font-mono text-[12px] text-foreground w-16 shrink-0">{p.name}</span>
                    <span className="font-mono text-[12px] text-muted-foreground flex-1 truncate">
                      {p.degree_in_sign.toFixed(1)}° {p.sign}
                    </span>
                    {p.is_retrograde && (
                      <span className="font-mono text-[10px] text-foreground/50" title="retrograde">℞</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Event timeline */}
            <div>
              <div className="flex items-baseline justify-between mb-5">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
                  {data.count} events
                </p>
                <p className="font-mono text-[10px] text-muted-foreground/60">
                  times shown in your local zone
                </p>
              </div>

              {data.events.length === 0 && (
                <p className="font-mono text-[12px] text-muted-foreground py-10">No events in this range.</p>
              )}

              <div className="space-y-8">
                {groups.map(([month, evs]) => (
                  <div key={month}>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground/70 mb-3 border-b border-border/60 pb-2">
                      {month}
                    </p>
                    <ul className="space-y-0">
                      {evs.map((ev, i) => (
                        <li key={i} className="flex items-center gap-4 py-2.5 border-b border-border/40 last:border-0">
                          <div className="font-mono text-[11px] text-muted-foreground w-14 shrink-0 leading-tight">
                            <div className="text-foreground">{fmtDay(ev.date)}</div>
                            <div className="text-muted-foreground/60 text-[10px]">{fmtTime(ev.date)}</div>
                          </div>
                          <div className="w-7 h-7 border border-border flex items-center justify-center shrink-0 text-foreground/70">
                            {ev.planet === "Moon" || ev.planet === "Sun"
                              ? <PlanetGlyph name={ev.planet} size={15} />
                              : <span className="font-mono text-[12px]">{EVENT_MARK[ev.type]}</span>}
                          </div>
                          <div className="min-w-0">
                            <span className="font-body text-[14px] text-foreground">{ev.detail}</span>
                            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted-foreground/50 ml-2">
                              {ev.type === "moon_phase" ? "phase" : ev.type}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
