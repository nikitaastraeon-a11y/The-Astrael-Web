"use client";
import { useMemo, useState } from "react";
import { useNow } from "@/hooks/useNow";
import { RefreshCw, Loader2 } from "lucide-react";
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

export default function TodaySky() {
  const [chartLayout, setChartLayout] = useState<ChartLayout>("circular");
  const { planets, loading, lastUpdated, refetch } = usePlanetaryPositions();
  const [readingSign, setReadingSign] = useState<number | null>(null);

  const now = useNow();
  const day = now.toDateString();
  const panchang = useMemo(() => getPanchang(now), [day]); // eslint-disable-line react-hooks/exhaustive-deps
  const aspects = useMemo(() => allAspects(planets), [planets]);
  const retro = useMemo(() => retrogrades(planets), [planets]);

  const sun = planets.find((p) => p.name === "Sun");
  const moon = planets.find((p) => p.name === "Moon");

  return (
    <div className="relative text-foreground">
      <CosmicScroll />

      <main className="al-studio relative z-10">
        <header className="al-studio-head">
          <p className="al-eyebrow">The sky right now · Sidereal</p>
          <h1>Today in the sky</h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 al-studio-line">
            <MoonVisualization phase={panchang.moonPhase.phase} size={22} />
            {sun && <span>Sun in {sun.sign} ·</span>}<span>Moon in {moon?.sign ?? "…"}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {panchang.moonPhase.paksha} Paksha · {panchang.moonPhase.vedicTithi} · {moon?.nakshatra}
          </p>
        </header>

        {/* Sky wheel + events + almanac */}
        <section className="grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-6 items-start mb-16">
          <div className="al-canvas flex-col gap-5">
            <div className="w-full max-w-[380px] aspect-square">
              {loading && planets.length === 0
                ? <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>
                : chartLayout === "circular" ? <SkyWheel planets={planets} sunSignId={sun?.sign_id} />
                : <RashiDiagram layout={chartLayout} planets={planets} title="Transit sky" />}
            </div>
            <ChartLayoutPicker value={chartLayout} onChange={setChartLayout} />
            <button type="button" onClick={() => refetch()} className="al-btn al-ghost al-sm">
              {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Loading…"}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4 min-w-0">
          {/* Events */}
          <div className="al-panel min-w-0">
            <h3 className="mb-4">What's happening</h3>

            <p className="al-label mb-2">Retrograde</p>
            {retro.length === 0
              ? <p className="text-sm text-muted-foreground mb-5">No planets retrograde today.</p>
              : <div className="flex flex-wrap gap-2 mb-5">
                  {retro.map((p) => (
                    <span key={p.name} className="al-badge">
                      <span style={{ color: getPlanetColor(p.name) }}>{PLANET_SYMBOLS[p.name]}</span>{p.name} ℞
                    </span>
                  ))}
                </div>}

            <p className="al-label mb-2">Aspects ({aspects.length})</p>
            {aspects.length === 0
              ? <p className="text-sm text-muted-foreground">No whole-sign contacts.</p>
              : <div className="max-h-[260px] overflow-y-auto pr-1 border-t border-border">
                  {aspects.map((a, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 text-[13px] py-2 border-b border-border">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span style={{ color: getPlanetColor(a.a) }}>{PLANET_SYMBOLS[a.a]}</span>{a.a}
                        <span style={{ color: NATURE_COLORS[a.nature] }}>{a.symbol}</span>
                        <span style={{ color: getPlanetColor(a.b) }}>{PLANET_SYMBOLS[a.b]}</span>{a.b}
                      </span>
                      <span className="text-muted-foreground shrink-0">{a.aspectName}</span>
                    </div>
                  ))}
                </div>}
          </div>

          {/* Almanac */}
          <div className="al-panel min-w-0 !mt-0">
            <h3 className="mb-4">Daily almanac</h3>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
              <Alm label="Day ruler" value={panchang.dayRuler} />
              <Alm label="Yoga" value={panchang.yoga} />
              <Alm label="Karana" value={panchang.karana} />
              <Alm label="Paksha" value={panchang.moonPhase.paksha} />
              <Alm label="Sunrise" value={fmt(panchang.sunrise)} />
              <Alm label="Sunset" value={fmt(panchang.sunset)} />
              <Alm label="Rahu Kaal" value={`${fmt(panchang.rahuKaal.start)}–${fmt(panchang.rahuKaal.end)}`} className="text-destructive" />
              <Alm label="Abhijit" value={`${fmt(panchang.abhijitMuhurta.start)}–${fmt(panchang.abhijitMuhurta.end)}`} />
            </div>
            <p className="text-sm text-muted-foreground mt-5 leading-relaxed">{panchang.moonPhase.significance}</p>
          </div>
          </div>
        </section>

        {/* 12 signs */}
        <section>
          <h2 className="text-[1.6rem] font-extrabold tracking-tight mb-5">Today for your sign</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SIGN_NAMES.slice(1).map((name, idx) => {
              const signId = idx + 1;
              const transits = transitsForSign(signId, planets);
              return (
                <button key={signId} type="button" onClick={() => setReadingSign(signId)}
                  className="p-5 text-left border border-border bg-card transition-colors hover:border-foreground">
                  <div className="flex items-center gap-3 mb-2">
                    <SignFigure signId={signId} size={42} className="text-foreground/70" />
                    <h3 className="text-xl font-bold">{name}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3 min-h-[48px]">
                    {planets.length ? signHeadline(signId, planets) : "Reading the sky…"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {transits.slice(0, 6).map((t) => (
                      <span key={t.planet} className="al-num text-[11px] px-1.5 py-0.5 flex items-center gap-1 border border-border text-muted-foreground">
                        <span style={{ color: getPlanetColor(t.planet) }}>{t.symbol}</span>H{t.house}
                        {t.retrograde && <span className="text-destructive">℞</span>}
                      </span>
                    ))}
                  </div>
                  <span className="al-link block mt-3 text-sm">Read more</span>
                </button>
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
      <p className="al-label text-[.68rem]">{label}</p>
      <p className={`mt-0.5 font-semibold ${className ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}
