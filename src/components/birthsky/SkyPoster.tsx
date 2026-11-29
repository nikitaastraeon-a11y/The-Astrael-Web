import { forwardRef, useMemo } from "react";
import {
  lstDeg,
  projectRaDec,
  projectAltAz,
  solarSystemBodies,
  moonPhase,
  formatCoords,
} from "@/lib/birthsky/astro";
import {
  THEMES,
  TITLE_FONTS,
  type FrameId,
  type TitleFontId,
  type PosterTheme,
} from "@/lib/birthsky/themes";
import { Sparkle, CornerFlourish, Vignette, RuleFlourish } from "@/components/posters/ornaments";

// GeoJSON shapes from the d3-celestial data files
interface StarFeature {
  id: number;
  properties: { mag: number; bv?: string };
  geometry: { coordinates: [number, number] };
}
interface LineFeature {
  id: string;
  geometry: { type: string; coordinates: [number, number][][] };
}
interface NameFeature {
  id: string;
  properties: { name: string; en?: string };
  geometry: { type: string; coordinates: [number, number] };
}
export interface SkyData {
  stars: StarFeature[];
  lines: LineFeature[];
  names: NameFeature[];
}

import { formatDatePoster, formatTimePoster, type DateValue, type TimeValue } from "@/lib/birthsky/dateTime";

export interface PosterConfig {
  date: Date;
  lat: number;
  lon: number;
  locationLabel: string;
  title: string;
  subtitle?: string;
  names: string;
  quote?: string;
  themeId: string;
  frame: FrameId;
  font: TitleFontId;
  showConstellations: boolean;
  showConstNames: boolean;
  showGraticule: boolean;
  showPlanets: boolean;
  showPlanetNames?: boolean;
  showMoon: boolean;
  showCardinals: boolean;
  birthDate?: DateValue;
  birthTime?: TimeValue;
  dateDisplay?: string;
  timeDisplay?: string;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

interface FrameGeom {
  cx: number;
  cy: number;
  R: number; // horizon radius in poster units
  minAlt: number; // plot stars down to this altitude
  clip: string; // SVG path for the sky window
  textTop: number; // y where the text block starts
  scrim: boolean;
}

function frameGeom(frame: FrameId): FrameGeom {
  if (frame === "arch") {
    return {
      cx: 450,
      cy: 590,
      R: 460,
      minAlt: 0,
      clip: "M150,900 L150,450 A300,300 0 0 1 750,450 L750,900 Z",
      textTop: 975,
      scrim: false,
    };
  }
  if (frame === "full") {
    return {
      cx: 450,
      cy: 480,
      R: 720,
      minAlt: 0,
      clip: "M18,18 H882 V1182 H18 Z",
      textTop: 870,
      scrim: true,
    };
  }
  return {
    cx: 450,
    cy: 435,
    R: 315,
    minAlt: 0,
    clip: "", // plain circle, built inline
    textTop: 870,
    scrim: false,
  };
}

/** Sample a great-circle-ish RA/Dec polyline into visible poster segments. */
function projectPolyline(
  pts: [number, number][],
  lat: number,
  lst: number,
  geom: FrameGeom
): string {
  let d = "";
  let pen = false;
  let prev: { x: number; y: number } | null = null;
  for (const [ra, dec] of pts) {
    const p = projectRaDec(ra, dec, lat, lst, geom.R, geom.minAlt);
    if (!p) {
      pen = false;
      prev = null;
      continue;
    }
    const x = geom.cx + p.x;
    const y = geom.cy + p.y;
    if (pen && prev) {
      const jump = Math.hypot(x - prev.x, y - prev.y);
      if (jump > geom.R) pen = false; // wrapped around the projection
    }
    d += pen ? ` L${x.toFixed(1)},${y.toFixed(1)}` : ` M${x.toFixed(1)},${y.toFixed(1)}`;
    pen = true;
    prev = { x, y };
  }
  return d;
}

// Galactic equator point cloud representing the Milky Way
const MW_STARS = (() => {
  let s = 0xabcdef01;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pRa = 192.85 * (Math.PI / 180);
  const pDec = 27.13 * (Math.PI / 180);
  const nx = Math.cos(pDec) * Math.cos(pRa);
  const ny = Math.cos(pDec) * Math.sin(pRa);
  const nz = Math.sin(pDec);
  const pts: { ra: number; dec: number; weight: number }[] = [];
  for (let i = 0; i < 2800; i++) {
    const ra = rand() * 360;
    const dec = Math.asin(rand() * 2 - 1) * (180 / Math.PI);
    const rr = ra * (Math.PI / 180), dr = dec * (Math.PI / 180);
    const px = Math.cos(dr) * Math.cos(rr);
    const py = Math.cos(dr) * Math.sin(rr);
    const pz = Math.sin(dr);
    const sinB = px * nx + py * ny + pz * nz;
    const galLat = Math.abs(Math.asin(Math.max(-1, Math.min(1, sinB))) * (180 / Math.PI));
    const w = Math.exp(-(galLat * galLat) / (2 * 11 * 11));
    if (rand() < w) {
      pts.push({ ra: ra / 15, dec, weight: w });
    }
  }
  return pts;
})();

function starRadius(mag: number): number {
  return Math.max(0.45, 3.4 * Math.pow(1.42, -mag));
}

function MoonIcon({
  x,
  y,
  r,
  fraction,
  waxing,
  theme,
}: {
  x: number;
  y: number;
  r: number;
  fraction: number;
  waxing: boolean;
  theme: PosterTheme;
}) {
  // terminator ellipse trick: illuminated fraction f -> rx = r * |2f - 1|
  const rx = r * Math.abs(2 * fraction - 1);
  const bright = theme.accent;
  const litRight = waxing; // northern-hemisphere convention, fine for an icon
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={theme.textMuted} strokeWidth={0.8} />
      <path
        d={`M${x},${y - r} A${r},${r} 0 0 ${litRight ? 1 : 0} ${x},${y + r} A${rx},${r} 0 0 ${
          fraction > 0.5 ? (litRight ? 1 : 0) : litRight ? 0 : 1
        } ${x},${y - r} Z`}
        fill={bright}
        opacity={0.9}
      />
    </g>
  );
}

