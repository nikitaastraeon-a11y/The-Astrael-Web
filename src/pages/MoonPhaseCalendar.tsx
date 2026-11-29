import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import { MoonVisualization } from "@/components/moon/MoonVisualization";
import HoraSection from "@/components/moon/HoraSection";
import PanchangSection from "@/components/moon/PanchangSection";
import { getMoonPhase, getMonthPhases, getUpcomingKeyPhases, type MoonPhaseInfo } from "@/lib/moonPhase";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
    <div className="min-h-screen bg-[#060610] text-[#e8e4d8] overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 pb-16 px-4 text-center overflow-hidden">
        {/* Starfield background */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 60 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                background: "rgba(255,255,240,0.5)",
                animation: `twinkle ${2 + Math.random() * 4}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 3}s`,
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <div className="flex justify-center mb-6">
            <MoonVisualization phase={todayPhase.phase} size={160} />
          </div>
          <h1 className="font-[var(--font-display)] text-4xl md:text-5xl lg:text-6xl font-bold mb-3 tracking-wide">
            Moon Phase Calendar
          </h1>
          <p className="text-lg md:text-xl font-light opacity-70 mb-2">
            {todayPhase.emoji} Today: <span className="text-[#d4af37]">{todayPhase.phaseName}</span> · {todayPhase.illumination}% illuminated
          </p>
          <p className="text-sm opacity-50 font-mono">
            {todayPhase.paksha} Paksha · Tithi: {todayPhase.vedicTithi}
          </p>
        </motion.div>
      </section>

      {/* Upcoming Key Phases */}
      <section className="max-w-4xl mx-auto px-4 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {upcomingPhases.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,240,0.03)", border: "1px solid rgba(255,255,240,0.06)" }}
            >
              <span className="text-2xl">{p.emoji}</span>
              <p className="text-xs font-mono mt-1 opacity-60">{p.name}</p>
              <p className="text-sm mt-1 text-[#d4af37]">
                {p.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Calendar + Detail */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid lg:grid-cols-[1fr_340px] gap-8">
          {/* Calendar Grid */}
          <div
            className="rounded-2xl p-5 md:p-8"
            style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
          >
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-[var(--font-display)] text-2xl md:text-3xl font-bold">
                {MONTH_NAMES[month]} {year}
              </h2>
              <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAY_NAMES.map((d) => (
                <div key={d} className="text-center text-xs font-mono opacity-40 py-1">{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {/* Day cells */}
              {monthPhases.map((dayInfo) => {
                const day = dayInfo.date.getDate();
                const isSel = selectedDay === day;
                const isTod = isToday(day);
                return (
                  <motion.button
                    key={day}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedDay(day)}
                    className={`relative flex flex-col items-center py-2 px-1 rounded-xl transition-all ${
                      isSel
                        ? "ring-1 ring-[#d4af37]/50 bg-[#d4af37]/10"
                        : "hover:bg-white/5"
                    } ${isTod ? "bg-white/5" : ""}`}
                  >
                    <span className="text-lg leading-none">{dayInfo.emoji}</span>
                    <span className={`text-xs mt-1 font-mono ${isTod ? "text-[#d4af37] font-bold" : "opacity-70"}`}>
                      {day}
                    </span>
                    {dayInfo.isAuspicious && (
                      <Sparkles className="absolute top-0.5 right-0.5 w-2.5 h-2.5 text-[#d4af37]/60" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-5 text-[10px] font-mono opacity-40">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#d4af37]/60" /> Auspicious Tithi
              </span>
              <span>🌑 New Moon</span>
              <span>🌕 Full Moon</span>
            </div>
          </div>

          {/* Detail Sidebar */}
          <div className="space-y-5">
            <AnimatePresence mode="wait">
              {selectedPhase ? (
                <motion.div
                  key={selectedDay}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="rounded-2xl p-6"
                  style={{ background: "rgba(255,255,240,0.03)", border: "1px solid rgba(255,255,240,0.08)" }}
                >
                  <div className="flex justify-center mb-4">
                    <MoonVisualization phase={selectedPhase.phase} size={120} />
                  </div>
                  <h3 className="font-[var(--font-display)] text-xl text-center mb-1">
                    {MONTH_NAMES[month]} {selectedDay}, {year}
                  </h3>
                  <p className="text-center text-[#d4af37] text-sm mb-4">{selectedPhase.phaseName}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <Stat label="Illumination" value={`${selectedPhase.illumination}%`} />
                    <Stat label="Moon Age" value={`${selectedPhase.age} days`} />
                    <Stat label="Paksha" value={selectedPhase.paksha} />
                    <Stat label="Tithi #" value={`${selectedPhase.tithiNumber}`} />
                  </div>

                  {/* Vedic Info */}
                  <div
                    className="rounded-xl p-4 mb-4"
                    style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.12)" }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-[#d4af37]" />
                      <span className="text-sm font-mono text-[#d4af37]">
                        {selectedPhase.vedicTithi}
                        {selectedPhase.isAuspicious && " ✦ Auspicious"}
                      </span>
                    </div>
                    <p className="text-xs opacity-60 leading-relaxed">{selectedPhase.significance}</p>
                  </div>

                  {/* Phase Cycle Bar */}
                  <div className="mt-4">
                    <p className="text-[10px] font-mono opacity-40 mb-2">LUNAR CYCLE POSITION</p>
                    <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,240,0.06)" }}>
                      <motion.div
                        className="absolute h-full rounded-full"
                        style={{ background: "linear-gradient(90deg, #d4af37, #f5e6a3)" }}
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedPhase.phase * 100}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono opacity-30 mt-1">
                      <span>🌑 New</span>
                      <span>🌕 Full</span>
                      <span>🌑 New</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-2xl p-8 text-center"
                  style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
                >
                  <p className="text-lg opacity-40">Select a day to view details</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Vedic Moon Wisdom */}
            <div
              className="rounded-2xl p-5"
              style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
            >
              <h4 className="font-[var(--font-display)] text-lg mb-3 flex items-center gap-2">
                <span className="text-[#d4af37]">☽</span> Vedic Moon Wisdom
              </h4>
              <div className="space-y-3 text-xs opacity-60 leading-relaxed">
                <p>
                  <strong className="text-[#d4af37]/80">Shukla Paksha</strong> (waxing phase) is ideal for new beginnings,
                  growth, expansion, and constructive activities.
                </p>
                <p>
                  <strong className="text-[#d4af37]/80">Krishna Paksha</strong> (waning phase) favors introspection,
                  completion, release, and spiritual practices.
                </p>
                <p>
                  <strong className="text-[#d4af37]/80">Ekadashi</strong> fasting is observed twice monthly for spiritual
                  purification and devotion to Lord Vishnu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Panchang Section */}
      <PanchangSection />

      {/* Hora Section */}
      <HoraSection />

      {/* CSS for star twinkle */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-lg p-3 text-center"
      style={{ background: "rgba(255,255,240,0.03)" }}
    >
      <p className="text-[10px] font-mono opacity-40 mb-0.5">{label}</p>
      <p className="text-sm font-mono">{value}</p>
    </div>
  );
}
