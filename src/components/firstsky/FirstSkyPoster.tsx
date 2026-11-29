import { forwardRef, useMemo } from "react";
import {
  lstDeg,
  projectRaDec,
  solarSystemBodies,
  eclipticLongitudes,
  ascendantMc,
  moonPhase,
  formatCoords,
} from "@/lib/birthsky/astro";
import { siderealLongitude, signFromLon, moonPhaseName, glyphText, type Sign } from "@/lib/birthsky/zodiac";
import { THEMES, TITLE_FONTS, type TitleFontId, type PosterTheme } from "@/lib/birthsky/themes";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import { CornerFlourish, Vignette, RuleFlourish, Sparkle } from "@/components/posters/ornaments";

import { formatDatePoster, formatTimePoster, type DateValue, type TimeValue } from "@/lib/birthsky/dateTime";

export interface FirstSkyConfig {
  date: Date;
  lat: number;
  lon: number;
  locationLabel: string;
  title: string;
  babyName: string;
  weight: string;
  length: string;
  blessing: string;
  themeId: string;
  font: TitleFontId;
  showStats: boolean;
  showConstellations: boolean;
  birthDate?: DateValue;
  birthTime?: TimeValue;
  dateDisplay?: string;
  timeDisplay?: string;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

const DISC_CX = 450;
const DISC_CY = 430;
const DISC_R = 232;

function starRadius(mag: number): number {
  return Math.max(0.4, 3.0 * Math.pow(1.42, -mag));
}

function projectPolyline(pts: [number, number][], lat: number, lst: number): string {
  let d = "";
  let pen = false;
  let prev: { x: number; y: number } | null = null;
  for (const [ra, dec] of pts) {
    const p = projectRaDec(ra, dec, lat, lst, DISC_R, 0);
    if (!p) {
      pen = false;
      prev = null;
      continue;
    }
    const x = DISC_CX + p.x;
    const y = DISC_CY + p.y;
    if (pen && prev && Math.hypot(x - prev.x, y - prev.y) > DISC_R) pen = false;
    d += pen ? ` L${x.toFixed(1)},${y.toFixed(1)}` : ` M${x.toFixed(1)},${y.toFixed(1)}`;
    pen = true;
    prev = { x, y };
  }
  return d;
}

function Medallion({
  x,
  y,
  role,
  sign,
  theme,
}: {
  x: number;
  y: number;
  role: string;
  sign: Sign;
  theme: PosterTheme;
}) {
  return (
    <g textAnchor="middle">
      <circle cx={x} cy={y} r={34} fill="none" stroke={theme.ornament} strokeWidth={0.9} opacity={0.7} />
      <circle cx={x} cy={y} r={28} fill="none" stroke={theme.graticule} strokeWidth={0.7} />
      <text x={x} y={y + 10} fill={theme.accent} fontSize={30} textAnchor="middle" fontFamily="serif">
        {glyphText(sign)}
      </text>
      <text
        x={x}
        y={y + 58}
        fill={theme.textMuted}
        fontSize={10}
        fontFamily="'Space Mono', monospace"
        letterSpacing="0.26em"
      >
        {role}
      </text>
      <text
        x={x}
        y={y + 78}
        fill={theme.text}
        fontSize={15}
        fontFamily="'Cormorant Garamond', serif"
        fontStyle="italic"
        letterSpacing="0.02em"
      >
        {sign.name}
      </text>
    </g>
  );
}

function MoonIcon({ x, y, r, fraction, waxing, theme }: {
  x: number; y: number; r: number; fraction: number; waxing: boolean; theme: PosterTheme;
}) {
  const rx = r * Math.abs(2 * fraction - 1);
  const litRight = waxing;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={theme.textMuted} strokeWidth={0.8} />
      <path
        d={`M${x},${y - r} A${r},${r} 0 0 ${litRight ? 1 : 0} ${x},${y + r} A${rx},${r} 0 0 ${
          fraction > 0.5 ? (litRight ? 1 : 0) : litRight ? 0 : 1
        } ${x},${y - r} Z`}
        fill={theme.accent}
        opacity={0.95}
      />
    </g>
  );
}

interface FirstSkyPosterProps {
  config: FirstSkyConfig;
  data: SkyData | null;
  className?: string;
}

