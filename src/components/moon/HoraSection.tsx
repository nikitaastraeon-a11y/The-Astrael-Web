import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { getDayHoras, getCurrentHora, getWeekHoraHighlights, PLANET_INFO, type HoraEntry } from "@/lib/hora";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type View = "today" | "week";

export default function HoraSection() {
  const [view, setView] = useState<View>("today");
  const [expandedHora, setExpandedHora] = useState<number | null>(null);

  const now = new Date();
  const dayInfo = useMemo(() => getDayHoras(now), []);
  const currentHora = useMemo(() => getCurrentHora(now), []);
  const weekHighlights = useMemo(() => getWeekHoraHighlights(now), []);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  return (
    <section className="max-w-6xl mx-auto px-4 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="font-[var(--font-display)] text-3xl md:text-4xl font-bold mb-2 tracking-wide">
            <span className="text-[#d4af37]">☉</span> Planetary Hora
          </h2>
          <p className="text-sm opacity-50 max-w-xl mx-auto">
            Each hour of the day is governed by a planet. Choose auspicious horas to align your activities with cosmic energy.
          </p>
        </div>

        {/* Current Hora Banner */}
        {currentHora && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl p-5 mb-8 text-center"
            style={{
              background: `linear-gradient(135deg, ${currentHora.color}15, ${currentHora.color}08)`,
              border: `1px solid ${currentHora.color}30`,
            }}
          >
            <p className="text-[10px] font-mono tracking-[0.2em] uppercase opacity-50 mb-1">
              CURRENT HORA
            </p>
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-3xl" style={{ color: currentHora.color }}>{currentHora.symbol}</span>
              <span className="text-2xl font-light">{currentHora.planet} Hora</span>
              {currentHora.isDay ? (
                <Sun className="w-4 h-4 opacity-40" />
              ) : (
                <Moon className="w-4 h-4 opacity-40" />
              )}
            </div>
            <p className="text-xs opacity-50">
              {formatTime(currentHora.startTime)} – {formatTime(currentHora.endTime)}
            </p>
            <p className="text-xs mt-2 opacity-60 max-w-md mx-auto">
              ✦ {currentHora.significance}
            </p>
          </motion.div>
        )}

        {/* View Toggle */}
        <div className="flex justify-center gap-2 mb-6">
          {(["today", "week"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-5 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all ${
                view === v
                  ? "bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30"
                  : "border border-white/10 opacity-50 hover:opacity-80"
              }`}
            >
              {v === "today" ? "Today's Horas" : "Weekly Overview"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {view === "today" ? (
            <motion.div
              key="today"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              {/* Day Info */}
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg" style={{ color: PLANET_INFO[dayInfo.dayRuler]?.color }}>
                    {dayInfo.dayRulerSymbol}
                  </span>
                  <span className="text-sm font-light">
                    Day Ruler: <span className="text-[#d4af37]">{dayInfo.dayRuler}</span>
                  </span>
                </div>
                <div className="text-[10px] font-mono opacity-40">
                  ↑ {formatTime(dayInfo.sunrise)} · ↓ {formatTime(dayInfo.sunset)}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Day Horas */}
                <div
                  className="rounded-2xl p-5"
                  style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Sun className="w-4 h-4 text-[#d4af37]" />
                    <span className="text-sm font-mono tracking-wider uppercase opacity-60">Day Horas</span>
                  </div>
                  <div className="space-y-1">
                    {dayInfo.dayHoras.map((h, i) => (
                      <HoraRow
                        key={i}
                        hora={h}
                        index={i}
                        isCurrent={currentHora?.startTime.getTime() === h.startTime.getTime()}
                        isExpanded={expandedHora === i}
                        onToggle={() => setExpandedHora(expandedHora === i ? null : i)}
                        formatTime={formatTime}
                      />
                    ))}
                  </div>
                </div>

                {/* Night Horas */}
                <div
                  className="rounded-2xl p-5"
                  style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Moon className="w-4 h-4 text-[#94a3b8]" />
                    <span className="text-sm font-mono tracking-wider uppercase opacity-60">Night Horas</span>
                  </div>
                  <div className="space-y-1">
                    {dayInfo.nightHoras.map((h, i) => (
                      <HoraRow
                        key={i}
                        hora={h}
                        index={100 + i}
                        isCurrent={currentHora?.startTime.getTime() === h.startTime.getTime()}
                        isExpanded={expandedHora === 100 + i}
                        onToggle={() => setExpandedHora(expandedHora === 100 + i ? null : 100 + i)}
                        formatTime={formatTime}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="week"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                {weekHighlights.map((day, i) => {
                  const isToday = day.date.toDateString() === now.toDateString();
                  const rulerInfo = PLANET_INFO[day.dayRuler];
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`rounded-xl p-4 text-center ${isToday ? "ring-1 ring-[#d4af37]/40" : ""}`}
                      style={{
                        background: isToday ? "rgba(212,175,55,0.08)" : "rgba(255,255,240,0.02)",
                        border: "1px solid rgba(255,255,240,0.06)",
                      }}
                    >
                      <p className="text-[10px] font-mono opacity-40 mb-1">
                        {DAY_LABELS[day.date.getDay()]}
                      </p>
                      <p className="text-xs opacity-60 mb-2">
                        {day.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                      <span className="text-2xl block mb-1" style={{ color: rulerInfo?.color }}>
                        {day.symbol}
                      </span>
                      <p className="text-xs font-light">{day.dayRuler}</p>
                      <div className="mt-3 pt-2 border-t border-white/5">
                        <p className="text-[9px] font-mono opacity-30 mb-0.5">BEST HORA</p>
                        <p className="text-[10px]" style={{ color: day.bestHora.color }}>
                          {day.bestHora.symbol} {day.bestHora.planet}
                        </p>
                        <p className="text-[9px] opacity-40">
                          {day.bestHora.startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Planet Guide */}
              <div
                className="rounded-2xl p-5 mt-6"
                style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
              >
                <h4 className="text-sm font-mono tracking-wider uppercase opacity-50 mb-4">
                  Planetary Hora Guide
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.entries(PLANET_INFO).map(([planet, info]) => (
                    <div key={planet} className="flex gap-3 p-3 rounded-lg" style={{ background: `${info.color}08` }}>
                      <span className="text-xl" style={{ color: info.color }}>{info.symbol}</span>
                      <div>
                        <p className="text-xs font-medium" style={{ color: info.color }}>{planet}</p>
                        <p className="text-[10px] opacity-50 mt-0.5 leading-relaxed">{info.goodFor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function HoraRow({
  hora,
  index,
  isCurrent,
  isExpanded,
  onToggle,
  formatTime,
}: {
  hora: HoraEntry;
  index: number;
  isCurrent: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  formatTime: (d: Date) => string;
}) {
  return (
    <div
      className={`rounded-lg transition-all cursor-pointer ${
        isCurrent ? "ring-1" : "hover:bg-white/3"
      }`}
      style={{
        background: isCurrent ? `${hora.color}12` : undefined,
        borderColor: isCurrent ? `${hora.color}40` : undefined,
        ...(isCurrent ? { ringColor: `${hora.color}40` } : {}),
      }}
      onClick={onToggle}
    >
      <div className="flex items-center gap-3 px-3 py-2">
        <span className="text-sm" style={{ color: hora.color }}>{hora.symbol}</span>
        <span className="text-xs flex-1">{hora.planet}</span>
        <span className="text-[10px] font-mono opacity-40">
          {formatTime(hora.startTime)} – {formatTime(hora.endTime)}
        </span>
        {isCurrent && (
          <span className="text-[8px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37]">
            NOW
          </span>
        )}
        {isExpanded ? <ChevronUp className="w-3 h-3 opacity-30" /> : <ChevronDown className="w-3 h-3 opacity-30" />}
      </div>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="text-[10px] opacity-50 px-3 pb-2 leading-relaxed">
              ✦ Best for: {hora.significance}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
