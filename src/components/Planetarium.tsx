import { BUILD_TIME } from "@/hooks/useNow";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Clock3, LocateFixed, MapPin, Minus, Plus, Search, SlidersHorizontal } from "lucide-react";
import stars from "@/data/birthsky/stars.6.json";
import constellationLines from "@/data/birthsky/constellations.lines.json";
import constellations from "@/data/birthsky/constellations.json";
import { CITIES } from "@/lib/birthsky/cities";
import { lstDeg, raDecToAltAz, solarSystemBodies, type AltAz } from "@/lib/birthsky/astro";
import "./Planetarium.css";

type ObjectKind = "Star" | "Constellation" | "Solar system";
interface SkyObject extends AltAz { id: string; name: string; kind: ObjectKind }
interface VisibleStar extends AltAz { magnitude: number; color: string }
interface ObserverSky {
  stars: VisibleStar[];
  lines: AltAz[][];
  objects: SkyObject[];
}
interface Camera { heading: number; elevation: number; field: number }
const initialCamera: Camera = { heading: 165, elevation: 23, field: 150 };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const normalize = (angle: number) => (angle % 360 + 360) % 360;
const cardinal = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const hipNames: Record<number, string> = {
  32349: "Sirius", 30438: "Canopus", 69673: "Arcturus", 71683: "Alpha Centauri",
  91262: "Vega", 24608: "Capella", 24436: "Rigel", 37279: "Procyon", 7588: "Achernar",
  27989: "Betelgeuse", 68702: "Hadar", 97649: "Altair", 60718: "Acrux", 21421: "Aldebaran",
  65474: "Spica", 80763: "Antares", 37826: "Pollux", 113368: "Fomalhaut", 11767: "Polaris",
  102098: "Deneb", 49669: "Regulus", 33579: "Adhara", 36850: "Castor",
};

function skyAt(instant: Date, lat: number, lon: number): ObserverSky {
  const sidereal = lstDeg(instant, lon);
  const project = ([ra, dec]: number[]) => raDecToAltAz(ra, dec, lat, sidereal);
  const objects: SkyObject[] = [];
  const visibleStars: VisibleStar[] = [];
  for (const star of stars.features) {
    const position = project(star.geometry.coordinates);
    if (hipNames[star.id]) objects.push({ ...position, name: hipNames[star.id], id: String(star.id), kind: "Star" });
    if (position.alt < 0) continue;
    const bv = Number(star.properties.bv);
    const color = bv > 1.1 ? "#ffcd9f" : bv < 0.12 ? "#bed8ff" : "#f1f2ef";
    visibleStars.push({ ...position, magnitude: star.properties.mag, color });
  }
  for (const [index, entry] of constellations.features.entries()) {
    objects.push({ ...project(entry.geometry.coordinates), id: "con-" + index, name: entry.properties.name, kind: "Constellation" });
  }
  for (const body of solarSystemBodies(instant)) {
    objects.push({ ...project([body.ra, body.dec]), id: body.name, name: body.name, kind: "Solar system" });
  }
  const lines = constellationLines.features.flatMap(entry => entry.geometry.coordinates.map(line => line.map(project)));
  return { stars: visibleStars, lines, objects };
}

function skyScale(width: number, height: number, camera: Camera) {
  // On a portrait screen, preserve the vertical field and crop the panorama horizontally.
  return Math.max(width / camera.field, height / (camera.field * 0.54));
}

