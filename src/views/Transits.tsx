"use client";
import { useState, useEffect, useCallback } from "react";
import { Link } from "@/lib/router";
import { Loader2 } from "lucide-react";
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
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "lastYear", label: "Last year" },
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
    <div className="al-studio">

        <header className="al-studio-head">
          <p className="al-eyebrow">Gochar · Sky transits</p>
          <h1>Transits</h1>
          <p>
            How the grahas move through the sidereal zodiac: sign changes, retrograde and
            direct stations, and the phases of the Moon.
          </p>
          <div className="al-studio-actions">
            <Link to="/chart-studio" className="al-btn al-ghost">
              Explore the Vedic chart studio
            </Link>
          </div>
        </header>

        {/* Preset switcher */}
        <div className="al-chips mb-8" role="group" aria-label="Date range">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPreset(p.key)}
              aria-pressed={preset === p.key}
              className="al-tab"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Loading / error */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
            <Loader2 className="animate-spin" size={22} />
            <p className="text-sm">
              {warming ? "Waking the server…" : "Scanning the sky…"}
            </p>
          </div>
        )}
        {error && !loading && (
          <p className="text-sm text-destructive text-center py-16">{error}</p>
        )}

        {data && !loading && (
          <div className="grid lg:grid-cols-[300px_1fr] gap-8 items-start">

            {/* Current sky snapshot */}
            <div className="border border-border bg-card min-w-0">
              <div className="px-4 py-3 border-b border-border">
                <p className="al-label">Sky at range start</p>
              </div>
              <div className="divide-y divide-border">
                {data.positions.map((p) => (
                  <div key={p.name} className="flex items-center gap-3 px-4 py-2.5">
                    <PlanetGlyph name={p.name} size={17} className="text-foreground shrink-0" />
                    <span className="text-sm font-semibold text-foreground w-16 shrink-0">{p.name}</span>
                    <span className="al-num text-[13px] text-muted-foreground flex-1 truncate">
                      {p.degree_in_sign.toFixed(1)}° {p.sign}
                    </span>
                    {p.is_retrograde && (
                      <span className="text-xs text-muted-foreground" title="retrograde">℞</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Event timeline */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <p className="al-label">
                  {data.count} events
                </p>
                <p className="text-xs text-muted-foreground">
                  times shown in your local zone
                </p>
              </div>

              {data.events.length === 0 && (
                <p className="text-sm text-muted-foreground py-10">No events in this range.</p>
              )}

              <div className="space-y-8">
                {groups.map(([month, evs]) => (
                  <div key={month}>
                    <p className="text-[1.05rem] font-bold text-foreground mb-1 border-b border-border pb-2">
                      {month}
                    </p>
                    <ul className="space-y-0">
                      {evs.map((ev, i) => (
                        <li key={i} className="flex items-center gap-4 py-2.5 border-b border-border last:border-0">
                          <div className="al-num text-[12px] text-muted-foreground w-16 shrink-0 leading-tight">
                            <div className="text-foreground">{fmtDay(ev.date)}</div>
                            <div className="text-[11px]">{fmtTime(ev.date)}</div>
                          </div>
                          <div className="w-7 h-7 border border-border flex items-center justify-center shrink-0 text-foreground">
                            {ev.planet === "Moon" || ev.planet === "Sun"
                              ? <PlanetGlyph name={ev.planet} size={15} />
                              : <span className="text-[13px]">{EVENT_MARK[ev.type]}</span>}
                          </div>
                          <div className="min-w-0">
                            <span className="text-[15px] text-foreground">{ev.detail}</span>
                            <span className="text-[11px] tracking-[0.12em] uppercase text-al-gold font-semibold ml-2">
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
  );
}
