"use client";
import { useMemo, useRef, useState } from "react";
import { Link } from "@/lib/router";
import LocationAutocomplete from "@/components/birthsky/LocationAutocomplete";
import ProtectedArt from "@/components/ProtectedArt";
import { ChartLayoutPicker, RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import { useAuth } from "@/contexts/AuthContext";
import { downloadPng } from "@/lib/birthsky/export";
import { unlockArtwork } from "@/lib/commerce";
import { demoChart } from "@/lib/mockAstrology";
import { aspectedHouses, SIGN_NAMES } from "@/lib/vedic";

const example = {
  date: "2025-04-14", time: "10:53", city: "Sydney, Australia",
  lat: -33.87, lng: 151.21, timezone: "Australia/Sydney",
};

const inks = {
  Midnight: { paper: "#18263d", ink: "#f4ead7" },
  Parchment: { paper: "#f5ecdc", ink: "#392e26" },
  Monochrome: { paper: "#fff", ink: "#171717" },
  Forest: { paper: "#263e37", ink: "#e8edd4" },
};

export default function ChartStudio() {
  const { profile } = useAuth();
  const [layout, setLayout] = useState<ChartLayout>("circular");
  const [palette, setPalette] = useState<keyof typeof inks>("Midnight");
  const [division, setDivision] = useState(1);
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const preview = useRef<HTMLDivElement>(null);
  const [editedBirth, setEditedBirth] = useState<typeof example | null>(null);
  const birth = editedBirth ?? profile?.birth ?? example;
  const chart = useMemo(() => {
    const [year, month, day] = birth.date.split("-").map(Number);
    const [hour, minute] = birth.time.split(":").map(Number);
    return demoChart({ year, month, day, hour, minute, lat: birth.lat, lng: birth.lng, tz_str: birth.timezone }, division);
  }, [birth, division]);

  const save = async (format: "svg" | "png") => {
    const svg = preview.current?.querySelector("svg");
    if (!svg || exporting) return;
    setError("");
    setExporting(true);
    try {
      const filename = `the-astrael-d${division}-${layout}.${format}`;
      if (format === "png") {
        await downloadPng(svg, filename, 4096);
      } else {
        const source = new XMLSerializer().serializeToString(svg);
        if (!(await unlockArtwork(source))) return;
        const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      setError("Your file could not be prepared. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const selectedSign = chart.houses.find(h => h.house === selectedHouse)?.sign;
  const planets = chart.planets.filter(p => selectedHouse === null || p.house === selectedHouse);
  return (
    <main className="al-studio">
      <header className="al-studio-head">
        <p className="al-eyebrow">The Astrael Museum</p>
        <h1>Vedic chart studio</h1>
        <p>Arrange the nine grahas in a chart print. Choose a layout and ink, then select a house to explore its placements.</p>
      </header>
      <div className="al-studio-grid">
        <aside className="space-y-5 al-panel">
          <h2>{editedBirth ? "Your chart details" : profile?.birth ? "Your saved birth chart" : "Example birth chart"}</h2>
          <p>{birth.city}<br />{birth.date} · {birth.time} local time</p>
          <details>
            <summary className="al-link cursor-pointer">Change date, time or place</summary>
            <div className="space-y-3 mt-3">
              <label className="block">Date of birth
                <input className="al-input" type="date" value={birth.date} onChange={e => { if (e.target.value) setEditedBirth({ ...birth, date: e.target.value }); }} />
              </label>
              <label className="block">Time of birth
                <input className="al-input" type="time" value={birth.time} onChange={e => { if (e.target.value) setEditedBirth({ ...birth, time: e.target.value }); }} />
              </label>
              <p>Birthplace</p>
              <LocationAutocomplete value={birth.city} dateStr={birth.date} timeStr={birth.time} onChange={place =>
                setEditedBirth({ ...birth, city: place.label, lat: place.lat, lng: place.lon, timezone: place.timezone })} />
            </div>
          </details>
          <label className="block">Chart
            <select className="al-input" value={division} onChange={e => { setDivision(Number(e.target.value)); setSelectedHouse(null); }}>
              <option value="1">Rashi · D1</option><option value="9">Navamsa · D9</option>
            </select>
          </label>
          <ChartLayoutPicker value={layout} onChange={setLayout} />
          <label className="block">Paper and ink
            <select className="al-input" value={palette} onChange={e => setPalette(e.target.value as keyof typeof inks)}>
              {Object.keys(inks).map(key => <option key={key}>{key}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="al-btn" disabled={exporting} onClick={() => save("png")}>Download PNG</button>
            <button className="al-btn al-ghost" disabled={exporting} onClick={() => save("svg")}>Download SVG</button>
          </div>
          {error && <p role="alert">{error}</p>}
          <Link className="al-link" to="/vedic-chart">Explore your birth chart</Link>
        </aside>
        <section>
          <ProtectedArt><div ref={preview} className="max-w-xl mx-auto">
            <RashiDiagram layout={layout} planets={chart.planets} ascendantSignId={chart.ascendant.sign_id}
              title={division === 1 ? "Rashi · D1" : "Navamsa · D9"} {...inks[palette]} size={720}
              onSelectHouse={house => setSelectedHouse(previous => previous === house ? null : house)} />
          </div></ProtectedArt>
          <div className="al-panel mt-4" aria-live="polite">
            <h2>{selectedHouse ? `House ${selectedHouse} · ${selectedSign}` : "Grahas by house"}</h2>
            {selectedHouse && <button className="al-link mb-3" onClick={() => setSelectedHouse(null)}>Show all houses</button>}
            {planets.length ? <dl className="al-kv">{planets.map(p => <div key={p.name}>
              <dt>{p.name}{p.is_retrograde && " ℞"}</dt>
              <dd>{SIGN_NAMES[p.sign_id]} {p.degree_in_sign.toFixed(1)}° · House {p.house}
                {selectedHouse && <small className="block">Drishti to houses {aspectedHouses(p.name, p.house).join(", ")}</small>}</dd>
            </div>)}</dl> : <p>No grahas occupy this house.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
