import { forwardRef, useMemo } from "react";
import { RashiDiagram, type ChartLayout } from "@/components/vedic/ChartLayout";
import { grahaContact } from "@/lib/vedic";
import { ascendantMc } from "@/lib/birthsky/astro";
import { ZODIAC_THEMES, NAME_FONTS, type NameFontId, type ZodiacTheme, type PosterHalf } from "@/lib/zodiacposter/themes";
import { zodiacSymbolPaths, astroSymbols } from "@/data/astroSymbols";
import { zodiacLineart, LINEART_VIEWBOX } from "@/data/zodiacLineart";
import { signFromLon, siderealGrahas, siderealLongitude } from "@/lib/birthsky/zodiac";
import { Sparkle, Vignette } from "@/components/posters/ornaments";

export interface ZodiacPosterConfig {
  name: string;
  chartLayout?: ChartLayout;
  date: Date;
  lat: number;
  lon: number;
  place: string;
  /** sign of the big line-art figure; lowercase id, or "auto" = Sun sign */
  figureSign: string;
  themeId: string;
  font: NameFontId;
  anchorRising: boolean;
  showAspectLines: boolean;
  showDegreeTicks: boolean;
  showFigure: boolean;
  showBigThree: boolean;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

const CX = 430; // wheel center sits on the day/night seam
const CY = 560;
const SPLIT_X = CX;
const R_RING = 318; // hairline just outside the band
const R_OUT = 308; // zodiac band outer
const R_IN = 256; // zodiac band inner
const R_DISC = 244; // inner sky disc
const R_GLYPH = 218; // planet glyph band
const R_ASPECT = 196; // aspect web lives inside this

const ZODIAC_ORDER = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];

const PLANET_PATHS: Record<string, string> = Object.fromEntries(
  astroSymbols.filter((s) => s.category === "planet").map((s) => [s.name, s.path])
);

const D2R = Math.PI / 180;

/** Wheel mapping: drawing-longitude 0 at left, increasing counterclockwise. */
function pt(drawLon: number, r: number) {
  return {
    x: CX - r * Math.cos(drawLon * D2R),
    y: CY + r * Math.sin(drawLon * D2R),
  };
}

/** Spread display angles so glyphs never collide (true angle kept for ticks). */
function spread(lons: number[], minGap: number): number[] {
  const idx = lons.map((lon, i) => ({ lon: ((lon % 360) + 360) % 360, i }));
  idx.sort((p, q) => p.lon - q.lon);
  const placed = idx.map((p) => p.lon);
  for (let pass = 0; pass < 3; pass++) {
    for (let k = 1; k < placed.length; k++) {
      if (placed[k] - placed[k - 1] < minGap) placed[k] = placed[k - 1] + minGap;
    }
    if (placed.length > 1 && placed[0] + 360 - placed[placed.length - 1] < minGap) {
      placed[placed.length - 1] = placed[0] + 360 - minGap;
    }
  }
  const out = new Array(lons.length);
  idx.forEach((p, k) => (out[p.i] = placed[k]));
  return out;
}

/** Deterministic RNG so the speckle field is stable between renders/exports. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface NatalAspect {
  a: string;
  b: string;
  type: string;
  harmonious: boolean;
  closeness: number; // 1 = exact
}

function natalAspects(bodies: { name: string; lon: number }[]): NatalAspect[] {
  const out: NatalAspect[] = [];
  for (const [index, first] of bodies.entries()) {
    for (const other of bodies.slice(index + 1)) {
      const contact = grahaContact(first, other);
      if (contact) {
        out.push({ a: first.name, b: other.name, type: contact,
          harmonious: contact === "conjunction", closeness: 1 });
      }
    }
  }
  return out;
}

function Glyph({
  path, x, y, size, color, strokeWidth = 2.2,
}: {
  path: string; x: number; y: number; size: number; color: string; strokeWidth?: number;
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

/** Speckle field for one half of the poster (star dust / paper foxing). */
function Speckles({
  half, xMin, xMax, seed, dark,
}: {
  half: PosterHalf; xMin: number; xMax: number; seed: number; dark: boolean;
}) {
  const dots = useMemo(() => {
    const rnd = mulberry32(seed);
    const n = dark ? 230 : 190;
    return Array.from({ length: n }, () => ({
      x: xMin + rnd() * (xMax - xMin),
      y: rnd() * POSTER_H,
      r: dark ? 0.4 + rnd() * 1.25 : 0.35 + rnd() * 0.85,
      o: dark ? 0.25 + rnd() * 0.7 : 0.18 + rnd() * 0.45,
    }));
  }, [xMin, xMax, seed, dark]);
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={half.speckle} opacity={d.o} />
      ))}
    </g>
  );
}

