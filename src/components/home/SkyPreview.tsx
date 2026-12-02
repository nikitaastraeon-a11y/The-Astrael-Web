import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import { PlacementCell } from "@/components/PlacementCell";
import { chartOrNull, type Placement } from "@/lib/account";

// Home page step 3: a first personal result before anyone signs up or pays.
// Lagna, Moon and Sun come from the same in-browser planetary code as the Dashboard
// (sidereal, Lahiri). City search is a local list, so nothing typed here is sent anywhere.
export default function SkyPreview() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [unknown, setUnknown] = useState(false);
  const [place, setPlace] = useState<LocationData | null>(null);
  const [cells, setCells] = useState<Placement[] | null>(null);
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!place) { setError("Choose your birth city from the list."); return; }
    const result = chartOrNull({ date, time: unknown ? "12:00" : time, city: place.label, lat: place.lat, lng: place.lon, timezone: place.timezone }, unknown);
    if (!result) { setError("That date or place couldn’t be read. Check them and try again."); return; }
    setError("");
    setCells(result);
  }

  const moon = cells?.find((c) => c.label === "Moon");

  return (
    <section className="al-section" aria-labelledby="preview-title">
      <header className="al-section-head">
        <p className="al-eyebrow">Try it now</p>
        <h2 id="preview-title">Discover your personal sky</h2>
        <p className="al-section-lede">Three details give you the three placements Vedic astrology starts with: your rising sign, your Moon and your Sun.</p>
      </header>
      <div className="al-preview">
        <form className="al-form al-panel" onSubmit={submit}>
          <label>Date of birth<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Time of birth<input type="time" required={!unknown} disabled={unknown} value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label className="al-check"><input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} /> I don’t know my birth time</label>
          <label>Place of birth
            <LocationAutocomplete value={place?.label ?? ""} onChange={(p) => { setPlace(p); setError(""); }} dateStr={date || undefined} timeStr={(unknown ? "" : time) || "12:00"} />
          </label>
          <button className="al-btn" type="submit">Show my sky</button>
          {error && <p role="alert" className="al-note">{error}</p>}
          <small>Calculated in your browser. Nothing you type here is sent or saved.</small>
        </form>
        <div className="al-preview-result" aria-live="polite">
          {cells ? (
            <>
              <div className="al-big3">{cells.map((p) => <PlacementCell key={p.label} p={p} />)}</div>
              {unknown && <p className="al-note">Without a birth time there is no rising sign, and the Moon may be read across two signs.</p>}
              <p className="al-fine">Sidereal zodiac (Lahiri), {place?.label}.</p>
              <div className="al-actions">
                <Link className="al-btn al-ghost" to="/vedic-chart">See my full chart</Link>
                {moon && !moon.uncertain && <Link className="al-link" to={"/zodiac/" + moon.sign.toLowerCase()}>Today’s horoscope for {moon.rashi} Moon</Link>}
              </div>
            </>
          ) : (
            <div className="al-preview-empty">
              <p className="al-eyebrow">What you’ll see</p>
              <ul>
                <li><strong>Lagna</strong> Your rising sign: how you meet the world.</li>
                <li><strong>Moon</strong> Your mind and moods, and your nakshatra.</li>
                <li><strong>Sun</strong> Your core self and sense of purpose.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