interface SkyPosterProps {
  config: PosterConfig;
  data: SkyData | null;
  className?: string;
}

const SkyPoster = forwardRef<SVGSVGElement, SkyPosterProps>(function SkyPoster(
  { config, data, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];
  const geom = frameGeom(config.frame);
  const lst = useMemo(() => lstDeg(config.date, config.lon), [config.date, config.lon]);

  const stars = useMemo(() => {
    if (!data) return [];
    const out: { x: number; y: number; r: number; o: number; mag: number }[] = [];
    for (const f of data.stars) {
      const [ra, dec] = f.geometry.coordinates;
      const p = projectRaDec(ra, dec, config.lat, lst, geom.R, geom.minAlt);
      if (!p) continue;
      const mag = f.properties.mag;
      out.push({
        x: geom.cx + p.x,
        y: geom.cy + p.y,
        r: starRadius(mag),
        o: mag > 5 ? 0.55 : mag > 4 ? 0.75 : 1,
        mag,
      });
    }
    return out;
  }, [data, config.lat, lst, geom.cx, geom.cy, geom.R, geom.minAlt]);

  const mwDots = useMemo(() => {
    const out: { x: number; y: number; r: number; o: number }[] = [];
    for (const p of MW_STARS) {
      const pt = projectRaDec(p.ra, p.dec, config.lat, lst, geom.R, geom.minAlt);
      if (!pt) continue;
      out.push({
        x: geom.cx + pt.x,
        y: geom.cy + pt.y,
        r: 0.4 + p.weight * 0.85,
        o: 0.16 + p.weight * 0.44,
      });
    }
    return out;
  }, [config.lat, lst, geom.cx, geom.cy, geom.R, geom.minAlt]);

  const constellationPaths = useMemo(() => {
    if (!data || !config.showConstellations) return "";
    let d = "";
    for (const f of data.lines) {
      for (const line of f.geometry.coordinates) {
        d += projectPolyline(line, config.lat, lst, geom);
      }
    }
    return d;
  }, [data, config.showConstellations, config.lat, lst, geom]);

  const constNames = useMemo(() => {
    if (!data || !config.showConstNames) return [];
    const out: { x: number; y: number; label: string }[] = [];
    for (const f of data.names) {
      if (f.geometry.type !== "Point") continue;
      const [ra, dec] = f.geometry.coordinates;
      const p = projectRaDec(ra, dec, config.lat, lst, geom.R, geom.minAlt);
      if (!p) continue;
      out.push({
        x: geom.cx + p.x,
        y: geom.cy + p.y,
        label: (f.properties.en || f.properties.name || f.id).toUpperCase(),
      });
    }
    return out;
  }, [data, config.showConstNames, config.lat, lst, geom]);

  const graticule = useMemo(() => {
    if (!config.showGraticule) return "";
    let d = "";
    // Dec circles every 20°
    for (let dec = -60; dec <= 80; dec += 20) {
      const pts: [number, number][] = [];
      for (let ra = 0; ra <= 360; ra += 3) pts.push([ra, dec]);
      d += projectPolyline(pts, config.lat, lst, geom);
    }
    // RA lines every 30°
    for (let ra = 0; ra < 360; ra += 30) {
      const pts: [number, number][] = [];
      for (let dec = -80; dec <= 88; dec += 2) pts.push([ra, dec]);
      d += projectPolyline(pts, config.lat, lst, geom);
    }
    return d;
  }, [config.showGraticule, config.lat, lst, geom]);

  const bodies = useMemo(() => {
    if (!config.showPlanets) return [];
    const out: { x: number; y: number; name: string; r: number }[] = [];
    for (const b of solarSystemBodies(config.date)) {
      const p = projectRaDec(b.ra, b.dec, config.lat, lst, geom.R, geom.minAlt);
      if (!p) continue;
      const r = b.name === "Sun" ? 7 : b.name === "Moon" ? 6 : b.name === "Venus" || b.name === "Jupiter" ? 4 : 3.2;
      out.push({ x: geom.cx + p.x, y: geom.cy + p.y, name: b.name.toUpperCase(), r });
    }
    return out;
  }, [config.showPlanets, config.date, config.lat, lst, geom]);

  const phase = useMemo(() => moonPhase(config.date), [config.date]);

  const dateLine = (
    config.dateDisplay ||
    (config.birthDate ? formatDatePoster(config.birthDate) : formatDatePoster(config.date))
  ).toUpperCase();

  const timeLine =
    config.timeDisplay ||
    (config.birthTime ? formatTimePoster(config.birthTime) : formatTimePoster(config.date));

  const coordLine = formatCoords(config.lat, config.lon);

  const clipId = "sky-clip";
  const isCircle = config.frame === "circle";
  const skyFillId = "sky-fill";
  const bgFillId = "bg-fill";
  const cardinalPts: { label: string; az: number }[] = [
    { label: "N", az: 0 },
    { label: "E", az: 90 },
    { label: "S", az: 180 },
    { label: "W", az: 270 },
  ];

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <defs>
        <clipPath id={clipId}>
          {isCircle ? (
            <circle cx={geom.cx} cy={geom.cy} r={geom.R} />
          ) : (
            <path d={geom.clip} />
          )}
        </clipPath>
        {theme.skyGradient && (
          <radialGradient id={skyFillId} cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor={theme.skyGradient[0]} />
            <stop offset="100%" stopColor={theme.skyGradient[1]} />
          </radialGradient>
        )}
        {theme.bgGradient && (
          <linearGradient id={bgFillId} x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop
                key={i}
                offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`}
                stopColor={c}
              />
            ))}
          </linearGradient>
        )}
        <filter id="poster-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
        <linearGradient id="text-scrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.bg} stopOpacity="0" />
          <stop offset="50%" stopColor={theme.bg} stopOpacity="0.45" />
          <stop offset="100%" stopColor={theme.bg} stopOpacity="0.82" />
        </linearGradient>
      </defs>

      {/* page */}
      <rect
        width={POSTER_W}
        height={POSTER_H}
        fill={theme.bgGradient ? `url(#${bgFillId})` : theme.bg}
      />

      {/* sky window fill */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill={theme.skyGradient ? `url(#${skyFillId})` : theme.sky ?? theme.bg}
        />

        {/* Milky Way galactic dust band */}
        <g opacity={theme.id === "navy" ? 0.42 : 0.22}>
          {mwDots.map((d, i) => (
            <circle key={`mw${i}`} cx={d.x} cy={d.y} r={d.r} fill="#ffffff" opacity={d.o} />
          ))}
        </g>

        {/* graticule */}
        {graticule && (
          <path
            d={graticule}
            fill="none"
            stroke={theme.graticule}
            strokeWidth={0.7}
            strokeDasharray={theme.dashedGrid ? "3 4" : undefined}
          />
        )}

        {/* constellation lines */}
        {constellationPaths && (
          <path
            d={constellationPaths}
            fill="none"
            stroke={theme.constellation}
            strokeWidth={theme.constellationWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* stars — plain dots, with the brightest catalog stars marked as
            four-point compass sparkles, the classic star-atlas convention */}
        <g fill={theme.star}>
          {stars
            .filter((s) => s.mag >= 2.2)
            .map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
            ))}
          {stars
            .filter((s) => s.mag < 2.2)
            .map((s, i) => (
              <Sparkle key={`sp${i}`} cx={s.x} cy={s.y} r={s.r * 2.1} color={theme.star} />
            ))}
        </g>

        {/* constellation names */}
        {constNames.map((n, i) => (
          <text
            key={i}
            x={n.x}
            y={n.y}
            fill={theme.textMuted}
            fontSize={9.5}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.18em"
            textAnchor="middle"
            opacity={0.75}
          >
            {n.label}
          </text>
        ))}

        {/* sun, moon, planets */}
        {bodies.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r={b.r} fill={theme.accent} />
            <circle
              cx={b.x}
              cy={b.y}
              r={b.r + 3.5}
              fill="none"
              stroke={theme.accent}
              strokeWidth={0.6}
              opacity={0.7}
            />
            {config.showPlanetNames !== false && (
              <text
                x={b.x}
                y={b.y + b.r + 15}
                fill={theme.text}
                fontSize={9}
                fontFamily="'Space Mono', monospace"
                letterSpacing="0.22em"
                textAnchor="middle"
              >
                {b.name}
              </text>
            )}
          </g>
        ))}

        {/* full-bleed text scrim */}
        {geom.scrim && (
          <rect x={0} y={geom.textTop - 120} width={POSTER_W} height={POSTER_H} fill="url(#text-scrim)" />
        )}
      </g>

      {/* window outline + horizon ring */}
      {isCircle ? (
        <>
          <circle
            cx={geom.cx}
            cy={geom.cy}
            r={geom.R}
            fill="none"
            stroke={theme.horizonRing}
            strokeWidth={theme.id === "navy" ? 2.4 : 1.4}
          />
          {theme.doubleBorder && (
            <circle
              cx={geom.cx}
              cy={geom.cy}
              r={geom.R + 8}
              fill="none"
              stroke={theme.graticule}
              strokeWidth={0.8}
            />
          )}
          {config.showCardinals &&
            cardinalPts.map((c) => {
              const p = projectAltAz(-6.5, c.az, geom.R);
              return (
                <text
                  key={c.label}
                  x={geom.cx + p.x}
                  y={geom.cy + p.y + 4}
                  fill={theme.textMuted}
                  fontSize={13}
                  fontFamily="'Space Mono', monospace"
                  textAnchor="middle"
                >
                  {c.label}
                </text>
              );
            })}
        </>
      ) : (
        config.frame === "arch" && (
          <path d={geom.clip} fill="none" stroke={theme.horizonRing} strokeWidth={1.4} />
        )
      )}

      {/* text block */}
      {(() => {
        const isModernNavy = config.font === "modern";
        const metaFont = isModernNavy
          ? "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          : "'Space Mono', monospace";

        const titleY = geom.textTop + (isModernNavy ? 26 : font.size * 0.75);
        const namesY = config.title ? titleY + (isModernNavy ? 34 : font.size > 45 ? 46 : 38) : titleY;
        const subtitleY = config.subtitle ? (config.names ? namesY + (isModernNavy ? 26 : 28) : namesY) : namesY;
        const locY = config.subtitle
          ? subtitleY + (isModernNavy ? 24 : 28)
          : config.names
          ? namesY + (isModernNavy ? 28 : 34)
          : titleY + 34;
        const dtY = locY + (isModernNavy ? 22 : 24);
        const quoteLines = config.quote
          ? config.quote.split("\n").map((s) => s.trim()).filter(Boolean)
          : [];
        const quoteStartY = dtY + 28;
        const moonY = quoteLines.length > 0
          ? quoteStartY + quoteLines.length * 22 + 14
          : dtY + 34;

        return (
          <g textAnchor="middle">
            {theme.doubleBorder && config.title && (
              <RuleFlourish
                cx={450}
                cy={titleY - font.size - 10}
                width={120}
                color={theme.ornament}
              />
            )}
            {config.title && (
              <text
                x={450}
                y={titleY}
                fill={theme.text}
                fontSize={isModernNavy ? 20 : font.size}
                fontFamily={isModernNavy ? metaFont : font.css}
                fontWeight={isModernNavy ? 600 : undefined}
                letterSpacing={isModernNavy ? "0.24em" : undefined}
                fontStyle={font.italic && !isModernNavy ? "italic" : undefined}
              >
                {isModernNavy ? config.title.toUpperCase() : config.title}
              </text>
            )}
            {config.names && (
              <text
                x={450}
                y={namesY}
                fill={!isModernNavy && theme.accent ? theme.accent : theme.text}
                fontSize={isModernNavy ? 24 : 16}
                fontFamily={metaFont}
                fontWeight={isModernNavy ? 700 : undefined}
                letterSpacing={isModernNavy ? "0.18em" : "0.35em"}
              >
                {config.names.toUpperCase()}
              </text>
            )}
            {config.subtitle && (
              <text
                x={450}
                y={subtitleY}
                fill={theme.textMuted}
                fontSize={isModernNavy ? 12 : 11}
                fontFamily={metaFont}
                fontWeight={isModernNavy ? 500 : undefined}
                letterSpacing={isModernNavy ? "0.22em" : "0.3em"}
              >
                {config.subtitle.toUpperCase()}
              </text>
            )}
            <text
              x={450}
              y={locY}
              fill={theme.textMuted}
              fontSize={isModernNavy ? 12 : 12}
              fontFamily={metaFont}
              letterSpacing={isModernNavy ? "0.20em" : "0.26em"}
            >
              {config.locationLabel.toUpperCase()}
            </text>
            <text
              x={450}
              y={dtY}
              fill={theme.textMuted}
              fontSize={isModernNavy ? 11.5 : 11.5}
              fontFamily={metaFont}
              letterSpacing={isModernNavy ? "0.18em" : "0.24em"}
            >
              {dateLine} · {timeLine} · {coordLine}
            </text>

            {/* dedication quote */}
            {quoteLines.map((line, idx) => (
              <text
                key={idx}
                x={450}
                y={quoteStartY + idx * 22}
                fill={theme.text}
                fontSize={isModernNavy ? 13.5 : 15.5}
                fontFamily={isModernNavy ? metaFont : "'Cormorant Garamond', serif"}
                fontStyle={isModernNavy ? undefined : "italic"}
                letterSpacing={isModernNavy ? "0.08em" : "0.04em"}
                opacity={0.9}
              >
                {line}
              </text>
            ))}

            {/* moon phase mark */}
            {config.showMoon && (
              <MoonIcon
                x={450}
                y={moonY}
                r={10}
                fraction={phase.fraction}
                waxing={phase.waxing}
                theme={theme}
              />
            )}
          </g>
        );
      })()}

      {/* frame hairlines */}
      {theme.doubleBorder ? (
        <>
          <rect
            x={18}
            y={18}
            width={POSTER_W - 36}
            height={POSTER_H - 36}
            fill="none"
            stroke={theme.horizonRing}
            strokeWidth={1}
          />
          <rect
            x={28}
            y={28}
            width={POSTER_W - 56}
            height={POSTER_H - 56}
            fill="none"
            stroke={theme.graticule}
            strokeWidth={0.8}
          />
          <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />
        </>
      ) : (
        <rect
          x={36}
          y={36}
          width={POSTER_W - 72}
          height={POSTER_H - 72}
          fill="none"
          stroke={theme.horizonRing || "#ffffff"}
          strokeWidth={1.8}
        />
      )}

      {/* film grain */}
      {theme.grain > 0 && (
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill="#808080"
          filter="url(#poster-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}

      {/* edge vignette — reads as a printed plate, not a UI gradient */}
      {theme.id !== "navy" && (
        <Vignette id="sky-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.4} />
      )}
    </svg>
  );
});

export default SkyPoster;
