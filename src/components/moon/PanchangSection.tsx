import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Clock, AlertTriangle, Sparkles, Shield, ChevronLeft, ChevronRight } from "lucide-react";
import { getPanchang, type PanchangInfo } from "@/lib/panchang";

const QUALITY_COLORS = {
  auspicious: { bg: "rgba(34,197,94,0.08)", border: "rgba(34,197,94,0.2)", text: "#22c55e", label: "Auspicious" },
  inauspicious: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)", text: "#ef4444", label: "Inauspicious" },
  neutral: { bg: "rgba(148,163,184,0.08)", border: "rgba(148,163,184,0.2)", text: "#94a3b8", label: "Neutral" },
};

const formatTime = (d: Date) =>
  d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

export default function PanchangSection() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const panchang = useMemo(() => getPanchang(selectedDate), [selectedDate.toDateString()]);

  const goDay = (offset: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offset);
    setSelectedDate(d);
  };

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  // Live time for Rahu Kaal progress
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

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
            <span className="text-[#d4af37]">🕉</span> Daily Panchang
          </h2>
          <p className="text-sm opacity-50 max-w-xl mx-auto">
            Complete Hindu almanac with Yoga, Karana, and inauspicious time windows for mindful planning.
          </p>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <button onClick={() => goDay(-1)} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <p className="font-[var(--font-display)] text-xl md:text-2xl font-bold">
              {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
            </p>
            {!isToday && (
              <button
                onClick={() => setSelectedDate(new Date())}
                className="text-[10px] font-mono text-[#d4af37] hover:underline mt-1"
              >
                ← Back to Today
              </button>
            )}
          </div>
          <button onClick={() => goDay(1)} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Main Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDate.toDateString()}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {/* Sun Times Card */}
            <PanchangCard title="Sun & Moon" icon={<Sun className="w-4 h-4 text-[#f59e0b]" />}>
              <div className="grid grid-cols-2 gap-3">
                <MiniStat icon="↑" label="Sunrise" value={formatTime(panchang.sunrise)} color="#f59e0b" />
                <MiniStat icon="↓" label="Sunset" value={formatTime(panchang.sunset)} color="#f97316" />
                <MiniStat icon="☽" label="Tithi" value={panchang.moonPhase.vedicTithi} color="#94a3b8" />
                <MiniStat icon="◐" label="Paksha" value={panchang.moonPhase.paksha} color="#d4af37" />
              </div>
              <div className="mt-3 pt-3 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono opacity-40">Day Ruler</span>
                  <span className="text-xs text-[#d4af37]">{panchang.dayRuler}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] font-mono opacity-40">Illumination</span>
                  <span className="text-xs">{panchang.moonPhase.illumination}%</span>
                </div>
              </div>
            </PanchangCard>

            {/* Yoga Card */}
            <PanchangCard title="Yoga" icon={<Sparkles className="w-4 h-4 text-[#d4af37]" />}>
              <div className="text-center py-2">
                <QualityBadge quality={panchang.yogaQuality} />
                <p className="font-[var(--font-display)] text-2xl font-bold mt-2 mb-1">
                  {panchang.yoga}
                </p>
                <p className="text-[10px] font-mono opacity-40">
                  Yoga #{panchang.yogaNumber} of 27
                </p>
              </div>
              <div className="mt-3">
                <p className="text-[10px] font-mono opacity-40 mb-1">CYCLE POSITION</p>
                <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,240,0.06)" }}>
                  <motion.div
                    className="absolute h-full rounded-full"
                    style={{ background: QUALITY_COLORS[panchang.yogaQuality].text }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(panchang.yogaNumber / 27) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </PanchangCard>

            {/* Karana Card */}
            <PanchangCard title="Karana" icon={<Moon className="w-4 h-4 text-[#8b5cf6]" />}>
              <div className="text-center py-2">
                <QualityBadge quality={panchang.karanaQuality} />
                <p className="font-[var(--font-display)] text-2xl font-bold mt-2 mb-1">
                  {panchang.karana}
                </p>
                <p className="text-[10px] font-mono opacity-40">
                  Half-tithi division
                </p>
              </div>
              <div
                className="mt-3 rounded-lg p-3 text-[10px] opacity-50 leading-relaxed"
                style={{ background: "rgba(255,255,240,0.03)" }}
              >
                Karana is half of a Tithi. There are 11 Karanas — 7 movable (repeat 8 times) and 4 fixed. Each carries distinct energy for activities.
              </div>
            </PanchangCard>

            {/* Rahu Kaal */}
            <KaalCard
              title="Rahu Kaal"
              subtitle="Avoid new ventures"
              icon={<AlertTriangle className="w-4 h-4 text-[#ef4444]" />}
              kaal={panchang.rahuKaal}
              color="#ef4444"
              now={now}
              isToday={isToday}
            />

            {/* Gulika Kaal */}
            <KaalCard
              title="Gulika Kaal"
              subtitle="Avoid auspicious work"
              icon={<Shield className="w-4 h-4 text-[#f97316]" />}
              kaal={panchang.gulikaKaal}
              color="#f97316"
              now={now}
              isToday={isToday}
            />

            {/* Yamaghanda + Abhijit */}
            <PanchangCard title="Special Times" icon={<Clock className="w-4 h-4 text-[#22c55e]" />}>
              <div className="space-y-3">
                <TimeBlock
                  label="Yamaghanda"
                  sublabel="Inauspicious"
                  start={panchang.yamaghanda.start}
                  end={panchang.yamaghanda.end}
                  color="#f97316"
                  quality="inauspicious"
                />
                <div className="border-t border-white/5" />
                <TimeBlock
                  label="Abhijit Muhurta"
                  sublabel="Most Auspicious"
                  start={panchang.abhijitMuhurta.start}
                  end={panchang.abhijitMuhurta.end}
                  color="#22c55e"
                  quality="auspicious"
                />
                <p className="text-[10px] opacity-40 leading-relaxed">
                  Abhijit is the most auspicious muhurta of the day — ideal for starting anything important.
                </p>
              </div>
            </PanchangCard>
          </motion.div>
        </AnimatePresence>

        {/* Tithi Significance */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-6 rounded-2xl p-5"
          style={{ background: "rgba(212,175,55,0.04)", border: "1px solid rgba(212,175,55,0.1)" }}
        >
          <div className="flex items-start gap-3">
            <span className="text-xl">✦</span>
            <div>
              <p className="text-sm text-[#d4af37] font-medium mb-1">
                {panchang.moonPhase.vedicTithi} — {panchang.moonPhase.paksha} Paksha
              </p>
              <p className="text-xs opacity-60 leading-relaxed">{panchang.moonPhase.significance}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ── Sub-components ──

function PanchangCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "rgba(255,255,240,0.02)", border: "1px solid rgba(255,255,240,0.06)" }}
    >
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <span className="text-sm font-mono tracking-wider uppercase opacity-60">{title}</span>
      </div>
      {children}
    </div>
  );
}