function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number, sky: ObserverSky, camera: Camera,
  showLines: boolean, showNames: boolean, selectedId: string | null) {
  const scale = skyScale(w, h, camera);
  const horizon = h / 2 + camera.elevation * scale;
  const xFor = (az: number) => w / 2 + (normalize(az - camera.heading + 180) - 180) * scale;
  const yFor = (alt: number) => horizon - alt * scale;
  const gradient = ctx.createLinearGradient(0, Math.min(-1, horizon - h * 1.25), 0, Math.max(1, horizon));
  gradient.addColorStop(0, "#040a19");
  gradient.addColorStop(0.48, "#101c33");
  gradient.addColorStop(0.82, "#263851");
  gradient.addColorStop(1, "#706366");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  // Thin haze gathers at the mathematical horizon.
  const haze = ctx.createRadialGradient(w * 0.6, horizon, 0, w * 0.6, horizon, Math.max(w, h) * 0.68);
  haze.addColorStop(0, "rgba(204,148,124,.17)");
  haze.addColorStop(1, "rgba(77,91,121,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, Math.max(0, horizon));
  ctx.clip();
  if (showLines) {
    ctx.strokeStyle = "rgba(162,193,217,.42)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const line of sky.lines) {
      let previousX = Infinity;
      for (const vertex of line) {
        const x = xFor(vertex.az);
        const y = yFor(vertex.alt);
        if (Math.abs(x - previousX) > 175 * scale) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        previousX = x;
      }
    }
    ctx.stroke();
  }
  for (const star of sky.stars) {
    const x = xFor(star.az);
    const y = yFor(star.alt);
    if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
    const radius = clamp((7.6 - star.magnitude) * 0.27, 0.45, 2.65);
    ctx.globalAlpha = clamp((8.8 - star.magnitude) / 7.5, 0.34, 1);
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if (star.magnitude < 1.4) {
      ctx.globalAlpha = 0.15;
      ctx.beginPath(); ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const occupied: { x: number; y: number; width: number }[] = [];
  for (const object of sky.objects) {
    if (object.alt < 0) continue;
    const x = xFor(object.az), y = yFor(object.alt);
    if (x < 4 || x > w - 4 || y < 8 || y > h - 6) continue;
    const selected = object.id === selectedId;
    if (object.kind === "Solar system") {
      ctx.fillStyle = object.name === "Moon" ? "#ffefd4" : "#ebbd8b";
      ctx.beginPath(); ctx.arc(x, y, object.name === "Moon" || object.name === "Sun" ? 4 : 2.8, 0, Math.PI * 2); ctx.fill();
    }
    if (selected) {
      ctx.strokeStyle = "#ffe2a8"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
    }
    if (!selected && (!showNames || (object.kind === "Constellation" && !showLines))) continue;
    const isConstellation = object.kind === "Constellation";
    ctx.font = isConstellation ? "italic 15px Georgia, serif" : "12px system-ui, sans-serif";
    const width = ctx.measureText(object.name).width;
    const labelX = clamp(x + 8, 2, w - width - 3);
    const labelY = y - 6;
    if (!selected && occupied.some(label =>
      labelX < label.x + label.width + 6 && labelX + width + 6 > label.x && Math.abs(labelY - label.y) < 15)) continue;
    ctx.fillStyle = selected ? "#ffe2a8" : isConstellation ? "#b5c4d8" : "#eeeae0";
    ctx.fillText(object.name, labelX, labelY);
    occupied.push({ x: labelX, y: labelY, width });
  }
  ctx.restore();
  // A stylised distant ridge anchors the view; object visibility uses the zero-degree horizon.
  ctx.beginPath();
  for (let x = 0; x <= w + 3; x += 3) {
    const angle = (camera.heading + (x - w / 2) / scale) * Math.PI / 180;
    const relief = 1.4 + Math.sin(angle * 8) * 0.7 + Math.sin(angle * 19) * 0.33 + Math.cos(angle * 45) * 0.16;
    const y = horizon + (3 - relief) * scale;
    if (x === 0) ctx.moveTo(0, y); else ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fillStyle = "#111c27"; ctx.fill();
  ctx.fillStyle = "rgba(202,211,213,.36)"; ctx.fillRect(0, horizon, w, 0.7);
  ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center";
  for (let az = 0; az < 360; az += 15) {
    const x = xFor(az);
    if (x < 10 || x > w - 10) continue;
    ctx.fillStyle = az % 45 === 0 ? "#e1c99f" : "#7e8b93";
    ctx.fillRect(x, horizon + 2, 1, az % 45 === 0 ? 7 : 4);
    if (az % 45 === 0) ctx.fillText(cardinal[az / 45], x, horizon + 25);
  }
  ctx.textAlign = "start";
}

export interface PlanetariumProps { compact?: boolean }
export default function Planetarium({ compact = false }: PlanetariumProps) {
  // Build time on the server and on the first browser render (they must match); the effect below moves it to now.
  const [instant, setInstant] = useState(BUILD_TIME);
  const [live, setLive] = useState(true);
  const [cityIndex, setCityIndex] = useState(0);
  const [camera, setCamera] = useState(initialCamera);
  const [lines, setLines] = useState(true);
  const [names, setNames] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(!compact);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; camera: Camera } | null>(null);
  const instructions = useId(), settings = useId();
  const city = CITIES[cityIndex];
  const sky = useMemo(() => skyAt(instant, city.lat, city.lon), [instant, city]);
  const selected = sky.objects.find(obj => obj.id === selectedId);
  const search = query.trim().toLowerCase();
  const matches = search ? sky.objects.filter(obj => obj.name.toLowerCase().includes(search)).slice(0, 7) : [];
  const zoom = (amount: number) => setCamera(previous => ({ ...previous, field: clamp(previous.field * amount, 32, 230) }));

  useEffect(() => {
    if (!live) return;
    setInstant(new Date());
    const timer = window.setInterval(() => setInstant(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, [live]);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    const wheel = (event: WheelEvent) => { event.preventDefault(); zoom(event.deltaY > 0 ? 1.12 : 1 / 1.12); };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => { observer.disconnect(); element.removeEventListener("wheel", wheel); };
  }, []);
  useEffect(() => {
    const element = canvas.current;
    if (!element || !size.width || !size.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelW = Math.round(size.width * ratio), pixelH = Math.round(size.height * ratio);
    if (element.width !== pixelW || element.height !== pixelH) { element.width = pixelW; element.height = pixelH; }
    const ctx = element.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawSky(ctx, size.width, size.height, sky, camera, lines, names, selectedId);
  }, [size, sky, camera, lines, names, selectedId]);
  function selectObject(object: SkyObject) {
    setSelectedId(object.id); setQuery("");
    setCamera(view => ({ ...view, heading: object.az, elevation: clamp(object.alt, 8, 84) }));
    canvas.current?.focus({ preventScroll: true });
  }
  const direction = cardinal[Math.round(camera.heading / 45) % 8];
  return <section aria-label="Interactive sky map" className={compact ? "planetarium planetarium-compact" : "planetarium"}>
    <div className="planetarium-stage">
      <canvas ref={canvas} tabIndex={0} aria-label="Sky panorama. Pan or zoom using the keyboard." aria-describedby={instructions}
        onPointerDown={event => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, camera };
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          const start = drag.current, scale = skyScale(size.width, size.height, start.camera);
          setCamera({ ...start.camera, heading: normalize(start.camera.heading - (event.clientX - start.x) / scale),
            elevation: clamp(start.camera.elevation + (event.clientY - start.y) / scale, 0, 84) });
        }} onLostPointerCapture={() => { drag.current = null; }}
        onKeyDown={event => {
          const steps: Record<string, [number, number]> = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] };
          if (steps[event.key]) {
            event.preventDefault(); const [h, e] = steps[event.key];
            setCamera(view => ({ ...view, heading: normalize(view.heading + h), elevation: clamp(view.elevation + e, 0, 84) }));
          } else if (["+", "=", "-"].includes(event.key)) { event.preventDefault(); zoom(event.key === "-" ? 1.2 : 1 / 1.2); }
          else if (event.key === "Home") { event.preventDefault(); setCamera(initialCamera); setSelectedId(null); }
        }}>Star positions for {city.label} on {instant.toUTCString()}.</canvas>
      <div className="planetarium-search">
        <label><Search size={16} aria-hidden="true" /><input aria-label="Find a star, constellation or planet" value={query}
          onChange={e => setQuery(e.target.value)} onKeyDown={e => {
            if (e.key === "Escape") setQuery("");
            if (e.key === "Enter" && matches.length) selectObject(matches[0]);
          }} placeholder="Find a star or constellation" /></label>
        {search && <div className="planetarium-matches">
          {matches.length ? matches.map(obj => <button key={obj.id} onClick={() => selectObject(obj)}>
            <span>{obj.name}</span><small>{obj.kind}</small></button>) : <p>No matching objects</p>}
        </div>}
      </div>
      <div className="planetarium-zooms">
        <button aria-label="Zoom in" disabled={camera.field <= 32} onClick={() => zoom(1 / 1.25)}><Plus size={18} /></button>
        <button aria-label="Zoom out" disabled={camera.field >= 230} onClick={() => zoom(1.25)}><Minus size={18} /></button>
        <button aria-label="Reset viewing direction and zoom" onClick={() => { setCamera(initialCamera); setSelectedId(null); }}><LocateFixed size={17} /></button>
      </div>
      <div className="planetarium-readout" aria-live="polite">
        {selected ? <><strong>{selected.name}</strong><span>{selected.kind} · {Math.abs(selected.alt).toFixed(1)}° {selected.alt < 0 ? "below" : "above"} horizon · {selected.az.toFixed(0)}° azimuth</span></> :
          <><strong>{city.label}</strong><span>{instant.toISOString().slice(0, 10)} · {instant.toISOString().slice(11, 16)} UTC</span></>}
      </div>
      <span className="planetarium-heading">{direction} · {Math.round(camera.heading) % 360}°</span>
    </div>
    <div className="planetarium-toolbar">
      <button aria-controls={settings} aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}><SlidersHorizontal size={15}/> Sky controls</button>
      <button aria-pressed={lines} onClick={() => setLines(!lines)}>Constellations</button>
      <button aria-pressed={names} onClick={() => setNames(!names)}>Labels</button>
    </div>
    {settingsOpen && <div className="planetarium-settings" id={settings}>
      <label><span><MapPin size={14}/> Observer</span>
        <select value={cityIndex} onChange={e => setCityIndex(Number(e.target.value))}>{CITIES.map((entry, i) => <option key={entry.label} value={i}>{entry.label}</option>)}</select></label>
      <label><span><Clock3 size={14}/> Date and time (UTC)</span>
        <input type="datetime-local" value={instant.toISOString().slice(0, 16)} min="1900-01-01T00:00" max="2100-12-31T23:59"
          onChange={e => { if (!e.target.value || !e.target.validity.valid) return;
            const parsed = new Date(e.target.value + "Z"); if (Number.isFinite(parsed.getTime())) { setLive(false); setInstant(parsed); }
          }} /></label>
      <button aria-pressed={live} onClick={() => { setInstant(new Date()); setLive(true); }}>Now</button>
    </div>}
    <p id={instructions} className="planetarium-help">Drag or use arrow keys to look around. Scroll or use + and − to zoom.</p>
  </section>;
}
