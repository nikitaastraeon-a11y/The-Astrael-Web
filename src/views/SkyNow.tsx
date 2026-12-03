"use client";
import { useEffect, useMemo, useState } from "react";
import { useNow, useHydrated } from "@/hooks/useNow";
import { Link } from "@/lib/router";
import Planetarium from "@/components/Planetarium";
import { PaperPage } from "@/components/PaperPage";
import { eclipticLongitudes, julianDate, lahiriAyanamsa, moonPhase } from "@/lib/birthsky/astro";
import { rashiNames } from "./Horoscope";

// Sky Now: the nine Vedic grahas in the sidereal (Lahiri) zodiac, computed
// locally in the browser so it works without the astrology API.

const GRAHAS: [string, string][] = [
  ["Sun", "Surya"], ["Moon", "Chandra"], ["Mars", "Mangal"], ["Mercury", "Budh"], ["Jupiter", "Guru"],
  ["Venus", "Shukra"], ["Saturn", "Shani"], ["Rahu", "Rahu"], ["Ketu", "Ketu"],
];
const NAKSHATRAS = "Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati".split("|");
const TITHIS = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"];

const rev = (x: number) => ((x % 360) + 360) % 360;
/** Mean lunar node (Rahu), tropical longitude. */
const meanNode = (date: Date) => rev(125.04452 - 1934.136261 * ((julianDate(date) - 2451545) / 36525));

function tropical(date: Date): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of eclipticLongitudes(date)) out[b.name] = b.lon;
  out.Rahu = meanNode(date);
  out.Ketu = rev(out.Rahu + 180);
  return out;
}

export interface GrahaNow { name: string; sanskrit: string; lon: number; rashi: string; degree: number; nakshatra: string; pada: number; retrograde: boolean }

export function grahasAt(date: Date): GrahaNow[] {
  const ayan = lahiriAyanamsa(date);
  const now = tropical(date);
  const before = tropical(new Date(date.getTime() - 86_400_000));
  return GRAHAS.map(([name, sanskrit]) => {
    const lon = rev(now[name] - ayan);
    const motion = rev(now[name] - before[name] + 180) - 180;
    return {
      name, sanskrit, lon,
      rashi: rashiNames[Math.floor(lon / 30)],
      degree: lon % 30,
      nakshatra: NAKSHATRAS[Math.floor(lon / (360 / 27))],
      pada: (Math.floor(lon / (360 / 108)) % 4) + 1,
      // Sun and Moon never retrograde; the nodes always are.
      retrograde: name === "Rahu" || name === "Ketu" ? true : name !== "Sun" && name !== "Moon" && motion < 0,
    };
  });
}

export function tithiAt(date: Date) {
  const { elongation, fraction } = moonPhase(date);
  const n = Math.floor(elongation / 12); // 0..29
  const shukla = n < 15;
  const i = n % 15;
  const name = i === 14 ? (shukla ? "Purnima" : "Amavasya") : TITHIS[i];
  return { name, paksha: shukla ? "Shukla paksha (waxing)" : "Krishna paksha (waning)", illumination: Math.round(fraction * 100) };
}

const fmtDeg = (d: number) => `${Math.floor(d)}° ${String(Math.floor((d % 1) * 60)).padStart(2, "0")}′`;

export default function SkyNow() {
  const now = useNow();
  const hydrated = useHydrated();
  const grahas = useMemo(() => grahasAt(now), [now]);
  const tithi = useMemo(() => tithiAt(now), [now]);
  const moon = grahas[1];

  return (
    <PaperPage wide sky="night" title="The sky now" intro="Where the nine grahas stand in the sidereal zodiac at this minute.">
      {/* The positions are computed in the browser: positions frozen at build time would be wrong by the time anyone reads them. */}
      {hydrated ? (
        <>
        <p className="al-eyebrow">
          {now.toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · Lahiri ayanamsa
        </p>

        <div className="al-sky-cards">
          <div><small>Moon</small><strong>{moon.rashi}</strong><span>{moon.nakshatra} · pada {moon.pada}</span></div>
          <div><small>Tithi</small><strong>{tithi.name}</strong><span>{tithi.paksha}</span></div>
          <div><small>Moonlight</small><strong>{tithi.illumination}%</strong><span>of the Moon's face is lit</span></div>
        </div>

        <div className="al-table-wrap">
          <table className="al-table">
            <thead><tr><th>Graha</th><th>Rashi</th><th>Degree</th><th>Nakshatra</th><th><span className="sr-only">Motion</span></th></tr></thead>
            <tbody>
              {grahas.map((g) => (
                <tr key={g.name}>
                  <td><strong>{g.sanskrit}</strong><small>{g.name}</small></td>
                  <td>{g.rashi}</td>
                  <td className="al-num">{fmtDeg(g.degree)}</td>
                  <td>{g.nakshatra}<small>pada {g.pada}</small></td>
                  <td>{g.retrograde && <abbr title="Retrograde (vakri)">℞</abbr>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        </>
      ) : (
        <p className="al-eyebrow" aria-busy="true">Reading the sky…</p>
      )}

      <h2>Above your horizon</h2>
      <p>Drag the sky to look around. Open the full <Link className="al-link" to="/star-map">star map</Link> to change the time and place, or follow the <Link className="al-link" to="/transits">transits</Link>.</p>
      <Planetarium compact />
    </PaperPage>
  );
}
