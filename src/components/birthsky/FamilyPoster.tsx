import { forwardRef, useMemo } from "react";
import {
  lstDeg,
  projectRaDec,
  projectAltAz,
  solarSystemBodies,
  moonPhase,
} from "@/lib/birthsky/astro";
import {
  THEMES,
  TITLE_FONTS,
  type TitleFontId,
  type PosterTheme,
} from "@/lib/birthsky/themes";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import { Sparkle, CornerFlourish, Vignette, RuleFlourish } from "@/components/posters/ornaments";

export type FamilyLayout = "grid" | "row" | "stack";

import { formatDatePoster, type DateValue } from "@/lib/birthsky/dateTime";

/** One person on the family poster: their sky is computed for their own moment/place. */
export interface FamilySubject {
  id: string;
  name: string;
  date: Date;
  lat: number;
  lon: number;
  locationLabel: string;
  birthDate?: DateValue;
  dateDisplay?: string;
}

export interface FamilyConfig {
  subjects: FamilySubject[];
  title: string;
  subtitle: string;
  themeId: string;
  font: TitleFontId;
  layout: FamilyLayout;
  showConstellations: boolean;
  showGraticule: boolean;
  showPlanets: boolean;
  showCardinals: boolean;
  showMoon: boolean;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

// star dot size, matched to the single-disc poster then scaled per disc radius
function starRadius(mag: number): number {
  return Math.max(0.45, 3.4 * Math.pow(1.42, -mag));
}

/** Sample an RA/Dec polyline into a visible poster path, offset to a disc centre. */
function projectPolyline(
  pts: [number, number][],
  lat: number,
  lst: number,
  cx: number,
  cy: number,
  R: number
): string {
  let d = "";
  let pen = false;
  let prev: { x: number; y: number } | null = null;
  for (const [ra, dec] of pts) {
    const p = projectRaDec(ra, dec, lat, lst, R, 0);
    if (!p) {
      pen = false;
      prev = null;
      continue;
    }
    const x = cx + p.x;
    const y = cy + p.y;
    if (pen && prev && Math.hypot(x - prev.x, y - prev.y) > R) pen = false;
    d += pen ? ` L${x.toFixed(1)},${y.toFixed(1)}` : ` M${x.toFixed(1)},${y.toFixed(1)}`;
    pen = true;
    prev = { x, y };
  }
  return d;
}

// ── layout: place N discs on the page ─────────────────────────────────────

interface Cell {
  cx: number;
  cy: number;
  R: number;
}

function columnsFor(layout: FamilyLayout, n: number): number {
  if (layout === "row") return n;
  if (layout === "stack") return 1;
  return Math.ceil(Math.sqrt(n)); // grid: 2→2, 3→2, 4→2, 5→3
}

function layoutCells(
  layout: FamilyLayout,
  n: number,
  areaX: number,
  areaY: number,
  areaW: number,
  areaH: number,
  captionH: number
): Cell[] {
  const cols = Math.max(1, columnsFor(layout, n));
  const rows = Math.ceil(n / cols);
  const cellW = areaW / cols;
  const cellH = areaH / rows;
  const gutter = 22;
  const R = Math.max(
    54,
    Math.min(cellW / 2 - gutter, (cellH - captionH) / 2 - gutter / 2)
  );
  const cells: Cell[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === rows - 1 ? n - cols * row : cols;
    const rowStartX = areaX + (areaW - itemsInRow * cellW) / 2;
    const cx = rowStartX + col * cellW + cellW / 2;
    const cellTop = areaY + row * cellH;
    const cy = cellTop + (cellH - captionH) / 2;
    cells.push({ cx, cy, R });
  }
  return cells;
}

// small phase mark drawn next to a caption
function MiniMoon({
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
  const rx = r * Math.abs(2 * fraction - 1);
  const litRight = waxing;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={theme.textMuted} strokeWidth={0.7} />
      <path
        d={`M${x},${y - r} A${r},${r} 0 0 ${litRight ? 1 : 0} ${x},${y + r} A${rx},${r} 0 0 ${
          fraction > 0.5 ? (litRight ? 1 : 0) : litRight ? 0 : 1
        } ${x},${y - r} Z`}
        fill={theme.accent}
        opacity={0.9}
      />
    </g>
  );
}

// what one disc needs to render, precomputed
interface DiscRender {
  subject: FamilySubject;
  cx: number;
  cy: number;
  R: number;
  stars: { x: number; y: number; r: number; o: number; mag: number }[];
  constellations: string;
  graticule: string;
  bodies: { x: number; y: number; name: string; r: number }[];
  phase: { fraction: number; waxing: boolean };
  dateLine: string;
  placeLine: string;
  sparkleMag: number; // brightest stars below this mag render as compass sparkles
}

const CARDINALS: { label: string; az: number }[] = [
  { label: "N", az: 0 },
  { label: "E", az: 90 },
  { label: "S", az: 180 },
  { label: "W", az: 270 },
];

interface FamilyPosterProps {
  config: FamilyConfig;
  data: SkyData | null;
  className?: string;
}

const FamilyPoster = forwardRef<SVGSVGElement, FamilyPosterProps>(function FamilyPoster(
  { config, data, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];
  const n = config.subjects.length;

  // layout region: below the title block, above the footer line
  const hasSub = config.subtitle.trim().length > 0;
  const areaY = hasSub ? 300 : 268;
  const areaBottom = 1120;
  const areaX = 70;
  const areaW = POSTER_W - areaX * 2;
  const captionH = 78;

  const cells = useMemo(
    () => layoutCells(config.layout, Math.max(1, n), areaX, areaY, areaW, areaBottom - areaY, captionH),
    [config.layout, n, areaY]
  );

  const discs = useMemo<DiscRender[]>(() => {
    if (!data) return [];
    return config.subjects.map((s, i) => {
      const cell = cells[i] ?? { cx: 450, cy: 600, R: 120 };
      const { cx, cy, R } = cell;
      const lst = lstDeg(s.date, s.lon);
      const scale = R / 300;
      // for small discs, thin out faint stars so the figure stays legible
      const magCut = R > 170 ? 6 : R > 120 ? 5 : 4.4;
      const sparkleMag = R > 150 ? 2.2 : 1.7;

      const stars: DiscRender["stars"] = [];
      for (const f of data.stars) {
        const [ra, dec] = f.geometry.coordinates;
        const mag = f.properties.mag;
        if (mag > magCut) continue;
        const p = projectRaDec(ra, dec, s.lat, lst, R, 0);
        if (!p) continue;
        stars.push({
          x: cx + p.x,
          y: cy + p.y,
          r: Math.max(0.3, starRadius(mag) * scale),
          o: mag > 5 ? 0.55 : mag > 4 ? 0.75 : 1,
          mag,
        });
      }

      let constellations = "";
      if (config.showConstellations) {
        for (const f of data.lines) {
          for (const line of f.geometry.coordinates) {
            constellations += projectPolyline(line, s.lat, lst, cx, cy, R);
          }
        }
      }

      let graticule = "";
      if (config.showGraticule) {
        for (let dec = -60; dec <= 80; dec += 30) {
          const pts: [number, number][] = [];
          for (let ra = 0; ra <= 360; ra += 4) pts.push([ra, dec]);
          graticule += projectPolyline(pts, s.lat, lst, cx, cy, R);
        }
        for (let ra = 0; ra < 360; ra += 45) {
          const pts: [number, number][] = [];
          for (let dec = -80; dec <= 88; dec += 3) pts.push([ra, dec]);
          graticule += projectPolyline(pts, s.lat, lst, cx, cy, R);
        }
      }

      const bodies: DiscRender["bodies"] = [];
      if (config.showPlanets) {
        for (const b of solarSystemBodies(s.date)) {
          const p = projectRaDec(b.ra, b.dec, s.lat, lst, R, 0);
          if (!p) continue;
          const br =
            (b.name === "Sun" ? 6 : b.name === "Moon" ? 5 : b.name === "Venus" || b.name === "Jupiter" ? 3.4 : 2.6) *
            Math.max(0.7, scale);
          bodies.push({ x: cx + p.x, y: cy + p.y, name: b.name.toUpperCase(), r: br });
        }
      }

      const phase = moonPhase(s.date);
      const dateLine = (
        s.dateDisplay ||
        (s.birthDate ? formatDatePoster(s.birthDate, "short") : formatDatePoster(s.date, "short"))
      ).toUpperCase();
      const placeLine = s.locationLabel.toUpperCase();

      return {
        subject: s,
        cx,
        cy,
        R,
        stars,
        constellations,
        graticule,
        bodies,
        phase,
        dateLine,
        placeLine,
        sparkleMag,
      };
    });
  }, [
    data,
    cells,
    config.subjects,
    config.showConstellations,
    config.showGraticule,
    config.showPlanets,
  ]);

  const skyFillId = "fam-sky-fill";
  const bgFillId = "fam-bg-fill";
  const bigDisc = discs.length > 0 && discs[0].R > 150;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <defs>
        {theme.skyGradient && (
          <radialGradient id={skyFillId} cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor={theme.skyGradient[0]} />
            <stop offset="100%" stopColor={theme.skyGradient[1]} />
          </radialGradient>
        )}
        {theme.bgGradient && (
          <linearGradient id={bgFillId} x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        <filter id="fam-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
        {discs.map((d, i) => (
          <clipPath key={i} id={`fam-clip-${i}`}>
            <circle cx={d.cx} cy={d.cy} r={d.R} />
          </clipPath>
        ))}
      </defs>

      {/* page */}
      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? `url(#${bgFillId})` : theme.bg} />

      {/* title block */}
      <g textAnchor="middle">
        <text
          x={450}
          y={110}
          fill={theme.textMuted}
          fontSize={13}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.4em"
        >
          {"THE ASTRAEL · A FAMILY OF SKIES"}
        </text>
        <RuleFlourish cx={450} cy={140} width={130} color={theme.ornament} />
        {config.title && (
          <text
            x={450}
            y={185 + font.size * 0.28}
            fill={theme.text}
            fontSize={font.size}
            fontFamily={font.css}
            fontStyle={font.italic ? "italic" : undefined}
          >
            {config.title}
          </text>
        )}
        {hasSub && (
          <text
            x={450}
            y={244}
            fill={theme.textMuted}
            fontSize={13}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.28em"
          >
            {config.subtitle.toUpperCase()}
          </text>
        )}
      </g>

      {/* discs */}
      {discs.map((d, i) => {
        const showCardinals = config.showCardinals && d.R > 130;
        const showBodyLabels = d.R > 165;
        return (
          <g key={d.subject.id}>
            {/* sky fill + celestial content, clipped to the disc */}
            <g clipPath={`url(#fam-clip-${i})`}>
              <rect
                width={POSTER_W}
                height={POSTER_H}
                fill={theme.skyGradient ? `url(#${skyFillId})` : theme.sky ?? theme.bg}
              />
              {d.graticule && (
                <path
                  d={d.graticule}
                  fill="none"
                  stroke={theme.graticule}
                  strokeWidth={0.6}
                  strokeDasharray={theme.dashedGrid ? "3 4" : undefined}
                />
              )}
              {d.constellations && (
                <path
                  d={d.constellations}
                  fill="none"
                  stroke={theme.constellation}
                  strokeWidth={Math.max(0.4, theme.constellationWidth * (d.R / 330))}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <g fill={theme.star}>
                {d.stars
                  .filter((s) => s.mag >= d.sparkleMag)
                  .map((s, j) => (
                    <circle key={j} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
                  ))}
                {d.stars
                  .filter((s) => s.mag < d.sparkleMag)
                  .map((s, j) => (
                    <Sparkle key={`sp${j}`} cx={s.x} cy={s.y} r={s.r * 2.1} color={theme.star} />
                  ))}
              </g>
              {d.bodies.map((b, j) => (
                <g key={j}>
                  <circle cx={b.x} cy={b.y} r={b.r} fill={theme.accent} />
                  <circle cx={b.x} cy={b.y} r={b.r + 2.6} fill="none" stroke={theme.accent} strokeWidth={0.5} opacity={0.7} />
                  {showBodyLabels && (
                    <text
                      x={b.x}
                      y={b.y + b.r + 12}
                      fill={theme.text}
                      fontSize={7.5}
                      fontFamily="'Space Mono', monospace"
                      letterSpacing="0.18em"
                      textAnchor="middle"
                    >
                      {b.name}
                    </text>
                  )}
                </g>
              ))}
            </g>

            {/* horizon ring + outer hairline */}
            <circle cx={d.cx} cy={d.cy} r={d.R} fill="none" stroke={theme.horizonRing} strokeWidth={1.3} />
            <circle cx={d.cx} cy={d.cy} r={d.R + 6} fill="none" stroke={theme.graticule} strokeWidth={0.7} />

            {showCardinals &&
              CARDINALS.map((c) => {
                const p = projectAltAz(-6.5, c.az, d.R);
                return (
                  <text
                    key={c.label}
                    x={d.cx + p.x}
                    y={d.cy + p.y + 4}
                    fill={theme.textMuted}
                    fontSize={11}
                    fontFamily="'Space Mono', monospace"
                    textAnchor="middle"
                  >
                    {c.label}
                  </text>
                );
              })}

            {/* caption under the disc */}
            <g textAnchor="middle">
              <text
                x={d.cx}
                y={d.cy + d.R + 30}
                fill={theme.text}
                fontSize={d.R > 150 ? 22 : 17}
                fontFamily="'Cormorant Garamond', serif"
                fontStyle="italic"
              >
                {d.subject.name}
              </text>
              <text
                x={d.cx}
                y={d.cy + d.R + 50}
                fill={theme.accent}
                fontSize={9.5}
                fontFamily="'Space Mono', monospace"
                letterSpacing="0.22em"
              >
                {d.dateLine}
              </text>
              <text
                x={d.cx}
                y={d.cy + d.R + 66}
                fill={theme.textMuted}
                fontSize={9}
                fontFamily="'Space Mono', monospace"
                letterSpacing="0.2em"
              >
                {d.placeLine}
              </text>
            </g>

            {config.showMoon && (
              <MiniMoon
                x={d.cx + (d.R > 150 ? 96 : 64)}
                y={d.cy + d.R + 25}
                r={7}
                fraction={d.phase.fraction}
                waxing={d.phase.waxing}
                theme={theme}
              />
            )}
          </g>
        );
      })}

      {/* footer line */}
      <text
        x={450}
        y={1158}
        fill={theme.textMuted}
        fontSize={10.5}
        fontFamily="'Space Mono', monospace"
        letterSpacing="0.3em"
        textAnchor="middle"
      >
        {bigDisc ? "REAL STARS · EACH SKY COMPUTED FOR ITS OWN MOMENT" : "EACH SKY COMPUTED FOR ITS OWN MOMENT AND PLACE"}
      </text>

      {/* frame hairlines */}
      <rect x={18} y={18} width={POSTER_W - 36} height={POSTER_H - 36} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
      {theme.doubleBorder && (
        <rect x={28} y={28} width={POSTER_W - 56} height={POSTER_H - 56} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />

      {/* film grain */}
      {theme.grain > 0 && (
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill="#808080"
          filter="url(#fam-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}

      {/* edge vignette */}
      <Vignette id="fam-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.4} />
    </svg>
  );
});

export default FamilyPoster;
