import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, ChevronDown, ChevronUp } from "lucide-react";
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
    <section className="mt-16 pt-10 border-t border-border">
      <div>
        {/* Header */}
        <div className="max-w-xl mb-6">
          <p className="al-eyebrow">Hora</p>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Planetary hours</h2>
          <p className="text-muted-foreground">
            Each hour of the day is ruled by a planet. Choose a good hora to line up what you do with the sky.
          </p>
        </div>

        {/* Current hora */}
        {currentHora && (
          <div className="al-panel !border-foreground mb-6 !flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="al-label mb-1">Current hora</span>
              <div className="flex items-center gap-3">
                <span className="text-3xl text-al-gold" aria-hidden>{currentHora.symbol}</span>
                <span className="text-2xl font-extrabold tracking-tight">{currentHora.planet} hora</span>
                {currentHora.isDay ? (
                  <Sun className="w-4 h-4 text-muted-foreground" aria-label="Day" />
                ) : (
                  <Moon className="w-4 h-4 text-muted-foreground" aria-label="Night" />
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1 max-w-md">{currentHora.significance}</p>
            </div>
            <p className="al-num text-sm sm:text-right shrink-0">
              {formatTime(currentHora.startTime)} – {formatTime(currentHora.endTime)}
            </p>
          </div>
        )}

        {/* View toggle */}
        <div className="al-tabs !mb-6 !border-b-0" role="group" aria-label="Hora view">
          {(["today", "week"] as View[]).map((v) => (
            <button key={v} type="button" className="al-tab" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === "today" ? "Today’s horas" : "This week"}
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
              {/* Day info */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-sm">
                <p>
                  <span className="text-al-gold mr-1.5" aria-hidden>{dayInfo.dayRulerSymbol}</span>
                  Day ruler: <strong>{dayInfo.dayRuler}</strong>
                </p>
                <p className="al-num text-xs text-muted-foreground">
                  Sunrise {formatTime(dayInfo.sunrise)} · Sunset {formatTime(dayInfo.sunset)}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="al-panel !mt-0">
                  <p className="al-panel-title flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5" /> Day horas
                  </p>
                  <div>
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

                <div className="al-panel !mt-0">
                  <p className="al-panel-title flex items-center gap-2">
                    <Moon className="w-3.5 h-3.5" /> Night horas
                  </p>
                  <div>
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
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {weekHighlights.map((day, i) => {
                  const isToday = day.date.toDateString() === now.toDateString();
                  return (
                    <div
                      key={i}
                      className={`p-3 text-center border bg-card ${isToday ? "border-foreground ring-1 ring-inset ring-foreground" : "border-border"}`}
                    >
                      <span className="al-label">{DAY_LABELS[day.date.getDay()]}</span>
                      <p className="text-xs text-muted-foreground mb-2">
                        {day.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                      <span className="text-2xl block mb-1 text-al-gold" aria-hidden>{day.symbol}</span>
                      <p className="text-sm font-semibold">{day.dayRuler}</p>
                      <div className="mt-3 pt-2 border-t border-border">
                        <p className="text-[.68rem] text-muted-foreground mb-0.5">Best hora</p>
                        <p className="text-xs font-semibold">
                          <span className="text-al-gold" aria-hidden>{day.bestHora.symbol}</span> {day.bestHora.planet}
                        </p>
                        <p className="al-num text-[.68rem] text-muted-foreground">
                          {day.bestHora.startTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Planet guide */}
              <div className="al-panel mt-6">
                <p className="al-panel-title">What each hora is good for</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
                  {Object.entries(PLANET_INFO).map(([planet, info]) => (
                    <div key={planet} className="flex gap-3 py-3 border-b border-border">
                      <span className="text-xl text-al-gold w-6 text-center shrink-0" aria-hidden>{info.symbol}</span>
                      <div>
                        <p className="text-sm font-semibold">{planet}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{info.goodFor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function HoraRow({
  hora,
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
    <div className={`border-b border-border last:border-b-0 ${isCurrent ? "bg-background" : ""}`}>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-2 py-2 text-left hover:bg-background transition-colors"
      >
        <span className="text-sm w-4 text-center text-al-gold" aria-hidden>{hora.symbol}</span>
        <span className={`text-sm flex-1 ${isCurrent ? "font-bold" : ""}`}>{hora.planet}</span>
        <span className="al-num text-xs text-muted-foreground">
          {formatTime(hora.startTime)} – {formatTime(hora.endTime)}
        </span>
        {isCurrent && <span className="al-badge al-badge--ink !text-[.65rem] !px-1.5 !py-0">Now</span>}
        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="text-xs text-muted-foreground px-2 pb-2 pl-9 leading-relaxed">
              Good for: {hora.significance}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
