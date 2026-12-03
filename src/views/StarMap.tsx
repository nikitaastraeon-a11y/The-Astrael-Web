"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "@/lib/router";
import { ChevronDown, Sparkles } from "lucide-react";
import type { DemoProfile } from "@/lib/demoStore";
import Navbar from "@/components/Navbar";
import Grain from "@/components/sky/Grain";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import StarAtlas3D, { type SkyMoment, type ViewMode } from "@/components/starmap/StarAtlas3D";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";
import { formatCoords } from "@/lib/birthsky/astro";

interface Birth { name: string; date: string; time: string; place: LocationData }

const DELHI: LocationData = { city: "Delhi", label: "Delhi, India", lat: 28.6139, lon: 77.209, timezone: "Asia/Kolkata", utcOffset: 5.5 };

/** Current wall-clock date and time in a time zone, as "YYYY-MM-DD" and "HH:MM". */
function nowIn(timeZone: string): { date: string; time: string } {
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(new Date()).map(p => [p.type, p.value]));
    return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
  } catch {
    const d = new Date();
    return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
  }
}

function toInstant(b: Birth): Date {
  const [y, m, d] = b.date.split("-").map(Number);
  const [hh, mm] = b.time.split(":").map(Number);
  let offset = b.place.utcOffset;
  try { offset = resolveUtcOffsetHours(b.date, b.time, b.place.timezone); } catch { /* keep stored offset */ }
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - offset * 3600000);
}

function fromParams(p: URLSearchParams, profile: DemoProfile | null): Birth {
  if (!["d", "t", "lat", "lon", "place", "name", "tz"].some((key) => p.has(key)) && profile?.birth) {
    const { date, time, city, lat, lng, timezone } = profile.birth;
    return { name: profile.full_name, date, time, place: { city, label: city, lat, lon: lng, timezone, utcOffset: 0 } };
  }
  const lat = Number(p.get("lat")), lon = Number(p.get("lon"));
  const hasPlace = p.has("lat") && p.has("lon") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90;
  const place = hasPlace
    ? { city: p.get("place") ?? "", label: p.get("place") ?? formatCoords(lat, lon), lat, lon, timezone: p.get("tz") ?? "UTC", utcOffset: 0 }
    : DELHI;
  const now = nowIn(place.timezone);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.get("d") ?? "") ? p.get("d")! : now.date;
  const time = /^\d{2}:\d{2}$/.test(p.get("t") ?? "") ? p.get("t")! : now.time;
  return { name: (p.get("name") ?? (!p.toString() ? profile?.full_name : "") ?? "").slice(0, 60), date, time, place };
}

const prettyDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export default function StarMap() {
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [birth, setBirth] = useState<Birth>(() => fromParams(params, profile));
  const [draft, setDraft] = useState<Birth>(birth);
  const [mode, setMode] = useState<ViewMode>("earth");
  const [sunAlt, setSunAlt] = useState(-90);
  // Open on the server and on the first render; the saved choice (or the screen size) is applied right after.
  const [panelOpen, setPanelOpenState] = useState(true);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("astrael-starmap-panel");
      if (saved === "open" || saved === "closed") return setPanelOpenState(saved === "open");
    } catch { /* storage unavailable: fall through to the default */ }
    setPanelOpenState(window.innerWidth > 760);
  }, []);
  const setPanelOpen = (open: boolean) => {
    setPanelOpenState(open);
    try { window.localStorage.setItem("astrael-starmap-panel", open ? "open" : "closed"); } catch { /* ignore */ }
  };
  // Keep the folded form out of the tab order and away from screen readers.
  const panelBody = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = panelBody.current;
    if (!el) return;
    if (panelOpen) el.removeAttribute("inert"); else el.setAttribute("inert", "");
  }, [panelOpen]);
  const moment: SkyMoment = useMemo(() => ({ date: toInstant(birth), lat: birth.place.lat, lon: birth.place.lon, timeZone: birth.place.timezone }), [birth]);
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && Number(draft.date.slice(0, 4)) >= 1800 && Number(draft.date.slice(0, 4)) <= 2200;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!dateOk) return;
    setBirth(draft);
    setMode("earth");
    const next = new URLSearchParams({ d: draft.date, t: draft.time || "12:00", place: draft.place.label, lat: String(draft.place.lat), lon: String(draft.place.lon), tz: draft.place.timezone });
    if (draft.name.trim()) next.set("name", draft.name.trim());
    setParams(next, { replace: true });
    if (window.innerWidth <= 760) setPanelOpen(false);
  }
  function now() {
    const n = nowIn(draft.place.timezone);
    const next = { ...draft, ...n };
    setDraft(next); setBirth(next);
    setParams({}, { replace: true });
  }

  const who = birth.name.trim();
  return (
    <>
      <Navbar glass />
      <main className="sm3d-page">
        <StarAtlas3D moment={moment} mode={mode} onModeChange={setMode} onSunAltitude={setSunAlt} />
        <div className="sm3d-vignette" aria-hidden="true" />
        <Grain opacity={0.2} seed={7} />

        <section className={"sm3d-panel sm3d-glass" + (panelOpen ? " is-open" : "")} aria-labelledby="sm3d-title">
          <button type="button" className="sm3d-panel-head" aria-expanded={panelOpen} aria-controls="sm3d-panel-body" onClick={() => setPanelOpen(!panelOpen)}>
            <span className="sm3d-panel-eyebrow"><Sparkles size={14} aria-hidden="true" /> Your birth sky</span>
            <span className="sm3d-panel-summary">{birth.place.city || birth.place.label} · {prettyDate(birth.date)} · {birth.time}</span>
            <ChevronDown className="sm3d-panel-chevron" size={18} aria-hidden="true" />
            <span className="sr-only">{panelOpen ? "Hide birth details" : "Show birth details"}</span>
          </button>
          <div className="sm3d-panel-body" id="sm3d-panel-body" ref={panelBody}>
            <div className="sm3d-panel-inner">
              <h1 id="sm3d-title">The sky you were born under</h1>
              <p>Enter the moment and place of your birth. The whole celestial sphere turns to show it.</p>
              <form onSubmit={submit}>
                <label>Name <input value={draft.name} maxLength={60} placeholder="Optional" onChange={e => setDraft({ ...draft, name: e.target.value })} autoComplete="given-name" /></label>
                <div className="sm3d-row">
                  <label>Date <input type="date" required min="1800-01-01" max="2200-12-31" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} /></label>
                  <label>Time <input type="time" value={draft.time} onChange={e => setDraft({ ...draft, time: e.target.value })} /></label>
                </div>
                <label className="sm3d-place">Place
                  <LocationAutocomplete value={draft.place.label} dateStr={draft.date} timeStr={draft.time || "12:00"}
                    placeholder="Search a city" onChange={place => setDraft({ ...draft, place })} />
                </label>
                <div className="sm3d-actions">
                  <button type="submit" className="sm3d-submit" disabled={!dateOk}>Show this sky</button>
                  <button type="button" className="sm3d-now" onClick={now}>Now</button>
                </div>
              </form>
              <p className="sm3d-hint">Drag to look around. Zoom in on a constellation to reveal its 1824 engraving; zoom out past the horizon to hold the whole sphere. Tap anything to name it.</p>
            </div>
          </div>
        </section>

        <p className="sm3d-caption">
          <strong>{who ? `The sky of ${who}` : "The sky over " + birth.place.city}</strong>
          {birth.place.label} · {prettyDate(birth.date)} at {birth.time} · {formatCoords(birth.place.lat, birth.place.lon)}
          {sunAlt > -6 && <em>{sunAlt > 0 ? "The Sun was up. Daylight hid these stars; turn off the atmosphere to see them clearly." : "Twilight. The brightest stars were just coming out."}</em>}
        </p>
        <p className="sm3d-credit">Figures: Sidney Hall, <i>Urania's Mirror</i> (1824) · Milky Way: <a href="https://www.esa.int/ESA_Multimedia/Images/2018/04/Gaia_s_sky_in_colour2" target="_blank" rel="noreferrer">ESA/Gaia/DPAC</a>, CC BY-SA 3.0 IGO</p>
      </main>
    </>
  );
}
