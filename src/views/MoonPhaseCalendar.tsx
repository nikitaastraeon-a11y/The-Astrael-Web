"use client";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { MoonVisualization } from "@/components/moon/MoonVisualization";
import HoraSection from "@/components/moon/HoraSection";
import PanchangSection from "@/components/moon/PanchangSection";
import { getMoonPhase, getMonthPhases, getUpcomingKeyPhases, type MoonPhaseInfo } from "@/lib/moonPhase";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Key phases as a phase fraction, so the list can show the drawn moon instead of an emoji.
const KEY_PHASE: Record<string, number> = { "New Moon": 0, "First Quarter": 0.25, "Full Moon": 0.5, "Last Quarter": 0.75 };

export default function MoonPhaseCalendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  const monthPhases = useMemo(() => getMonthPhases(year, month), [year, month]);
  const todayPhase = useMemo(() => getMoonPhase(today), []);
  const upcomingPhases = useMemo(() => getUpcomingKeyPhases(today), []);

  const selectedPhase = selectedDay
    ? monthPhases.find((p) => p.date.getDate() === selectedDay) || null
    : null;

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
    setSelectedDay(null);
  };

  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <main className="al-studio">
      {/* Head: today's moon */}
      <div className="flex flex-col-reverse gap-6 md:flex-row md:items-end md:justify-between mb-8">
        <header className="al-studio-head !mb-0">
          <p className="al-eyebrow">Moon calendar</p>
          <h1>Moon phase calendar</h1>
          <p>
            Today the Moon is a {todayPhase.phaseName.toLowerCase()}, {todayPhase.illumination}% lit.{" "}
            {todayPhase.paksha} Paksha, tithi {todayPhase.vedicTithi}.
          </p>
        </header>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="shrink-0 self-start md:self-auto"
        >
          <MoonVisualization phase={todayPhase.phase} size={150} />
        </motion.div>
      </div>

      {/* Upcoming key phases */}
      <section aria-label="Coming up" className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-border mb-10">
        {upcomingPhases.map((p, i) => (
          <div key={i} className="flex items-center gap-3 p-4 border-r border-b border-border bg-card">
            <MoonVisualization phase={KEY_PHASE[p.name] ?? 0} size={34} animated={false} />
            <div className="min-w-0">
              <span className="al-label">{p.name}</span>
              <p className="font-bold">
                {p.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Calendar + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-6 items-start">
        <section className="al-panel min-w-0 !px-3 sm:!px-6">
          {/* Month navigation */}
          <div className="flex items-center justify-between gap-2 mb-5">
            <button type="button" onClick={prevMonth} aria-label="Previous month" className="w-10 h-10 flex items-center justify-center border border-border hover:border-foreground transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="!m-0 !text-2xl !font-extrabold !tracking-tight !normal-case !text-foreground">
              {MONTH_NAMES[month]} {year}
            </h2>
            <button type="button" onClick={nextMonth} aria-label="Next month" className="w-10 h-10 flex items-center justify-center border border-border hover:border-foreground transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAY_NAMES.map((d) => (
              <div key={d} className="text-center text-[.68rem] tracking-[.12em] uppercase text-al-gold font-semibold py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {monthPhases.map((dayInfo) => {
              const day = dayInfo.date.getDate();
              const isSel = selectedDay === day;
              const isTod = isToday(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={isSel}
                  aria-label={`${MONTH_NAMES[month]} ${day}: ${dayInfo.phaseName}`}
                  onClick={() => setSelectedDay(day)}
                  className={`relative min-w-0 flex flex-col items-center py-2 px-0.5 border transition-colors ${
                    isSel
                      ? "border-foreground ring-1 ring-inset ring-foreground bg-background"
                      : isTod
                      ? "border-al-gold bg-background"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <MoonVisualization phase={dayInfo.phase} size={26} animated={false} />
                  <span className={`al-num text-xs mt-1 ${isTod ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                    {day}
                  </span>
                  {dayInfo.isAuspicious && (
                    <Sparkles className="absolute top-0.5 right-0.5 w-2.5 h-2.5 text-al-gold" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-al-gold" aria-hidden /> Auspicious tithi
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 border border-al-gold" aria-hidden /> Today
            </span>
          </div>
        </section>

        {/* Detail sidebar */}
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            {selectedPhase ? (
              <motion.section
                key={selectedDay}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="al-panel"
              >
                <div className="flex justify-center mb-4">
                  <MoonVisualization phase={selectedPhase.phase} size={120} />
                </div>
                <h3 className="text-center">
                  {MONTH_NAMES[month]} {selectedDay}, {year}
                </h3>
                <p className="text-center text-muted-foreground text-sm mb-4">{selectedPhase.phaseName}</p>

                <dl className="al-kv mb-5">
                  <Stat label="Illumination" value={`${selectedPhase.illumination}%`} />
                  <Stat label="Moon age" value={`${selectedPhase.age} days`} />
                  <Stat label="Paksha" value={selectedPhase.paksha} />
                  <Stat label="Tithi number" value={`${selectedPhase.tithiNumber}`} />
                </dl>

                <div className="pl-3 border-l-2 border-al-gold mb-5">
                  <p className="text-sm font-semibold mb-1 flex flex-wrap items-center gap-2">
                    {selectedPhase.vedicTithi}
                    {selectedPhase.isAuspicious && <span className="al-badge">Auspicious</span>}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedPhase.significance}</p>
                </div>

                <div>
                  <span className="al-label mb-2">Place in the lunar cycle</span>
                  <div className="relative h-1.5 overflow-hidden bg-border">
                    <motion.div
                      className="absolute h-full bg-foreground"
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedPhase.phase * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <div className="flex justify-between text-[.7rem] text-muted-foreground mt-1">
                    <span>New</span>
                    <span>Full</span>
                    <span>New</span>
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="al-panel text-center !py-10"
              >
                <p className="text-muted-foreground">Choose a day to see its details.</p>
              </motion.section>
            )}
          </AnimatePresence>

          <section className="al-panel">
            <h2>Vedic Moon wisdom</h2>
            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">Shukla Paksha</strong> (the waxing half) suits new beginnings,
                growth, expansion and building things.
              </p>
              <p>
                <strong className="text-foreground">Krishna Paksha</strong> (the waning half) favours reflection,
                finishing, letting go and spiritual practice.
              </p>
              <p>
                <strong className="text-foreground">Ekadashi</strong> fasting is kept twice a month for purification
                and devotion to Lord Vishnu.
              </p>
            </div>
          </section>
        </div>
      </div>

      <PanchangSection />

      <HoraSection />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="al-num">{value}</dd>
    </div>
  );
}
