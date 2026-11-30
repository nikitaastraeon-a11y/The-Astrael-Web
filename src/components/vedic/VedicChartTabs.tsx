import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NorthIndianChart from "./NorthIndianChart";
import { ChartLayoutPicker, RashiDiagram, type ChartLayout } from "./ChartLayout";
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
  <div className="flex justify-between items-baseline gap-4 py-2.5 border-b border-border last:border-0 text-[.92rem]">
    <span className="text-muted-foreground shrink-0">{label}</span>
    <span className="text-foreground font-semibold text-right">{value ?? "—"}</span>
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="al-label mb-3">{children}</p>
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
      <div className="al-tabs mb-8" role="group" aria-label="Chart views">
        {TABS.map(tab => (
          <button key={tab.id} type="button" onClick={() => setActive(tab.id)}
            aria-pressed={active === tab.id}
            className="al-tab">
            {tab.label}
          </button>
        ))}
      </div>

      <div>
        <AnimatePresence mode="wait">
          <motion.div key={active}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            {active === "charts"  && <><p className="text-sm text-muted-foreground mb-4 max-w-xl">The Navamsa (D9) is a second chart drawn from your first, read for relationships and inner strength.</p><ChartsTab  chart={chart} navamsa={navamsa} /></>}
            {active === "sky"     && <SkyTab     chart={chart} ascSignId={chart.ascendant?.sign_id ?? 1} />}
            {active === "basic"   && <BasicTab   chart={chart} birth={birth} kundliData={kundliData} />}
            {active === "planets" && <PlanetsTab chart={chart} />}
            {active === "dasha"   && <><p className="text-sm text-muted-foreground mb-4 max-w-xl">Your Vimshottari daśā is the timeline of planetary periods that shape each stage of your life.</p><DashaExplorer dasha={dasha} /></>}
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

  const [layout, setLayout] = useState<ChartLayout>("diamond");
  const [spot, setSpot] = useState<string | null>(null);
  const present = PLANET_ORDER.filter((n: string) => planets.some((p: any) => p.name === n));
  const sel = spot ? planets.find((p: any) => p.name === spot) : null;

  return (
    <div className="grid lg:grid-cols-[1fr_330px] gap-6 items-start">

      {/* Charts — main area */}
      <div className="grid sm:grid-cols-2 gap-6 order-2 lg:order-1">
        <div className="sm:col-span-2"><ChartLayoutPicker value={layout} onChange={setLayout} /></div>
        {[
          { title: "Lagna · D1", placements: planets, asc: ascSignId, bhavas: houses },
          { title: "Navamsa · D9", placements: navPlanets, asc: navAscId, bhavas: navHouses },
        ].map(({ title, placements, asc, bhavas }) => (
          <div key={title} className="al-canvas !p-4 flex-col">
            {layout === "diamond" ? (
              <NorthIndianChart planets={placements} houses={bhavas} ascendantSignId={asc}
                title={title} spotlight={spot} />
            ) : (
              <RashiDiagram layout={layout} planets={placements} ascendantSignId={asc}
                title={title} spotlight={spot} />
            )}
          </div>
        ))}
      </div>

      {/* Interactions — right rail */}
      <div className="space-y-4 order-1 lg:order-2 lg:sticky lg:top-24">
        <div className="al-panel">
          <p className="al-label mb-3">
            Select a planet to read its placement
          </p>
          <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
            {present.map((name: string) => {
              const isSel = spot === name;
              return (
                <button key={name}
                  onClick={() => setSpot(isSel ? null : name)}
                  className={`flex flex-col items-center gap-1 py-2.5 border transition-all duration-200 ${
                    isSel ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-foreground hover:border-foreground"
                  }`}>
                  <PlanetGlyph name={name} size={24} strokeWidth={1.6} />
                  <span className="text-[.7rem] font-semibold">{name.slice(0, 3)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {sel
            ? <SpotlightCard key={sel.name} planet={sel} />
            : <div key="hint" className="border border-dashed border-border px-4 py-8 text-center">
                <span className="text-sm text-muted-foreground">
                  Select a planet above to read it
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
  const [layout, setLayout] = useState<ChartLayout>("circular");
  return (
    <div className="space-y-6">

      {/* Your rising sign — locked to the real ascendant */}
      <div className="al-panel !p-5 md:!p-8 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-12 items-center">
        <div className="text-center lg:text-left">
          <p className="al-label mb-3">
            Your rising sign · Lagna
          </p>
          <h3 className="!text-[clamp(2rem,4vw,2.8rem)] !font-extrabold !tracking-[-0.02em] text-foreground !leading-[1.05] !mb-1">
            {SIGN_NAMES[ascIndex + 1]}
          </h3>
          <p className="text-sm text-muted-foreground mb-5">Rising sign, the ascendant</p>
          <p className="text-[1rem] text-muted-foreground leading-[1.6] max-w-sm mx-auto lg:mx-0">
            Standing at your birthplace and looking east, this is the sign that was
            climbing over the horizon the minute you were born. It sets the frame your
            whole chart is built on.
          </p>
        </div>
        <RisingSignScene lockIndex={ascIndex} />
      </div>

      {/* The geocentric sky snapshot */}
      <div className="al-panel !p-5 md:!p-8 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-center">
        <div>
          <ChartLayoutPicker value={layout} onChange={setLayout} />
          {layout === "circular" ? <SkySnapshot planets={planets} ascendant={chart.ascendant ?? { sign_id: ascSignId }} /> :
            <RashiDiagram layout={layout} planets={planets} ascendantSignId={ascSignId} title="Birth sky" />}
        </div>
        <div className="text-center lg:text-left">
          <p className="al-label mb-3">
            The sky above your birthplace
          </p>
          <h3 className="!text-[clamp(2rem,4vw,2.8rem)] !font-extrabold !tracking-[-0.02em] text-foreground !leading-[1.05] !mb-5">
            How the sky actually looked
          </h3>
          <p className="text-[1rem] text-muted-foreground leading-[1.6] max-w-sm mx-auto lg:mx-0 mb-4">
            {layout === "circular" ? "Earth sits at the centre, with the zodiac belt around it. Select a planet or sign to explore its placement." :
              "Each compartment holds one sign. Asc marks the sign rising at birth, and the letters show the grahas in each sign."}
          </p>
          <p className="text-sm text-muted-foreground">
            Flattened into the 12 houses you see in <span className="font-semibold text-foreground">Charts</span>.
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
      className="al-panel">

      <div className="flex items-center gap-3.5 mb-4">
        <div className="shrink-0 w-14 h-14 border border-border flex items-center justify-center">
          <PlanetGlyph name={planet.name} size={30} strokeWidth={1.4} />
        </div>
        <div className="min-w-0">
          <h3 className="text-foreground !leading-none !mb-1.5">{planet.name}</h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            {planet.is_retrograde && (
              <span className="al-badge" title="Retrograde">℞ Retrograde</span>
            )}
            {dig.type !== "neutral" && (
              <span className={`al-badge ${DIGNITY_TONE[dig.type]}`}>
                {dig.mark} {dig.label}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="text-[.92rem] text-muted-foreground leading-[1.6] mb-4">{MEANING[planet.name]}</p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
        <Stat label="Sign" value={`${planet.sign} (${planet.sign_id})`} />
        <Stat label="House" value={String(planet.house)} />
        <Stat label="Degree" value={planet.degree_in_sign != null ? `${planet.degree_in_sign.toFixed(2)}°` : "—"} />
        <Stat label="Nakshatra" value={planet.nakshatra ?? "—"} />
      </div>

      <div className="mt-4 pt-3.5 border-t border-border">
        <span className="al-label">Aspects houses</span>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {asp.map((h: number) => (
            <span key={h} className="al-num text-[.8rem] text-foreground border border-border min-w-[28px] h-7 px-1.5 flex items-center justify-center">{h}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="al-label mb-1">{label}</p>
    <p className="text-[.95rem] text-foreground font-semibold leading-tight">{value}</p>
  </div>
);

// ── Basic Details Tab ───────────────────────────────────────────────────────

const BasicTab = ({ chart, birth, kundliData }: { chart: any; birth: BirthData; kundliData: any }) => {
  const asc = chart.ascendant ?? {};
  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
      <div className="al-panel !mt-0">
        <SectionTitle>Birth details</SectionTitle>
        {kundliData?.name && <Row label="Name" value={kundliData.name} />}
        <Row label="Date" value={`${pad2(birth.day)}/${pad2(birth.month)}/${birth.year}`} />
        <Row label="Time" value={`${pad2(birth.hour12)}:${pad2(birth.minute)} ${birth.isPM ? "PM" : "AM"}`} />
        <Row label="Place"     value={birth.city} />
        <Row label="Timezone"  value={birth.tz_str} />
        <Row label="Ayanamsha" value={chart.ayanamsha != null ? `${chart.ayanamsha}° (Lahiri)` : undefined} />
      </div>
      <div className="al-panel !mt-0">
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
    <div className="al-table-wrap !mb-0">
      <table className="al-table min-w-[600px]">
        <thead>
          <tr>
            {["Planet", "Sign", "Degree", "House", "Nakshatra", "Pada"].map(h => (
              <th key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {planets.map((p: any, i: number) => (
            <tr key={i}>
              <td>
                <span className="text-foreground font-semibold flex items-center gap-2.5">
                  <PlanetGlyph name={p.name} size={20} strokeWidth={1.7} className="text-foreground shrink-0" />
                  {p.name}
                  {p.is_retrograde && <span className="text-xs text-muted-foreground" title="Retrograde">℞</span>}
                </span>
              </td>
              <td>{p.sign}</td>
              <td className="al-num text-muted-foreground">
                {p.degree_in_sign != null ? toDM(p.degree_in_sign) : "—"}
              </td>
              <td>
                <span className="al-num text-foreground font-semibold inline-flex items-center justify-center w-7 h-7 border border-border">
                  {p.house ?? "—"}
                </span>
              </td>
              <td>{p.nakshatra ?? "—"}</td>
              <td className="al-num">{p.pada ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VedicChartTabs;
