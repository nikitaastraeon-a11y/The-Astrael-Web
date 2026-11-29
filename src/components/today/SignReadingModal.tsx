import { motion } from "framer-motion";
import { X, Heart, Briefcase, Compass, Sparkles } from "lucide-react";
import { type PlanetPosition, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import { buildReading } from "@/lib/readings";
import { transitsForSign, PLANET_SYMBOLS, houseTheme } from "@/lib/transits";
import { SignFigure } from "@/components/today/SignFigure";

export function SignReadingModal({
  signId, planets, onClose,
}: { signId: number; planets: PlanetPosition[]; onClose: () => void }) {
  const r = buildReading(signId, planets);
  const transits = transitsForSign(signId, planets);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto bg-card border border-border text-foreground"
        onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors">
          <X size={16} />
        </button>

        {/* header */}
        <div className="px-7 pt-7 pb-5 border-b border-border">
          <div className="flex items-center gap-3">
            <SignFigure signId={signId} size={56} className="text-foreground/75" />
            <div>
              <h2 className="font-display text-3xl font-bold">{r.sign}</h2>
              <p className="font-mono text-[11px] text-muted-foreground tracking-wider">{today}</p>
            </div>
          </div>
        </div>

        {/* transit chips */}
        <div className="px-7 py-4 flex flex-wrap gap-1.5 border-b border-border">
          {transits.map((t) => (
            <span key={t.planet} title={`${t.planet} in your ${t.house}th house · ${houseTheme(t.house)}`}
              className="font-mono text-[11px] px-2 py-1 flex items-center gap-1 bg-foreground/[0.05] text-muted-foreground">
              <span style={{ color: getPlanetColor(t.planet) }}>{PLANET_SYMBOLS[t.planet]}</span>
              H{t.house}{t.retrograde && <span className="text-destructive">℞</span>}
              {t.dignity.mark && <span className="text-foreground/70">{t.dignity.mark}</span>}
            </span>
          ))}
        </div>

        {/* body */}
        <div className="px-7 py-6 space-y-5">
          <Block icon={<Sparkles size={15} />} label="Today" text={r.general} />
          <Block icon={<Heart size={15} />} label="Love" text={r.love} />
          <Block icon={<Briefcase size={15} />} label="Work" text={r.career} />
          <Block icon={<Compass size={15} />} label="Do this" text={r.advice} />

          <div className="grid grid-cols-4 gap-2 pt-2">
            <Mini label="Number" value={String(r.luckyNumber)} />
            <Mini label="Colour" value={r.luckyColor} />
            <Mini label="Mood" value={r.mood} />
            <Mini label="Best match" value={r.bestMatch} />
          </div>

          <p className="font-mono text-[10px] pt-1 text-muted-foreground/70">
            Computed from today's live transits by The Astrael. No outside service.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function Block({ icon, label, text }: { icon: React.ReactNode; label: string; text: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5 text-foreground/70">
        {icon}
        <span className="font-mono text-[11px] uppercase tracking-[0.15em]">{label}</span>
      </div>
      <p className="font-body text-[15px] leading-relaxed text-foreground/85">{text}</p>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center py-2.5 bg-foreground/[0.04]">
      <p className="font-mono text-[9px] uppercase mb-0.5 text-muted-foreground">{label}</p>
      <p className="font-display text-sm">{value}</p>
    </div>
  );
}
