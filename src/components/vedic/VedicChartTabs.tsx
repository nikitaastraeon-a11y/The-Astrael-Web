import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NorthIndianChart from "./NorthIndianChart";
import NorthIndianChartReadable from "./NorthIndianChartReadable";
import SkySnapshot from "./SkySnapshot";
import RisingSignScene from "../RisingSignScene";
import DashaExplorer from "./DashaExplorer";
import PlanetGlyph from "./PlanetGlyph";
import { dignityOf, MEANING, aspectedHouses, SIGN_NAMES, PLANET_ORDER } from "@/lib/vedic";

type TabId = "charts" | "sky" | "basic" | "planets" | "dasha";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "charts",  label: "Charts",   icon: "◈" },
  { id: "sky",     label: "Sky",      icon: "◯" },
  { id: "basic",   label: "Details",  icon: "✦" },
  { id: "planets", label: "Planets",  icon: "☿" },
  { id: "dasha",   label: "Dasha",    icon: "☽" },
];

interface BirthData {
  name: string; year: number; month: number; day: number;
  hour12: number; minute: number; isPM: boolean; city: string;
  lat: number; lng: number; tz_str: string;
}

interface Props {
  kundliData: any;
  birth: BirthData;
}

const toDMS = (deg: number) => {
  const d = Math.floor(deg);
  const mf = (deg - d) * 60;
  const m = Math.floor(mf);
  const s = Math.round((mf - m) * 60);
  return `${d}° ${m}' ${s}"`;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

const Row = ({ label, value }: { label: string; value?: string | number }) => (
  <div className="flex justify-between items-baseline gap-4 py-3.5 border-b border-border/70 last:border-0">
    <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground shrink-0">{label}</span>
    <span className="font-body text-[15px] text-foreground font-medium text-right">{value ?? "—"}</span>
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-foreground/70 mb-5 pb-2.5 border-b border-border">{children}</p>
);

// ── Main Component ──────────────────────────────────────────────────────────

const VedicChartTabs = ({ kundliData, birth }: Props) => {
  const [active, setActive] = useState<TabId>("charts");

  const chart   = kundliData?.chart   ?? {};
  const navamsa = kundliData?.navamsa ?? {};
  const dasha   = kundliData?.dasha   ?? [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

      {/* Tab bar */}
      <div className="flex border border-border mb-8 max-w-3xl mx-auto">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActive(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-4 font-mono text-[13px] tracking-[0.08em] uppercase transition-colors ${
              active === tab.id
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}>
            <span className="text-base">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div key={active}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {active === "charts"  && <ChartsTab  chart={chart} navamsa={navamsa} />}
            {active === "sky"     && <SkyTab     chart={chart} ascSignId={chart.ascendant?.sign_id ?? 1} />}
            {active === "basic"   && <BasicTab   chart={chart} birth={birth} kundliData={kundliData} />}
            {active === "planets" && <PlanetsTab chart={chart} />}
            {active === "dasha"   && <DashaExplorer dasha={dasha} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ── Charts Tab ──────────────────────────────────────────────────────────────

const ChartsTab = ({ chart, navamsa }: { chart: any; navamsa: any }) => {
  const planets     = chart.planets  ?? [];
  const houses      = chart.houses   ?? [];
  const ascSignId   = chart.ascendant?.sign_id ?? 1;

  const navPlanets  = navamsa.planets ?? [];
  const navHouses   = navamsa.houses  ?? [];
  const navAscId    = navamsa.ascendant?.sign_id ?? 1;

  const [spot, setSpot] = useState<string | null>(null);
  const present = PLANET_ORDER.filter((n: string) => planets.some((p: any) => p.name === n));
  const sel = spot ? planets.find((p: any) => p.name === spot) : null;

  return (
    <div className="grid lg:grid-cols-[1fr_330px] gap-6 items-start">

      {/* Charts — main area */}
      <div className="grid sm:grid-cols-2 gap-6 order-2 lg:order-1">
        <div className="border border-border glass-card p-5 flex flex-col items-center">
          <NorthIndianChart planets={planets} houses={houses} ascendantSignId={ascSignId}
            title="Lagna Chart · D1" spotlight={spot} />
        </div>
        <div className="border border-border glass-card p-5 flex flex-col items-center">
          <NorthIndianChart planets={navPlanets} houses={navHouses} ascendantSignId={navAscId}
            title="Navamsa · D9" showDetail={false} />
        </div>

        {/* Bold, text-labelled variant — abbreviation + degree instead of glyphs */}
        <div className="border border-border glass-card p-5 flex flex-col items-center">
          <NorthIndianChartReadable planets={planets} houses={houses} ascendantSignId={ascSignId}
            title="Lagna Chart · D1 · Readable" />
        </div>
        <div className="border border-border glass-card p-5 flex flex-col items-center">
          <NorthIndianChartReadable planets={navPlanets} houses={navHouses} ascendantSignId={navAscId}
            title="Navamsa · D9 · Readable" />
        </div>
      </div>

      {/* Interactions — right rail */}
      <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-24">
        <div className="border border-border glass-card p-4">
          <p className="font-mono text-[11px] tracking-[0.13em] uppercase text-muted-foreground mb-3 text-center lg:text-left">
            ✦ tap a planet to trace its drishti
          </p>
          <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
            {present.map((name: string) => {
              const isSel = spot === name;
              return (
                <button key={name}
                  onClick={() => setSpot(isSel ? null : name)}
                  className={`flex flex-col items-center gap-1 py-2.5 border transition-all duration-200 ${
                    isSel ? "border-foreground bg-foreground text-background"
                          : "border-border text-foreground hover:border-foreground/50 hover:bg-secondary/40"
                  }`}>
                  <PlanetGlyph name={name} size={24} strokeWidth={1.6} />
                  <span className="font-mono text-[9px] tracking-[0.1em] uppercase">{name.slice(0, 3)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {sel
            ? <SpotlightCard key={sel.name} planet={sel} />
            : <div key="hint" className="border border-dashed border-border/70 px-4 py-8 text-center">
                <span className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground/70">
                  Select a planet above to read it →
                </span>
              </div>}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ── Sky Tab (rising horizon + geocentric snapshot) ───────────────────────────

const SkyTab = ({ chart, ascSignId }: { chart: any; ascSignId: number }) => {
  const planets = chart.planets ?? [];
  const ascIndex = ascSignId - 1;
  return (
    <div className="space-y-6">

      {/* Your rising sign — locked to the real ascendant */}
      <div className="border border-border glass-card p-6 md:p-8 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-12 items-center">
        <div className="text-center lg:text-left">
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground mb-3">
            ✦ your rising sign · lagna
          </p>
          <h3 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight mb-1">
            {SIGN_NAMES[ascIndex + 1]}
          </h3>
          <p className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted-foreground mb-5">rising · ascendant</p>
          <p className="font-body text-[15px] text-foreground/75 leading-[1.8] max-w-sm mx-auto lg:mx-0">
            Standing at your birthplace and looking east, this is the sign that was
            climbing over the horizon the minute you were born. It sets the frame your
            whole chart is built on.
          </p>
        </div>
        <RisingSignScene lockIndex={ascIndex} />
      </div>

      {/* The geocentric sky snapshot */}
      <div className="border border-border glass-card p-6 md:p-8 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-center">
        <SkySnapshot planets={planets} ascendant={chart.ascendant ?? { sign_id: ascSignId }} />
        <div className="text-center lg:text-left">
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground mb-3">
            ✦ the sky above your birthplace
          </p>
          <h3 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight mb-5">
            How the sky <span className="font-semibold text-foreground">actually</span> looked
          </h3>
          <p className="font-body text-[15px] text-foreground/75 leading-[1.8] max-w-sm mx-auto lg:mx-0 mb-4">
            Earth at the centre, the zodiac belt around it, and every planet exactly
            where it stood that moment. Hover anything to read it.
          </p>
          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground/70">
            ↳ flattened into the 12 houses you see in <span className="text-foreground">Charts</span>
          </p>
        </div>
      </div>
    </div>
  );
};

const DIGNITY_TONE: Record<string, string> = {
  exalted: "text-foreground border-foreground",
  debilitated: "text-muted-foreground border-muted-foreground",
  own: "text-foreground border-foreground/60",
  neutral: "text-muted-foreground border-border",
};

const SpotlightCard = ({ planet }: { planet: any }) => {
  const dig = dignityOf(planet.name, planet.sign_id);
  const asp = aspectedHouses(planet.name, planet.house);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="border border-border glass-card p-5">

      <div className="flex items-center gap-3.5 mb-4">
        <div className="shrink-0 w-14 h-14 border border-border flex items-center justify-center">
          <PlanetGlyph name={planet.name} size={30} strokeWidth={1.4} />
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold text-foreground leading-none mb-1.5">{planet.name}</h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            {planet.is_retrograde && (
              <span className="font-mono text-[9px] tracking-[0.1em] uppercase text-muted-foreground border border-border px-1.5 py-0.5">℞</span>
            )}
            {dig.type !== "neutral" && (
              <span className={`font-mono text-[9px] tracking-[0.1em] uppercase border px-1.5 py-0.5 ${DIGNITY_TONE[dig.type]}`}>
                {dig.mark} {dig.label}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="font-body text-[14px] text-foreground/80 leading-[1.6] mb-4">{MEANING[planet.name]}</p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
        <Stat label="Sign" value={`${planet.sign} (${planet.sign_id})`} />
        <Stat label="House" value={String(planet.house)} />
        <Stat label="Degree" value={planet.degree_in_sign != null ? `${planet.degree_in_sign.toFixed(2)}°` : "—"} />
        <Stat label="Nakshatra" value={planet.nakshatra ?? "—"} />
      </div>

      <div className="mt-4 pt-3.5 border-t border-border/60">
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Aspects houses</span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {asp.map((h: number) => (
            <span key={h} className="font-mono text-[12px] text-foreground border border-border min-w-[28px] h-7 px-1.5 flex items-center justify-center">{h}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground mb-1">{label}</p>
    <p className="font-body text-[15px] text-foreground font-medium leading-tight">{value}</p>
  </div>
);

// ── Basic Details Tab ───────────────────────────────────────────────────────

const BasicTab = ({ chart, birth, kundliData }: { chart: any; birth: BirthData; kundliData: any }) => {
  const asc = chart.ascendant ?? {};
  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
      <div className="border border-border p-6">
        <SectionTitle>Birth Info</SectionTitle>
        {kundliData?.name && <Row label="Name" value={kundliData.name} />}
        <Row label="Date" value={`${pad2(birth.day)}/${pad2(birth.month)}/${birth.year}`} />
        <Row label="Time" value={`${pad2(birth.hour12)}:${pad2(birth.minute)} ${birth.isPM ? "PM" : "AM"}`} />
        <Row label="Place"     value={birth.city} />
        <Row label="Timezone"  value={birth.tz_str} />
        <Row label="Ayanamsha" value={chart.ayanamsha != null ? `${chart.ayanamsha}° (Lahiri)` : undefined} />
      </div>
      <div className="border border-border p-6">
        <SectionTitle>Lagna (Ascendant)</SectionTitle>
        <Row label="Sign"        value={asc.sign} />
        <Row label="Degree"      value={asc.degree_in_sign != null ? toDMS(asc.degree_in_sign) : undefined} />
        <Row label="Nakshatra"   value={asc.nakshatra} />
        <Row label="Nak. Lord"   value={asc.nakshatra_lord} />
      </div>
    </div>
  );
};

// ── Planets Tab ─────────────────────────────────────────────────────────────

const toDM = (deg: number) => {
  const d = Math.floor(deg);
  const m = Math.round((deg - d) * 60);
  return `${d}°${pad2(m)}'`;
};

const PlanetsTab = ({ chart }: { chart: any }) => {
  const planets = chart.planets ?? [];
  return (
    <div className="border border-border overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-border bg-secondary/30">
            {["Planet", "Sign", "Degree", "House", "Nakshatra", "Pada"].map(h => (
              <th key={h} className="text-left py-3.5 px-4 font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {planets.map((p: any, i: number) => (
            <tr key={i} className="border-b border-border/70 last:border-0 hover:bg-secondary/20 transition-colors">
              <td className="py-4 px-4">
                <span className="font-body text-[15px] text-foreground font-semibold flex items-center gap-2.5">
                  <PlanetGlyph name={p.name} size={20} strokeWidth={1.7} className="text-foreground shrink-0" />
                  {p.name}
                  {p.is_retrograde && <span className="font-mono text-[11px] text-muted-foreground">℞</span>}
                </span>
              </td>
              <td className="py-4 px-4 font-body text-[15px] text-foreground">{p.sign}</td>
              <td className="py-4 px-4 font-mono text-[13px] text-muted-foreground">
                {p.degree_in_sign != null ? toDM(p.degree_in_sign) : "—"}
              </td>
              <td className="py-4 px-4">
                <span className="font-mono text-[14px] text-foreground font-semibold inline-flex items-center justify-center w-7 h-7 border border-border">
                  {p.house ?? "—"}
                </span>
              </td>
              <td className="py-4 px-4 font-body text-[14px] text-foreground">{p.nakshatra ?? "—"}</td>
              <td className="py-4 px-4 font-mono text-[14px] text-foreground">{p.pada ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VedicChartTabs;
