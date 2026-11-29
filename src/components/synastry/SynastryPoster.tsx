import { RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import { forwardRef, useMemo } from "react";
import { lstDeg, projectRaDec, moonPhase } from "@/lib/birthsky/astro";
import { THEMES, TITLE_FONTS, type TitleFontId, type PosterTheme } from "@/lib/birthsky/themes";
import { zodiacSymbolPaths, astroSymbols } from "@/data/astroSymbols";
import type { SynastryResult, Aspect } from "@/lib/synastry/logic";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import { Sparkle, CornerFlourish, Vignette, RuleFlourish } from "@/components/posters/ornaments";

import { formatDatePoster, type DateValue } from "@/lib/birthsky/dateTime";

export interface PersonInput {
  name: string;
  date: Date;
  lat: number;
  lon: number;
  place: string;
  birthDate?: DateValue;
  dateDisplay?: string;
}

export interface SynastryPosterConfig {
  chartLayout?: ChartLayout;
  a: PersonInput;
  b: PersonInput;
  title: string;
  themeId: string;
  font: TitleFontId;
  showAspectLines: boolean;
  showDegreeTicks: boolean;
  showMiniSkies: boolean;
  showScores: boolean;
  showCaption: boolean;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

const CX = 450;
const CY = 520;
const R_ZODIAC_OUT = 300;
const R_ZODIAC_IN = 272;
const R_MID = 218; // between outer (B) and inner (A) planet bands
const R_HUB = 164; // aspect lines live inside this circle

const ZODIAC_ORDER = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

const PLANET_PATHS: Record<string, string> = Object.fromEntries(
  astroSymbols.filter((s) => s.category === "planet").map((s) => [s.name, s.path])
);

const D2R = Math.PI / 180;

/** Zodiac wheel mapping: 0° Aries at left, longitudes increase counterclockwise. */
function pt(lonDeg: number, r: number) {
  return {
    x: CX - r * Math.cos(lonDeg * D2R),
    y: CY + r * Math.sin(lonDeg * D2R),
  };
}

/** Spread display angles so glyphs never overlap (true angle kept for ticks). */
function spread(lons: number[], minGap: number): number[] {
  const idx = lons.map((lon, i) => ({ lon: ((lon % 360) + 360) % 360, i }));
  idx.sort((p, q) => p.lon - q.lon);
  const placed = idx.map((p) => p.lon);
  for (let pass = 0; pass < 3; pass++) {
    for (let k = 1; k < placed.length; k++) {
      if (placed[k] - placed[k - 1] < minGap) placed[k] = placed[k - 1] + minGap;
    }
    // wraparound between last and first
    if (placed.length > 1 && placed[0] + 360 - placed[placed.length - 1] < minGap) {
      placed[placed.length - 1] = placed[0] + 360 - minGap;
    }
  }
  const out = new Array(lons.length);
  idx.forEach((p, k) => (out[p.i] = placed[k]));
  return out;
}

function Glyph({
  path,
  x,
  y,
  size,
  color,
  strokeWidth = 2.2,
}: {
  path: string;
  x: number;
  y: number;
  size: number;
  color: string;
  strokeWidth?: number;
}) {
  const s = size / 32;
  return (
    <path
      d={path}
      transform={`translate(${x - size / 2}, ${y - size / 2}) scale(${s})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function PlanetBand({
  bodies,
  rGlyph,
  rTickFrom,
  rTickTo,
  color,
  theme,
}: {
  bodies: { name: string; lon: number }[];
  rGlyph: number;
  rTickFrom: number;
  rTickTo: number;
  color: string;
  theme: PosterTheme;
}) {
  const shown = spread(bodies.map((b) => b.lon), 10);
  return (
    <g>
      {bodies.map((b, i) => {
        const tickA = pt(b.lon, rTickFrom);
        const tickB = pt(b.lon, rTickTo);
        const g = pt(shown[i], rGlyph);
        return (
          <g key={b.name}>
            <line x1={tickA.x} y1={tickA.y} x2={tickB.x} y2={tickB.y} stroke={color} strokeWidth={1.1} />
            {!PLANET_PATHS[b.name] ? (
              <text
                x={g.x}
                y={g.y + 3.5}
                textAnchor="middle"
                fontSize={10}
                fontFamily="'Space Mono', monospace"
                fill={color}
              >
                {b.name === "Ascendant" ? "AC" : b.name.slice(0, 2)}
              </text>
            ) : (
              <Glyph path={PLANET_PATHS[b.name]} x={g.x} y={g.y} size={17} color={color} />
            )}
          </g>
        );
      })}
      <circle cx={CX} cy={CY} r={rTickFrom} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
    </g>
  );
}

function MiniSky({
  person,
  cx,
  cy,
  r,
  data,
  theme,
}: {
  person: PersonInput;
  cx: number;
  cy: number;
  r: number;
  data: SkyData | null;
  theme: PosterTheme;
}) {
  const stars = useMemo(() => {
    if (!data) return [];
    const lst = lstDeg(person.date, person.lon);
    const out: { x: number; y: number; sr: number; mag: number }[] = [];
    for (const f of data.stars) {
      if (f.properties.mag > 5.2) continue;
      const [ra, dec] = f.geometry.coordinates;
      const p = projectRaDec(ra, dec, person.lat, lst, r, 0);
      if (!p) continue;
      out.push({
        x: cx + p.x,
        y: cy + p.y,
        sr: Math.max(0.3, 1.7 * Math.pow(1.42, -f.properties.mag)),
        mag: f.properties.mag,
      });
    }
    return out;
  }, [data, person.date, person.lat, person.lon, cx, cy, r]);

  const phase = moonPhase(person.date);

  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={theme.sky ?? theme.bg} stroke={theme.horizonRing} strokeWidth={1} />
      <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={theme.graticule} strokeWidth={0.7} />
      {stars
        .filter((s) => s.mag >= 2.4)
        .map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.sr} fill={theme.star} />
        ))}
      {stars
        .filter((s) => s.mag < 2.4)
        .map((s, i) => (
          <Sparkle key={`sp${i}`} cx={s.x} cy={s.y} r={s.sr * 2.2} color={theme.star} />
        ))}
      {/* tiny phase dot under the disc, honest to the night */}
      <circle
        cx={cx}
        cy={cy + r + 16}
        r={4}
        fill={phase.fraction > 0.5 ? theme.accent : "none"}
        stroke={theme.accent}
        strokeWidth={0.8}
        opacity={0.4 + 0.6 * phase.fraction}
      />
    </g>
  );
}

function aspectCaption(asp: Aspect, nameA: string, nameB: string): string {
  const own = (n: string, body: string) => `${n}'s ${body === "Ascendant" ? "Rising" : body}`;
  return `${own(nameA, asp.a)} ${asp.type} ${own(nameB, asp.b)}. ${asp.line}`;
}

interface SynastryPosterProps {
  config: SynastryPosterConfig;
  result: SynastryResult;
  skyData: SkyData | null;
  className?: string;
}

const SynastryPoster = forwardRef<SVGSVGElement, SynastryPosterProps>(function SynastryPoster(
  { config, result, skyData, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[1];
  const { chartA, chartB, aspects, scores } = result;

  const fmtPersonDate = (p: PersonInput) => {
    if (p.dateDisplay) return p.dateDisplay.toUpperCase();
    if (p.birthDate) return formatDatePoster(p.birthDate, "short").toUpperCase();
    return formatDatePoster(p.date, "short").toUpperCase();
  };

  const topAspect = aspects[0];
  const bars: { label: string; value: number }[] = [
    { label: "WARMTH", value: scores.warmth },
    { label: "SPARK", value: scores.spark },
    { label: "ANCHOR", value: scores.anchor },
    { label: "FRICTION", value: scores.friction },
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
        {theme.bgGradient && (
          <linearGradient id="syn-bg" x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        <filter id="syn-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? "url(#syn-bg)" : theme.bg} />

      {/* title block */}
      <g textAnchor="middle">
        <RuleFlourish cx={CX} cy={50} width={130} color={theme.ornament} />
        <text
          x={CX}
          y={72}
          fill={theme.textMuted}
          fontSize={11}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.42em"
        >
          WRITTEN IN BOTH SKIES
        </text>
        <text
          x={CX}
          y={80 + font.size * 0.85}
          fill={theme.text}
          fontSize={font.size * 0.92}
          fontFamily={font.css}
          fontStyle={font.italic ? "italic" : undefined}
        >
          {config.title}
        </text>
        <text
          x={CX}
          y={112 + font.size * 0.85}
          fill={theme.accent}
          fontSize={15}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.35em"
        >
          {config.a.name.toUpperCase()} ✦ {config.b.name.toUpperCase()}
        </text>
      </g>

      {config.chartLayout && config.chartLayout !== "circular" ? (
        <g>
          {[chartA, chartB].map((bodies, index) => {
            const name = index === 0 ? config.a.name : config.b.name;
            const asc = bodies.find(body => body.name === "Ascendant");
            return (
              <g key={index} transform={`translate(${index === 0 ? 62 : 468} 340)`}>
                <RashiDiagram layout={config.chartLayout!} title="Rāśi" size={368} ink={theme.text}
                  ascendantSignId={asc ? Math.floor(asc.lon / 30) + 1 : undefined}
                  planets={bodies.filter(body => body !== asc).map(body => ({
                    name: body.name, sign_id: Math.floor(body.lon / 30) + 1, degree_in_sign: body.lon % 30,
                  }))} />
                <text x="184" y="408" textAnchor="middle" fill={theme.text} fontSize="24">{name}</text>
              </g>
            );
          })}
        </g>
      ) : <>
      {/* ── bi-wheel ── */}
      {/* zodiac band */}
      <circle cx={CX} cy={CY} r={R_ZODIAC_OUT} fill="none" stroke={theme.horizonRing} strokeWidth={1.3} />
      <circle cx={CX} cy={CY} r={R_ZODIAC_IN} fill="none" stroke={theme.horizonRing} strokeWidth={0.9} />
      {ZODIAC_ORDER.map((sign, i) => {
        const sepP1 = pt(i * 30, R_ZODIAC_IN);
        const sepP2 = pt(i * 30, R_ZODIAC_OUT);
        const g = pt(i * 30 + 15, (R_ZODIAC_OUT + R_ZODIAC_IN) / 2);
        return (
          <g key={sign}>
            <line x1={sepP1.x} y1={sepP1.y} x2={sepP2.x} y2={sepP2.y} stroke={theme.horizonRing} strokeWidth={0.8} />
            <Glyph path={zodiacSymbolPaths[sign]} x={g.x} y={g.y} size={15} color={theme.text} strokeWidth={2.4} />
          </g>
        );
      })}
      {/* degree ticks */}
      {config.showDegreeTicks &&
        Array.from({ length: 72 }, (_, i) => i * 5).map((deg) => {
          const long = deg % 30 === 0;
          const p1 = pt(deg, R_ZODIAC_IN);
          const p2 = pt(deg, R_ZODIAC_IN - (long ? 9 : deg % 10 === 0 ? 6 : 3.5));
          return (
            <line
              key={deg}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={theme.graticule}
              strokeWidth={long ? 1 : 0.7}
            />
          );
        })}

      {/* aspect lines */}
      {config.showAspectLines && (
        <g>
          <circle cx={CX} cy={CY} r={R_HUB} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
          {aspects
            .slice(0, 12)
            .filter((asp) => asp.weight > 0.12)
            .map((asp, i) => {
              const pa = chartA.find((p) => p.name === asp.a)!;
              const pb = chartB.find((p) => p.name === asp.b)!;
              const p1 = pt(pa.lon, R_HUB);
              const p2 = pt(pb.lon, R_HUB);
              return (
                <line
                  key={i}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={asp.harmonious ? theme.accent : theme.text}
                  strokeWidth={asp.type === "conjunction" ? 1.7 : asp.harmonious ? 1.1 : 0.8}
                  strokeDasharray={asp.harmonious ? undefined : "4 3.5"}
                  opacity={0.25 + 0.55 * asp.closeness}
                />
              );
            })}
        </g>
      )}

      {/* planet bands: A inside, B outside */}
      <PlanetBand
        bodies={chartB}
        rGlyph={245}
        rTickFrom={R_MID}
        rTickTo={R_MID + 9}
        color={theme.accent}
        theme={theme}
      />
      <PlanetBand
        bodies={chartA}
        rGlyph={191}
        rTickFrom={R_HUB}
        rTickTo={R_HUB + 9}
        color={theme.text}
        theme={theme}
      />

      {/* band legend */}
      <g fontFamily="'Space Mono', monospace" fontSize={10} letterSpacing="0.25em" textAnchor="middle">
        <text x={CX} y={CY + R_ZODIAC_OUT + 30} fill={theme.textMuted}>
          INNER {config.a.name.toUpperCase()} · OUTER {config.b.name.toUpperCase()}
        </text>
      </g>

      </>}

      {/* ── bottom section ── */}
      {config.showMiniSkies ? (
        <>
          <MiniSky person={config.a} cx={168} cy={982} r={80} data={skyData} theme={theme} />
          <MiniSky person={config.b} cx={732} cy={982} r={80} data={skyData} theme={theme} />
          <g textAnchor="middle" fontFamily="'Space Mono', monospace">
            <text x={168} y={1104} fill={theme.text} fontSize={13} letterSpacing="0.3em">
              {config.a.name.toUpperCase()}
            </text>
            <text x={168} y={1124} fill={theme.textMuted} fontSize={9.5} letterSpacing="0.14em">
              {fmtPersonDate(config.a)} · {config.a.place.toUpperCase()}
            </text>
            <text x={732} y={1104} fill={theme.text} fontSize={13} letterSpacing="0.3em">
              {config.b.name.toUpperCase()}
            </text>
            <text x={732} y={1124} fill={theme.textMuted} fontSize={9.5} letterSpacing="0.14em">
              {fmtPersonDate(config.b)} · {config.b.place.toUpperCase()}
            </text>
          </g>
        </>
      ) : (
        <g textAnchor="middle" fontFamily="'Space Mono', monospace">
          <text x={168} y={975} fill={theme.text} fontSize={14} letterSpacing="0.3em">
            {config.a.name.toUpperCase()}
          </text>
          <text x={168} y={998} fill={theme.textMuted} fontSize={10} letterSpacing="0.14em">
            {fmtPersonDate(config.a)}
          </text>
          <text x={168} y={1016} fill={theme.textMuted} fontSize={10} letterSpacing="0.14em">
            {config.a.place.toUpperCase()}
          </text>
          <text x={732} y={975} fill={theme.text} fontSize={14} letterSpacing="0.3em">
            {config.b.name.toUpperCase()}
          </text>
          <text x={732} y={998} fill={theme.textMuted} fontSize={10} letterSpacing="0.14em">
            {fmtPersonDate(config.b)}
          </text>
          <text x={732} y={1016} fill={theme.textMuted} fontSize={10} letterSpacing="0.14em">
            {config.b.place.toUpperCase()}
          </text>
        </g>
      )}

      {/* score block */}
      {config.showScores && (
        <g>
          <text
            x={CX}
            y={912}
            textAnchor="middle"
            fill={theme.textMuted}
            fontSize={10}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.4em"
          >
            RESONANCE
          </text>
          <text
            x={CX}
            y={972}
            textAnchor="middle"
            fill={theme.text}
            fontSize={58}
            fontFamily="'Cormorant Garamond', serif"
            fontWeight={500}
          >
            {scores.overall}
          </text>
          {bars.map((b, i) => {
            const y = 1002 + i * 26;
            const barX = 372;
            const barW = 156;
            return (
              <g key={b.label} fontFamily="'Space Mono', monospace">
                <text x={barX - 10} y={y + 3.5} textAnchor="end" fill={theme.textMuted} fontSize={9} letterSpacing="0.18em">
                  {b.label}
                </text>
                <line x1={barX} y1={y} x2={barX + barW} y2={y} stroke={theme.graticule} strokeWidth={3} strokeLinecap="round" />
                <line
                  x1={barX}
                  y1={y}
                  x2={barX + Math.max(4, (barW * b.value) / 100)}
                  y2={y}
                  stroke={b.label === "FRICTION" ? theme.textMuted : theme.accent}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <text x={barX + barW + 12} y={y + 3.5} fill={theme.text} fontSize={9.5}>
                  {b.value}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* strongest aspect caption */}
      {config.showCaption && topAspect && (
        <text
          x={CX}
          y={1156}
          textAnchor="middle"
          fill={theme.textMuted}
          fontSize={13.5}
          fontFamily="'Cormorant Garamond', serif"
          fontStyle="italic"
        >
          {aspectCaption(topAspect, config.a.name, config.b.name)}
        </text>
      )}

      {/* frame hairlines */}
      <rect x={18} y={18} width={POSTER_W - 36} height={POSTER_H - 36} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
      {theme.doubleBorder && (
        <rect x={28} y={28} width={POSTER_W - 56} height={POSTER_H - 56} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />

      {theme.grain > 0 && (
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill="#808080"
          filter="url(#syn-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}

      {/* edge vignette — reads as a printed plate, not a UI gradient */}
      <Vignette id="syn-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.4} />
    </svg>
  );
});

export default SynastryPoster;