const FirstSkyPoster = forwardRef<SVGSVGElement, FirstSkyPosterProps>(function FirstSkyPoster(
  { config, data, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];
  const lst = useMemo(() => lstDeg(config.date, config.lon), [config.date, config.lon]);

  const stars = useMemo(() => {
    if (!data) return [];
    const out: { x: number; y: number; r: number; o: number; mag: number }[] = [];
    for (const f of data.stars) {
      const [ra, dec] = f.geometry.coordinates;
      const p = projectRaDec(ra, dec, config.lat, lst, DISC_R, 0);
      if (!p) continue;
      const mag = f.properties.mag;
      out.push({ x: DISC_CX + p.x, y: DISC_CY + p.y, r: starRadius(mag), o: mag > 5 ? 0.55 : mag > 4 ? 0.78 : 1, mag });
    }
    return out;
  }, [data, config.lat, lst]);

  const constellationPaths = useMemo(() => {
    if (!data || !config.showConstellations) return "";
    let d = "";
    for (const f of data.lines) for (const line of f.geometry.coordinates) d += projectPolyline(line, config.lat, lst);
    return d;
  }, [data, config.showConstellations, config.lat, lst]);

  const bodies = useMemo(() => {
    const out: { x: number; y: number; name: string; r: number }[] = [];
    for (const b of solarSystemBodies(config.date)) {
      const p = projectRaDec(b.ra, b.dec, config.lat, lst, DISC_R, 0);
      if (!p) continue;
      const r = b.name === "Sun" ? 6.5 : b.name === "Moon" ? 5.5 : b.name === "Venus" || b.name === "Jupiter" ? 3.6 : 3;
      out.push({ x: DISC_CX + p.x, y: DISC_CY + p.y, name: b.name, r });
    }
    return out;
  }, [config.date, config.lat, lst]);

  const signs = useMemo(() => {
    const lons = eclipticLongitudes(config.date);
    const sun = lons.find((b) => b.name === "Sun")!;
    const moon = lons.find((b) => b.name === "Moon")!;
    const { asc } = ascendantMc(config.date, config.lat, config.lon);
    return {
      sun: signFromLon(siderealLongitude(sun.lon, config.date)),
      moon: signFromLon(siderealLongitude(moon.lon, config.date)),
      rising: signFromLon(siderealLongitude(asc, config.date)),
    };
  }, [config.date, config.lat, config.lon]);

  const phase = useMemo(() => moonPhase(config.date), [config.date]);

  const dateLine = (
    config.dateDisplay ||
    (config.birthDate
      ? formatDatePoster(config.birthDate, "with-weekday")
      : formatDatePoster(config.date, "with-weekday"))
  ).toUpperCase();

  const timeLine =
    config.timeDisplay ||
    (config.birthTime ? formatTimePoster(config.birthTime) : formatTimePoster(config.date));

  const coordLine = formatCoords(config.lat, config.lon);

  return (
    <svg ref={ref} viewBox={`0 0 ${POSTER_W} ${POSTER_H}`} className={className} xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
      <defs>
        <clipPath id="fs-clip">
          <circle cx={DISC_CX} cy={DISC_CY} r={DISC_R} />
        </clipPath>
        {theme.skyGradient && (
          <radialGradient id="fs-sky" cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor={theme.skyGradient[0]} />
            <stop offset="100%" stopColor={theme.skyGradient[1]} />
          </radialGradient>
        )}
        {theme.bgGradient && (
          <linearGradient id="fs-bg" x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        <filter id="fs-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      {/* page */}
      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? "url(#fs-bg)" : theme.bg} />

      {/* header */}
      <g textAnchor="middle">
        <text x={450} y={92} fill={theme.textMuted} fontSize={12.5} fontFamily="'Space Mono', monospace" letterSpacing="0.42em">
          BORN UNDER THIS SKY
        </text>
        <RuleFlourish cx={450} cy={118} width={140} color={theme.ornament} />
        <text
          x={450}
          y={172}
          fill={theme.text}
          fontSize={font.size + 6}
          fontFamily={font.css}
          fontStyle={font.italic ? "italic" : undefined}
        >
          {config.babyName}
        </text>
        {config.title && (
          <text x={450} y={202} fill={theme.accent} fontSize={13} fontFamily="'Space Mono', monospace" letterSpacing="0.3em">
            {config.title.toUpperCase()}
          </text>
        )}
      </g>

      {/* sky disc */}
      <g clipPath="url(#fs-clip)">
        <rect width={POSTER_W} height={POSTER_H} fill={theme.skyGradient ? "url(#fs-sky)" : theme.sky ?? theme.bg} />
        {constellationPaths && (
          <path d={constellationPaths} fill="none" stroke={theme.constellation} strokeWidth={theme.constellationWidth} strokeLinecap="round" strokeLinejoin="round" />
        )}
        <g fill={theme.star}>
          {stars.filter((s) => s.mag >= 2.2).map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
          ))}
          {stars.filter((s) => s.mag < 2.2).map((s, i) => (
            <Sparkle key={`sp${i}`} cx={s.x} cy={s.y} r={s.r * 2.1} color={theme.star} />
          ))}
        </g>
        {bodies.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r={b.r} fill={theme.accent} />
            <circle cx={b.x} cy={b.y} r={b.r + 3} fill="none" stroke={theme.accent} strokeWidth={0.6} opacity={0.7} />
          </g>
        ))}
      </g>
      <circle cx={DISC_CX} cy={DISC_CY} r={DISC_R} fill="none" stroke={theme.horizonRing} strokeWidth={1.4} />
      <circle cx={DISC_CX} cy={DISC_CY} r={DISC_R + 8} fill="none" stroke={theme.graticule} strokeWidth={0.8} />

      {/* Sun / Moon / Rising medallions */}
      <Medallion x={255} y={745} role="SUN" sign={signs.sun} theme={theme} />
      <Medallion x={450} y={745} role="MOON" sign={signs.moon} theme={theme} />
      <Medallion x={645} y={745} role="RISING" sign={signs.rising} theme={theme} />

      {/* birth details */}
      <g textAnchor="middle">
        <text x={450} y={892} fill={theme.text} fontSize={13} fontFamily="'Space Mono', monospace" letterSpacing="0.22em">
          {dateLine}
        </text>
        <text x={450} y={918} fill={theme.textMuted} fontSize={12.5} fontFamily="'Space Mono', monospace" letterSpacing="0.24em">
          {timeLine} · {config.locationLabel.toUpperCase()}
        </text>
        <text x={450} y={942} fill={theme.textMuted} fontSize={11.5} fontFamily="'Space Mono', monospace" letterSpacing="0.22em">
          {coordLine}
        </text>

        {/* stats */}
        {config.showStats && (config.weight || config.length) && (
          <>
            <line x1={330} y1={972} x2={570} y2={972} stroke={theme.graticule} strokeWidth={0.7} />
            <text x={450} y={1000} fill={theme.text} fontSize={13} fontFamily="'Space Mono', monospace" letterSpacing="0.16em">
              {[config.weight, config.length].filter(Boolean).join("   ·   ").toUpperCase()}
            </text>
          </>
        )}

        {/* moon phase + blessing */}
        {config.blessing && (
          <text x={450} y={1058} fill={theme.text} fontSize={19} fontFamily="'Cormorant Garamond', serif" fontStyle="italic">
            {config.blessing}
          </text>
        )}
        <text x={450} y={1092} fill={theme.textMuted} fontSize={10.5} fontFamily="'Space Mono', monospace" letterSpacing="0.24em">
          {moonPhaseName(phase.fraction, phase.waxing).toUpperCase()}
        </text>
      </g>
      <MoonIcon x={450} y={1130} r={11} fraction={phase.fraction} waxing={phase.waxing} theme={theme} />

      {/* frame + finish */}
      <rect x={18} y={18} width={POSTER_W - 36} height={POSTER_H - 36} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
      {theme.doubleBorder && (
        <rect x={28} y={28} width={POSTER_W - 56} height={POSTER_H - 56} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />
      {theme.grain > 0 && (
        <rect width={POSTER_W} height={POSTER_H} fill="#808080" filter="url(#fs-grain)" opacity={theme.grain} style={{ mixBlendMode: "overlay" }} />
      )}
      <Vignette id="fs-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.38} />
    </svg>
  );
});

export default FirstSkyPoster;
