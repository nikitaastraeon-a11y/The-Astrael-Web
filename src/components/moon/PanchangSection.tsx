import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Clock, AlertTriangle, Sparkles, Shield, ChevronLeft, ChevronRight } from "lucide-react";
import { getPanchang, type PanchangInfo } from "@/lib/panchang";

// Quality tags in site tokens: one ink tag for good times, outlined tags for the rest.
const QUALITY_BADGE = {
  auspicious: { className: "al-badge al-badge--ink", label: "Auspicious" },
  inauspicious: { className: "al-badge", label: "Inauspicious" },
  neutral: { className: "al-badge", label: "Neutral" },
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
    <section className="mt-16 pt-10 border-t border-border">
      <div>
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
          <div className="max-w-xl">
            <p className="al-eyebrow">Panchang</p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Daily Panchang</h2>
            <p className="text-muted-foreground">
              The Hindu almanac for the day: yoga, karana, and the time windows to plan around.
            </p>
          </div>

          {/* Date navigation */}
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => goDay(-1)} aria-label="Previous day" className="w-10 h-10 shrink-0 flex items-center justify-center border border-border hover:border-foreground transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center min-w-0">
              <p className="font-bold">
                {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </p>
              {!isToday && (
                <button type="button" onClick={() => setSelectedDate(new Date())} className="al-link text-xs mt-0.5">
                  Back to today
                </button>
              )}
            </div>
            <button type="button" onClick={() => goDay(1)} aria-label="Next day" className="w-10 h-10 shrink-0 flex items-center justify-center border border-border hover:border-foreground transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDate.toDateString()}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <PanchangCard title="Sun and Moon" icon={<Sun className="w-3.5 h-3.5" />}>
              <dl className="al-kv">
                <div><dt>Sunrise</dt><dd className="al-num">{formatTime(panchang.sunrise)}</dd></div>
                <div><dt>Sunset</dt><dd className="al-num">{formatTime(panchang.sunset)}</dd></div>
                <div><dt>Tithi</dt><dd>{panchang.moonPhase.vedicTithi}</dd></div>
                <div><dt>Paksha</dt><dd>{panchang.moonPhase.paksha}</dd></div>
                <div><dt>Day ruler</dt><dd>{panchang.dayRuler}</dd></div>
                <div><dt>Illumination</dt><dd className="al-num">{panchang.moonPhase.illumination}%</dd></div>
              </dl>
            </PanchangCard>

            <PanchangCard title="Yoga" icon={<Sparkles className="w-3.5 h-3.5" />}>
              <div className="py-1">
                <QualityBadge quality={panchang.yogaQuality} />
                <p className="text-2xl font-extrabold tracking-tight mt-2 mb-0.5">{panchang.yoga}</p>
                <p className="text-xs text-muted-foreground">Yoga {panchang.yogaNumber} of 27</p>
              </div>
              <div className="mt-4">
                <span className="al-label mb-1.5">Place in the cycle</span>
                <div className="relative h-1.5 overflow-hidden bg-border">
                  <motion.div
                    className="absolute h-full bg-foreground"
                    initial={{ width: 0 }}
                    animate={{ width: `${(panchang.yogaNumber / 27) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </PanchangCard>

            <PanchangCard title="Karana" icon={<Moon className="w-3.5 h-3.5" />}>
              <div className="py-1">
                <QualityBadge quality={panchang.karanaQuality} />
                <p className="text-2xl font-extrabold tracking-tight mt-2 mb-0.5">{panchang.karana}</p>
                <p className="text-xs text-muted-foreground">Half of a tithi</p>
              </div>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                A karana is half of a tithi. There are 11: seven movable ones that repeat eight times, and four fixed.
                Each carries its own energy for activities.
              </p>
            </PanchangCard>

            <KaalCard
              title="Rahu Kaal"
              subtitle="Avoid starting new ventures"
              icon={<AlertTriangle className="w-3.5 h-3.5" />}
              kaal={panchang.rahuKaal}
              color=""
              now={now}
              isToday={isToday}
            />

            <KaalCard
              title="Gulika Kaal"
              subtitle="Avoid auspicious work"
              icon={<Shield className="w-3.5 h-3.5" />}
              kaal={panchang.gulikaKaal}
              color=""
              now={now}
              isToday={isToday}
            />

            <PanchangCard title="Special times" icon={<Clock className="w-3.5 h-3.5" />}>
              <div className="space-y-3">
                <TimeBlock
                  label="Yamaghanda"
                  sublabel="Inauspicious"
                  start={panchang.yamaghanda.start}
                  end={panchang.yamaghanda.end}
                  color=""
                  quality="inauspicious"
                />
                <div className="border-t border-border" />
                <TimeBlock
                  label="Abhijit Muhurta"
                  sublabel="Most auspicious"
                  start={panchang.abhijitMuhurta.start}
                  end={panchang.abhijitMuhurta.end}
                  color=""
                  quality="auspicious"
                />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Abhijit is the most auspicious muhurta of the day, a good time to start anything important.
                </p>
              </div>
            </PanchangCard>
          </motion.div>
        </AnimatePresence>

        {/* Tithi significance */}
        <div className="mt-4 al-panel !border-l-2 !border-l-al-gold">
          <p className="font-semibold mb-1">
            {panchang.moonPhase.vedicTithi} · {panchang.moonPhase.paksha} Paksha
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">{panchang.moonPhase.significance}</p>
        </div>
      </div>
    </section>
  );
}

// ── Sub-components ──

function PanchangCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="al-panel !mt-0">
      <p className="al-panel-title flex items-center gap-2">
        {icon}
        {title}
      </p>
      {children}
    </div>
  );
}

function QualityBadge({ quality }: { quality: "auspicious" | "inauspicious" | "neutral" }) {
  const c = QUALITY_BADGE[quality];
  return <span className={c.className}>{c.label}</span>;
}

function KaalCard({
  title, subtitle, icon, kaal, now, isToday,
}: {
  title: string; subtitle: string; icon: React.ReactNode;
  kaal: { start: Date; end: Date }; color?: string; now: number; isToday: boolean;
}) {
  const isActive = isToday && now >= kaal.start.getTime() && now < kaal.end.getTime();
  const progress = isToday
    ? Math.max(0, Math.min(1, (now - kaal.start.getTime()) / (kaal.end.getTime() - kaal.start.getTime())))
    : 0;

  return (
    <div className={`al-panel !mt-0 ${isActive ? "!border-foreground" : ""}`}>
      <p className="al-panel-title flex flex-wrap items-center gap-2">
        {icon}
        {title}
        {isActive && <span className="al-badge al-badge--ink !tracking-normal !normal-case">Now</span>}
      </p>
      <p className="al-num text-lg font-bold">
        {formatTime(kaal.start)} – {formatTime(kaal.end)}
      </p>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
      {isToday && (
        <div className="mt-4 relative h-1.5 overflow-hidden bg-border">
          <div
            className="absolute h-full bg-foreground transition-all duration-1000"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

function TimeBlock({
  label, sublabel, start, end,
}: {
  label: string; sublabel: string; start: Date; end: Date; color?: string;
  quality: "auspicious" | "inauspicious";
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
      <p className="al-num text-sm text-right">{formatTime(start)} – {formatTime(end)}</p>
    </div>
  );
}
