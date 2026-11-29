import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import CosmicScroll from "@/components/CosmicScroll";
import { ChartLayoutPicker, RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import { SkyWheel } from "@/components/today/SkyWheel";
import { SignReadingModal } from "@/components/today/SignReadingModal";
import { SignFigure } from "@/components/today/SignFigure";
import { MoonVisualization } from "@/components/moon/MoonVisualization";
import { usePlanetaryPositions, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import {
  allAspects, retrogrades, transitsForSign, signHeadline,
  PLANET_SYMBOLS, NATURE_COLORS,
} from "@/lib/transits";
import { SIGN_NAMES } from "@/lib/vedic";
import { getPanchang } from "@/lib/panchang";

const CARD = "border border-border bg-card/50 backdrop-blur-sm";

export default function TodaySky() {
  const [chartLayout, setChartLayout] = useState<ChartLayout>("circular");
  const { planets, loading, lastUpdated, refetch } = usePlanetaryPositions();
  const [readingSign, setReadingSign] = useState<number | null>(null);

  const panchang = useMemo(() => getPanchang(new Date()), []);
  const aspects = useMemo(() => allAspects(planets), [planets]);
  const retro = useMemo(() => retrogrades(planets), [planets]);

  const sun = planets.find((p) => p.name === "Sun");
  const moon = planets.find((p) => p.name === "Moon");

  return (
    <div className="min-h-screen relative bg-background text-foreground">
      <CosmicScroll />
      <Navbar />

      <main className="relative z-10">
        {/* Hero */}
        <section className="relative pt-28 pb-12 px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="font-mono text-[10px] md:text-[11px] tracking-[0.28em] uppercase text-muted-foreground mb-6">
              The sky right now <span className="text-foreground/40 mx-1">✦</span> Sidereal
            </p>
            <div className="flex justify-center mb-8">
              <div className="w-[300px] h-[300px] md:w-[380px] md:h-[380px]">
                {loading && planets.length === 0
                  ? <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>
                  : chartLayout === "circular" ? <SkyWheel planets={planets} sunSignId={sun?.sign_id} />
                  : <RashiDiagram layout={chartLayout} planets={planets} title="Transit sky" />}
              </div>
            </div>
            <div className="mb-6"><ChartLayoutPicker value={chartLayout} onChange={setChartLayout} /></div>
            <h1 className="font-tech text-4xl md:text-5xl lg:text-6xl font-light tracking-[-0.03em] mb-3">
              Today in the Sky
            </h1>
            <p className="font-display text-xl md:text-2xl text-foreground/90 flex items-center justify-center gap-2.5">
              <MoonVisualization phase={panchang.moonPhase.phase} size={22} />
              {sun && <span>Sun in {sun.sign} ·</span>}<span>Moon in {moon?.sign ?? "…"}</span>
            </p>
            <p className="text-xs md:text-sm text-muted-foreground font-mono mt-2 tracking-wider">
              {panchang.moonPhase.paksha} Paksha · {panchang.moonPhase.vedicTithi} · {moon?.nakshatra}
            </p>
            <button onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 mt-5 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors">
              {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
              {lastUpdated ? `Preview · ${lastUpdated.toLocaleTimeString()}` : "Loading…"}
            </button>
          </motion.div>
        </section>

        {/* Events + Almanac */}
        <section className="max-w-5xl mx-auto px-4 pb-12 grid md:grid-cols-2 gap-6">
          {/* Events */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-6 ${CARD}`}>
            <h2 className="font-display text-2xl font-bold mb-5">What's happening</h2>

            <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted-foreground mb-2">Retrograde</p>
            {retro.length === 0
              ? <p className="text-sm text-muted-foreground mb-5">No planets retrograde today.</p>
              : <div className="flex flex-wrap gap-2 mb-5">
                  {retro.map((p) => (
                    <span key={p.name} className="px-2.5 py-1 text-xs font-mono flex items-center gap-1.5 border border-destructive/30 text-destructive">
                      <span style={{ color: getPlanetColor(p.name) }}>{PLANET_SYMBOLS[p.name]}</span>{p.name} ℞
                    </span>
                  ))}
                </div>}

            <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted-foreground mb-2">Aspects ({aspects.length})</p>
            {aspects.length === 0
              ? <p className="text-sm text-muted-foreground">No tight aspects right now.</p>
              : <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                  {aspects.map((a, i) => (
                    <div key={i} className="flex items-center justify-between text-xs font-mono py-1.5 px-2.5 bg-foreground/[0.04]">
                      <span className="flex items-center gap-1.5">
                        <span style={{ color: getPlanetColor(a.a) }}>{PLANET_SYMBOLS[a.a]}</span>{a.a}
                        <span style={{ color: NATURE_COLORS[a.nature] }}>{a.symbol}</span>
                        <span style={{ color: getPlanetColor(a.b) }}>{PLANET_SYMBOLS[a.b]}</span>{a.b}
                      </span>
                      <span style={{ color: NATURE_COLORS[a.nature] }}>{a.aspectName}<span className="text-muted-foreground ml-2">{a.orb}°</span></span>
                    </div>
                  ))}
                </div>}
          </motion.div>

          {/* Almanac */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-6 ${CARD}`}>
            <h2 className="font-display text-2xl font-bold mb-5">Daily almanac</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Alm label="Day ruler" value={panchang.dayRuler} />
              <Alm label="Yoga" value={panchang.yoga} />
              <Alm label="Karana" value={panchang.karana} />
              <Alm label="Paksha" value={panchang.moonPhase.paksha} />
              <Alm label="Sunrise" value={fmt(panchang.sunrise)} />
              <Alm label="Sunset" value={fmt(panchang.sunset)} />
              <Alm label="Rahu Kaal" value={`${fmt(panchang.rahuKaal.start)}–${fmt(panchang.rahuKaal.end)}`} className="text-destructive" />
              <Alm label="Abhijit" value={`${fmt(panchang.abhijitMuhurta.start)}–${fmt(panchang.abhijitMuhurta.end)}`} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">{panchang.moonPhase.significance}</p>
          </motion.div>
        </section>

        {/* 12 signs */}
        <section className="max-w-6xl mx-auto px-4 pb-24">
          <h2 className="font-display text-3xl font-bold mb-6 text-center">Today for your sign</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SIGN_NAMES.slice(1).map((name, idx) => {
              const signId = idx + 1;
              const transits = transitsForSign(signId, planets);
              return (
                <motion.button key={signId}
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  whileHover={{ y: -3 }} onClick={() => setReadingSign(signId)}
                  className={`p-5 text-left transition-colors hover:bg-foreground/[0.03] ${CARD}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <SignFigure signId={signId} size={42} className="text-foreground/70" />
                    <h3 className="font-display text-xl">{name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3 min-h-[48px]">
                    {planets.length ? signHeadline(signId, planets) : "Reading the sky…"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {transits.slice(0, 6).map((t) => (
                      <span key={t.planet} className="font-mono text-[10px] px-1.5 py-0.5 flex items-center gap-1 bg-foreground/[0.06] text-muted-foreground">
                        <span style={{ color: getPlanetColor(t.planet) }}>{t.symbol}</span>H{t.house}
                        {t.retrograde && <span className="text-destructive">℞</span>}
                      </span>
                    ))}
                  </div>
                  <span className="block mt-3 text-[11px] font-mono uppercase tracking-[0.15em] text-foreground/70">Read more →</span>
                </motion.button>
              );
            })}
          </div>
        </section>
      </main>

      {readingSign && (
        <SignReadingModal signId={readingSign} planets={planets} onClose={() => setReadingSign(null)} />
      )}
    </div>
  );
}

const fmt = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function Alm({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
      <p className={`font-mono text-sm ${className ?? "text-foreground/90"}`}>{value}</p>
    </div>
  );
}