function MiniStat({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg p-2.5 text-center" style={{ background: "rgba(255,255,240,0.03)" }}>
      <span className="text-sm" style={{ color }}>{icon}</span>
      <p className="text-[9px] font-mono opacity-40 mt-0.5">{label}</p>
      <p className="text-xs mt-0.5">{value}</p>
    </div>
  );
}

function QualityBadge({ quality }: { quality: "auspicious" | "inauspicious" | "neutral" }) {
  const c = QUALITY_COLORS[quality];
  return (
    <span
      className="inline-block text-[10px] font-mono tracking-wider uppercase px-3 py-1 rounded-full"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
    >
      {c.label}
    </span>
  );
}

function KaalCard({
  title, subtitle, icon, kaal, color, now, isToday,
}: {
  title: string; subtitle: string; icon: React.ReactNode;
  kaal: { start: Date; end: Date }; color: string; now: number; isToday: boolean;
}) {
  const isActive = isToday && now >= kaal.start.getTime() && now < kaal.end.getTime();
  const progress = isToday
    ? Math.max(0, Math.min(1, (now - kaal.start.getTime()) / (kaal.end.getTime() - kaal.start.getTime())))
    : 0;

  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: isActive ? `${color}08` : "rgba(255,255,240,0.02)",
        border: isActive ? `1px solid ${color}30` : "1px solid rgba(255,255,240,0.06)",
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <div>
          <span className="text-sm font-mono tracking-wider uppercase opacity-60">{title}</span>
          {isActive && (
            <span className="ml-2 text-[8px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded-full" style={{ background: `${color}20`, color }}>
              ACTIVE NOW
            </span>
          )}
        </div>
      </div>
      <div className="text-center py-2">
        <p className="font-[var(--font-display)] text-xl font-bold mb-1">
          {formatTime(kaal.start)} – {formatTime(kaal.end)}
        </p>
        <p className="text-[10px] opacity-40">{subtitle}</p>
      </div>
      {isToday && (
        <div className="mt-3">
          <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,240,0.06)" }}>
            <div
              className="absolute h-full rounded-full transition-all duration-1000"
              style={{ background: color, width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function TimeBlock({
  label, sublabel, start, end, color, quality,
}: {
  label: string; sublabel: string; start: Date; end: Date; color: string;
  quality: "auspicious" | "inauspicious";
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs">{label}</p>
        <p className="text-[10px]" style={{ color }}>{sublabel}</p>
      </div>
      <p className="text-sm font-mono">{formatTime(start)} – {formatTime(end)}</p>
    </div>
  );
}