interface ZodiacPosterProps {
  config: ZodiacPosterConfig;
  className?: string;
}

const ZodiacPoster = forwardRef<SVGSVGElement, ZodiacPosterProps>(function ZodiacPoster(
  { config, className },
  ref
) {
  const theme: ZodiacTheme = ZODIAC_THEMES.find((t) => t.id === config.themeId) ?? ZODIAC_THEMES[0];
  const font = NAME_FONTS.find((f) => f.id === config.font) ?? NAME_FONTS[0];

  const bodies = useMemo(() => siderealGrahas(config.date), [config.date]);
  const angles = useMemo(
    () => ascendantMc(config.date, config.lat, config.lon),
    [config.date, config.lat, config.lon]
  );

  const risingLongitude = siderealLongitude(angles.asc, config.date);
  const sunLon = bodies.find((b) => b.name === "Sun")!.lon;
  const moonLon = bodies.find((b) => b.name === "Moon")!.lon;
  const sunSign = signFromLon(sunLon);
  const moonSign = signFromLon(moonLon);
  const risingSign = signFromLon(risingLongitude);

  const figureId =
    config.figureSign === "auto" ? sunSign.name.toLowerCase() : config.figureSign;
  const figureMarkup = zodiacLineart[figureId] ?? zodiacLineart.aries;

  // Wheel rotation: Rising sign pinned at the left horizon (classic chart),
  // or fixed 0° Aries at left.
  const rot = config.anchorRising ? risingLongitude : 0;
  const drawLon = (lon: number) => (((lon - rot) % 360) + 360) % 360;

  const wheelBodies = bodies.map((b) => ({ name: b.name, lon: drawLon(b.lon) }));
  const shown = spread(wheelBodies.map((b) => b.lon), 11);
  const aspects = useMemo(() => natalAspects(bodies), [bodies]);

  // Sign-name arcs: text runs left-to-right through each sign's midpoint, on
  // the outside of the path for top-half signs and the inside for bottom-half,
  // so every name reads upright.
  const bandMid = (R_OUT + R_IN) / 2;
  const signArcs = ZODIAC_ORDER.map((sign, i) => {
    const midDraw = drawLon(i * 30 + 15);
    const mid = pt(midDraw, bandMid);
    const top = mid.y <= CY;
    const rText = top ? bandMid - 4.5 : bandMid + 4.5;
    // screen angle of the midpoint
    const phi = Math.atan2(mid.y - CY, mid.x - CX);
    const dPhi = 14 * D2R;
    const a0 = top ? phi - dPhi : phi + dPhi;
    const a1 = top ? phi + dPhi : phi - dPhi;
    const p0 = { x: CX + rText * Math.cos(a0), y: CY + rText * Math.sin(a0) };
    const p1 = { x: CX + rText * Math.cos(a1), y: CY + rText * Math.sin(a1) };
    const sweep = top ? 1 : 0;
    return {
      sign,
      id: `zp-arc-${i}`,
      d: `M ${p0.x} ${p0.y} A ${rText} ${rText} 0 0 ${sweep} ${p1.x} ${p1.y}`,
    };
  });

  // in-disc star dust
  const discStars = useMemo(() => {
    const rnd = mulberry32(97);
    return Array.from({ length: 130 }, () => {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * (R_DISC - 8);
      return {
        x: CX + r * Math.cos(a),
        y: CY + r * Math.sin(a),
        sr: 0.35 + rnd() * 0.95,
        o: 0.25 + rnd() * 0.6,
      };
    });
  }, []);

  // sparkles around the constellation figure
  const figureSparkles = useMemo(() => {
    const rnd = mulberry32(41);
    return Array.from({ length: 7 }, () => ({
      x: 60 + rnd() * 300,
      y: 110 + rnd() * 290,
      r: 2.5 + rnd() * 4,
    }));
  }, []);

  const fmtDate = config.date.toLocaleDateString("en-US", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

  const figureSize = 330;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <defs>
        <clipPath id="zp-clip-night">
          <rect x={0} y={0} width={SPLIT_X} height={POSTER_H} />
        </clipPath>
        <clipPath id="zp-clip-day">
          <rect x={SPLIT_X} y={0} width={POSTER_W - SPLIT_X} height={POSTER_H} />
        </clipPath>
        <clipPath id="zp-clip-disc">
          <circle cx={CX} cy={CY} r={R_DISC} />
        </clipPath>
        <radialGradient id="zp-glow-night" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor={theme.night.discGlow} stopOpacity={0.85} />
          <stop offset="100%" stopColor={theme.night.discGlow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="zp-glow-day" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor={theme.day.discGlow} stopOpacity={0.85} />
          <stop offset="100%" stopColor={theme.day.discGlow} stopOpacity={0} />
        </radialGradient>
        <filter id="zp-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      {/* ── split ground ── */}
      <rect x={0} y={0} width={SPLIT_X} height={POSTER_H} fill={theme.night.bg} />
      <rect x={SPLIT_X} y={0} width={POSTER_W - SPLIT_X} height={POSTER_H} fill={theme.day.bg} />
      <Speckles half={theme.night} xMin={0} xMax={SPLIT_X} seed={7} dark />
      <Speckles half={theme.day} xMin={SPLIT_X} xMax={POSTER_W} seed={23} dark={!theme.split} />
      {theme.split && (
        <line x1={SPLIT_X} y1={0} x2={SPLIT_X} y2={POSTER_H} stroke={theme.accent} strokeWidth={0.6} opacity={0.35} />
      )}

      {config.chartLayout && config.chartLayout !== "circular" ? (
        <g transform="translate(156 304)">
          <RashiDiagram layout={config.chartLayout} title="Janma Rāśi" size={548}
            ascendantSignId={Math.floor(risingLongitude / 30) + 1} ink={theme.night.ink}
            paper={theme.night.bg} planets={bodies.map(body => ({
              name: body.name, sign_id: Math.floor(body.lon / 30) + 1, degree_in_sign: body.lon % 30,
            }))} />
        </g>
      ) : <>
      {/* ── inner sky disc (split with the ground) ── */}
      <g clipPath="url(#zp-clip-disc)">
        <rect x={0} y={0} width={SPLIT_X} height={POSTER_H} fill={theme.night.disc} />
        <rect x={SPLIT_X} y={0} width={POSTER_W - SPLIT_X} height={POSTER_H} fill={theme.day.disc} />
        <g clipPath="url(#zp-clip-night)">
          <circle cx={CX} cy={CY} r={R_DISC} fill="url(#zp-glow-night)" />
        </g>
        <g clipPath="url(#zp-clip-day)">
          <circle cx={CX} cy={CY} r={R_DISC} fill="url(#zp-glow-day)" />
        </g>
        {discStars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.sr} fill={theme.wheelInk} opacity={s.o * 0.8} />
        ))}
      </g>
      <circle cx={CX} cy={CY} r={R_DISC} fill="none" stroke={theme.bandLine} strokeWidth={1} opacity={0.75} />

      {/* ── aspect web ── */}
      {config.showAspectLines && (
        <g clipPath="url(#zp-clip-disc)">
          {aspects
            .filter((a) => a.closeness > 0.1)
            .slice(0, 16)
            .map((a, i) => {
              const pa = wheelBodies.find((b) => b.name === a.a)!;
              const pb = wheelBodies.find((b) => b.name === a.b)!;
              const p1 = pt(pa.lon, R_ASPECT);
              const p2 = pt(pb.lon, R_ASPECT);
              return (
                <line
                  key={i}
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={a.harmonious ? theme.accent : theme.wheelInk}
                  strokeWidth={a.type === "conjunction" ? 1.8 : a.harmonious ? 1.3 : 1}
                  strokeDasharray={a.harmonious ? undefined : "4 3.5"}
                  opacity={0.35 + 0.45 * a.closeness}
                />
              );
            })}
        </g>
      )}

      {/* ── planets ── */}
      {wheelBodies.map((b, i) => {
        const tickA = pt(b.lon, R_DISC);
        const tickB = pt(b.lon, R_DISC - 10);
        const g = pt(shown[i], R_GLYPH);
        return (
          <g key={b.name}>
            <line x1={tickA.x} y1={tickA.y} x2={tickB.x} y2={tickB.y} stroke={theme.wheelInk} strokeWidth={1.1} opacity={0.85} />
            {PLANET_PATHS[b.name]
              ? <Glyph path={PLANET_PATHS[b.name]} x={g.x} y={g.y} size={18} color={theme.wheelInk} />
              : <text x={g.x} y={g.y} textAnchor="middle" dominantBaseline="central" fill={theme.wheelInk}
                  fontSize="15">{b.name === "Rahu" ? "☊" : "☋"}</text>}
          </g>
        );
      })}

      {/* ascendant horizon marker */}
      {config.anchorRising && (
        <g>
          <line
            x1={pt(0, R_DISC).x} y1={pt(0, R_DISC).y}
            x2={pt(0, R_RING + 12).x} y2={pt(0, R_RING + 12).y}
            stroke={theme.accent} strokeWidth={1.4}
          />
          <text
            x={pt(0, R_RING + 26).x} y={pt(0, R_RING + 26).y + 4}
            textAnchor="middle" fontSize={11} fontFamily="'Space Mono', monospace"
            fill={theme.accent} letterSpacing="0.1em"
          >
            AC
          </text>
        </g>
      )}

      {/* ── zodiac band ── */}
      <circle
        cx={CX} cy={CY} r={bandMid}
        fill="none" stroke={theme.band} strokeWidth={R_OUT - R_IN}
      />
      <circle cx={CX} cy={CY} r={R_OUT} fill="none" stroke={theme.bandLine} strokeWidth={1.2} opacity={0.9} />
      <circle cx={CX} cy={CY} r={R_IN} fill="none" stroke={theme.bandLine} strokeWidth={0.9} opacity={0.7} />
      <circle cx={CX} cy={CY} r={R_RING} fill="none" stroke={theme.bandLine} strokeWidth={0.6} opacity={0.5} />
      {ZODIAC_ORDER.map((sign, i) => {
        const d0 = drawLon(i * 30);
        const s1 = pt(d0, R_IN);
        const s2 = pt(d0, R_OUT);
        return (
          <line key={sign} x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke={theme.bandLine} strokeWidth={0.8} opacity={0.65} />
        );
      })}
      {signArcs.map((a) => (
        <g key={a.id}>
          <path id={a.id} d={a.d} fill="none" />
          <text
            fontSize={13.5}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.32em"
            fill={theme.bandInk}
          >
            <textPath href={`#${a.id}`} startOffset="50%" textAnchor="middle">
              {a.sign.toUpperCase()}
            </textPath>
          </text>
        </g>
      ))}
      {/* degree ticks */}
      {config.showDegreeTicks &&
        Array.from({ length: 72 }, (_, i) => i * 5).map((deg) => {
          const long = deg % 30 === 0;
          const d = drawLon(deg);
          const p1 = pt(d, R_IN);
          const p2 = pt(d, R_IN - (long ? 8 : deg % 10 === 0 ? 5.5 : 3));
          return (
            <line key={deg} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={theme.bandLine} strokeWidth={long ? 1 : 0.6} opacity={0.55} />
          );
        })}

      </>}

      {/* ── constellation figure ── */}
      {config.showFigure && (
        <g>
          {figureSparkles.map((s, i) => (
            <Sparkle key={i} cx={s.x} cy={s.y} r={s.r} color={theme.accent} />
          ))}
          <g
            transform={`translate(36, 96) scale(${figureSize / LINEART_VIEWBOX})`}
            color={theme.accent}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.95}
            dangerouslySetInnerHTML={{ __html: figureMarkup }}
          />
        </g>
      )}

      {/* ── bottom-left: sign glyph, date, place ── */}
      <g>
        <Glyph
          path={zodiacSymbolPaths[figureId] ?? zodiacSymbolPaths.aries}
          x={205} y={946} size={78} color={theme.accent} strokeWidth={1.7}
        />
        <Sparkle cx={258} cy={922} r={5} color={theme.night.ink} />
        <text
          x={205} y={1043}
          textAnchor="middle"
          fontSize={30}
          fontFamily="'Cormorant Garamond', serif"
          fill={theme.night.ink}
        >
          {fmtDate}
        </text>
        <text
          x={205} y={1078}
          textAnchor="middle"
          fontSize={15}
          fontFamily="'Cormorant Garamond', serif"
          letterSpacing="0.22em"
          fill={theme.night.ink}
          opacity={0.85}
        >
          {config.place.toUpperCase()}
        </text>
      </g>

      {/* ── vertical name on the day side ── */}
      <text
        transform={`translate(${POSTER_W - 62}, 940) rotate(-90)`}
        fontSize={font.size}
        fontFamily={font.css}
        fontStyle={font.italic ? "italic" : undefined}
        fill={theme.day.ink}
      >
        {config.name}
      </text>

      {/* ── big three, top right ── */}
      {config.showBigThree && (
        <g textAnchor="end" fontFamily="'Space Mono', monospace" fontSize={10.5} fill={theme.day.inkMuted}>
          <text x={POSTER_W - 46} y={62} letterSpacing="0.28em">
            SUN {sunSign.name.toUpperCase()}
          </text>
          <text x={POSTER_W - 46} y={84} letterSpacing="0.28em">
            MOON {moonSign.name.toUpperCase()}
          </text>
          <text x={POSTER_W - 46} y={106} letterSpacing="0.28em">
            RISING {risingSign.name.toUpperCase()}
          </text>
        </g>
      )}

      {theme.grain > 0 && (
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill="#808080"
          filter="url(#zp-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}
      <Vignette id="zp-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.34} />
    </svg>
  );
});

export default ZodiacPoster;
