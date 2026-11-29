import { forwardRef, useMemo } from "react";
import { formatCoords } from "@/lib/birthsky/astro";
import {
  THEMES,
  TITLE_FONTS,
  type FrameId,
  type TitleFontId,
} from "@/lib/birthsky/themes";
import {
  birthMoon,
  MARIA,
  CRATERS,
  mix,
  luminance,
} from "@/lib/moonposter/moon";
import { Sparkle, CornerFlourish, Vignette, RuleFlourish } from "@/components/posters/ornaments";
import { formatDatePoster, formatTimePoster, type DateValue, type TimeValue } from "@/lib/birthsky/dateTime";

export interface MoonConfig {
  date: Date;
  lat: number;
  lon: number;
  locationLabel: string;
  title: string;
  names: string;
  themeId: string;
  frame: FrameId;
  font: TitleFontId;
  showMaria: boolean;
  showCraters: boolean;
  showEarthshine: boolean;
  showStars: boolean;
  showSign: boolean;
  showTithi: boolean;
  showPhaseStrip: boolean;
  showMeaning: boolean;
  birthDate?: DateValue;
  birthTime?: TimeValue;
  dateDisplay?: string;
  timeDisplay?: string;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

/** The illuminated region of a Moon of radius R as an SVG path (terminator). */
function litPath(cx: number, cy: number, R: number, fraction: number, waxing: boolean): string {
  const rx = R * Math.abs(2 * fraction - 1);
  const litRight = waxing; // northern-hemisphere convention
  const outerSweep = litRight ? 1 : 0;
  const innerSweep = fraction > 0.5 ? (litRight ? 1 : 0) : litRight ? 0 : 1;
  return `M${cx},${cy - R} A${R},${R} 0 0 ${outerSweep} ${cx},${cy + R} A${rx.toFixed(2)},${R} 0 0 ${innerSweep} ${cx},${cy - R} Z`;
}

/** Greedy word-wrap into at most `maxLines` lines of ~`max` chars. */
function wrap(text: string, max: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
    if (lines.length === maxLines - 1) {
      // pour the rest into the final line
      const rest = words.slice(words.indexOf(w) + 1);
      cur = [cur, ...rest].join(" ");
      break;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

interface MoonPosterProps {
  config: MoonConfig;
  className?: string;
}

const MoonPoster = forwardRef<SVGSVGElement, MoonPosterProps>(function MoonPoster(
  { config, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];
  const moon = useMemo(() => birthMoon(config.date), [config.date]);

  // moon geometry per frame
  const cx = 450;
  const cy = config.frame === "arch" ? 470 : 425;
  const R = config.frame === "full" ? 300 : config.frame === "arch" ? 265 : 285;

  // ── palette derived from the theme so every aesthetic works ──────────────
  const darkGround = luminance(theme.bg) < 0.42;
  const disc = theme.star;
  const discCenter = darkGround ? mix(disc, "#ffffff", 0.05) : mix(disc, "#ffffff", 0.0);
  const limbColor = mix(disc, theme.vignette, darkGround ? 0.6 : 0.42);
  const mariaBase = mix(disc, theme.vignette, darkGround ? 0.52 : 0.4);
  const craterShadow = mix(disc, theme.vignette, darkGround ? 0.4 : 0.32);
  const craterRim = darkGround ? mix(disc, "#ffffff", 0.12) : mix(disc, theme.vignette, 0.18);
  // the unlit portion recedes toward the page, a touch darker than the ground
  const shadowColor = mix(theme.bg, theme.vignette, 0.55);

  const dateLine = (
    config.dateDisplay ||
    (config.birthDate ? formatDatePoster(config.birthDate) : formatDatePoster(config.date))
  ).toUpperCase();

  const timeLine =
    config.timeDisplay ||
    (config.birthTime ? formatTimePoster(config.birthTime) : formatTimePoster(config.date));

  const coordLine = formatCoords(config.lat, config.lon);

  // deterministic sparse star field around the disc
  const stars = useMemo(() => {
    if (!config.showStars) return [];
    const pts: { x: number; y: number; r: number; bright: boolean }[] = [];
    let seed = 20260714;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 90; i++) {
      const x = 40 + rnd() * (POSTER_W - 80);
      const y = 60 + rnd() * 720;
      if (Math.hypot(x - cx, y - cy) < R + 34) continue; // keep clear of the disc
      pts.push({ x, y, r: 0.5 + rnd() * 1.5, bright: rnd() > 0.9 });
    }
    return pts;
  }, [config.showStars, cx, cy, R]);

  // MoonFace: the engraved near-side surface, drawn in disc-local units.
  const MoonFace = (
    <>
      <circle cx={cx} cy={cy} r={R} fill={`url(#moon-disc)`} />
      {config.showMaria &&
        MARIA.map((m, i) => (
          <ellipse
            key={`m${i}`}
            cx={cx + m.x * R}
            cy={cy + m.y * R}
            rx={m.rx * R}
            ry={m.ry * R}
            fill={mariaBase}
            opacity={0.34 + m.depth * 0.28}
            transform={`rotate(${m.rot} ${cx + m.x * R} ${cy + m.y * R})`}
            filter="url(#mare-soft)"
          />
        ))}
      {config.showCraters &&
        CRATERS.map((c, i) => {
          const ccx = cx + c.x * R;
          const ccy = cy + c.y * R;
          const cr = c.r * R;
          return (
            <g key={`c${i}`}>
              {c.rays && (
                <circle cx={ccx} cy={ccy} r={cr * 3.4} fill={craterRim} opacity={0.12} filter="url(#mare-soft)" />
              )}
              <circle cx={ccx} cy={ccy} r={cr} fill={craterShadow} opacity={0.7} />
              <circle cx={ccx} cy={ccy} r={cr} fill="none" stroke={craterRim} strokeWidth={0.8} opacity={0.6} />
            </g>
          );
        })}
      {/* limb darkening — reads as a sphere, not a coin */}
      <circle cx={cx} cy={cy} r={R} fill="url(#moon-limb)" />
    </>
  );

  // phase strip: the full lunation with the birth phase circled
  const stripY = 748;
  const stripPhases = useMemo(() => {
    const out: { fraction: number; waxing: boolean }[] = [];
    for (let i = 0; i < 8; i++) {
      const c = i / 8;
      out.push({ fraction: (1 - Math.cos(2 * Math.PI * c)) / 2, waxing: c < 0.5 });
    }
    return out;
  }, []);

  const meaningLines = config.showMeaning ? wrap(moon.meaning, 52, 2) : [];

  // text block anchor
  const textTop = config.showPhaseStrip ? 812 : 792;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id="moon-disc" cx="42%" cy="38%" r="72%">
          <stop offset="0%" stopColor={discCenter} />
          <stop offset="72%" stopColor={disc} />
          <stop offset="100%" stopColor={mix(disc, limbColor, 0.6)} />
        </radialGradient>
        <radialGradient id="moon-limb" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor={limbColor} stopOpacity="0" />
          <stop offset="100%" stopColor={limbColor} stopOpacity={darkGround ? 0.85 : 0.55} />
        </radialGradient>
        {theme.bgGradient && (
          <linearGradient id="moon-bg" x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        {theme.skyGradient && (
          <radialGradient id="moon-sky" cx="50%" cy="34%" r="80%">
            <stop offset="0%" stopColor={theme.skyGradient[0]} />
            <stop offset="100%" stopColor={theme.skyGradient[1]} />
          </radialGradient>
        )}
        <filter id="mare-soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={R * 0.018} />
        </filter>
        <filter id="term-soft">
          <feGaussianBlur stdDeviation={R * 0.012} />
        </filter>
        <filter id="poster-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
        <clipPath id="moon-clip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <mask id="moon-lit">
          <rect x={cx - R} y={cy - R} width={R * 2} height={R * 2} fill="black" />
          <path d={litPath(cx, cy, R, moon.fraction, moon.waxing)} fill="white" filter="url(#term-soft)" />
        </mask>
        {config.frame === "arch" && (
          <clipPath id="arch-clip">
            <path d="M150,900 L150,470 A300,300 0 0 1 750,470 L750,900 Z" />
          </clipPath>
        )}
        <linearGradient id="text-scrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.bg} stopOpacity="0" />
          <stop offset="60%" stopColor={theme.bg} stopOpacity="0.75" />
          <stop offset="100%" stopColor={theme.bg} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* page */}
      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? "url(#moon-bg)" : theme.bg} />

      {/* optional field behind the moon (arch window / full bleed) */}
      {config.frame === "arch" && (
        <g clipPath="url(#arch-clip)">
          <rect width={POSTER_W} height={POSTER_H} fill={theme.skyGradient ? "url(#moon-sky)" : theme.sky ?? theme.bg} />
        </g>
      )}
      {config.frame === "full" && theme.skyGradient && (
        <rect width={POSTER_W} height={880} fill="url(#moon-sky)" opacity={0.7} />
      )}

      {/* star field */}
      {stars.length > 0 && (
        <g fill={theme.star}>
          {stars.map((s, i) =>
            s.bright ? (
              <Sparkle key={i} cx={s.x} cy={s.y} r={s.r * 2.4} color={theme.star} opacity={0.9} />
            ) : (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={0.5} />
            )
          )}
        </g>
      )}

      {/* the Moon */}
      <g clipPath="url(#moon-clip)">
        {/* earthshine: the whole disc faintly, so the dark side is not a void */}
        {config.showEarthshine && <g opacity={0.14}>{MoonFace}</g>}
        {/* lit side */}
        <g mask="url(#moon-lit)">{MoonFace}</g>
      </g>
      {/* disc rim */}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={theme.horizonRing} strokeWidth={1.3} opacity={0.8} />
      {config.frame === "circle" && (
        <circle cx={cx} cy={cy} r={R + 12} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      {config.frame === "arch" && (
        <path d="M150,900 L150,470 A300,300 0 0 1 750,470 L750,900 Z" fill="none" stroke={theme.horizonRing} strokeWidth={1.4} />
      )}

      {/* dedication eyebrow */}
      {config.title && (
        <text
          x={450}
          y={128}
          textAnchor="middle"
          fill={theme.textMuted}
          fontSize={14}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.34em"
        >
          {config.title.toUpperCase()}
        </text>
      )}

      {/* phase strip */}
      {config.showPhaseStrip && (
        <g>
          {stripPhases.map((p, i) => {
            const n = stripPhases.length;
            const spacing = 74;
            const sx = 450 + (i - (n - 1) / 2) * spacing;
            const rr = 15;
            const active = i === moon.phaseIndex;
            return (
              <g key={i}>
                <circle cx={sx} cy={stripY} r={rr} fill={mariaBase} opacity={0.5} />
                <path d={litPath(sx, stripY, rr, p.fraction, p.waxing)} fill={disc} opacity={0.92} />
                {active && (
                  <>
                    <circle cx={sx} cy={stripY} r={rr + 6} fill="none" stroke={theme.accent} strokeWidth={1.3} />
                    <path d={`M${sx},${stripY + rr + 9} l4,7 l-8,0 Z`} fill={theme.accent} />
                  </>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* full-bleed scrim under text */}
      {config.frame === "full" && (
        <rect x={0} y={textTop - 150} width={POSTER_W} height={POSTER_H} fill="url(#text-scrim)" />
      )}

      {/* text block */}
      <g textAnchor="middle">
        <RuleFlourish cx={450} cy={textTop - 26} width={130} color={theme.ornament} />

        {/* phase name — the hero line */}
        <text
          x={450}
          y={textTop + font.size * 0.72}
          fill={theme.text}
          fontSize={font.size}
          fontFamily={font.css}
          fontStyle={font.italic ? "italic" : undefined}
        >
          {moon.phaseName}
        </text>

        {/* name / dedication */}
        {config.names && (
          <text
            x={450}
            y={textTop + font.size * 0.72 + 40}
            fill={theme.accent}
            fontSize={16}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.36em"
          >
            {config.names.toUpperCase()}
          </text>
        )}

        {/* moon-in-sign + illumination */}
        {config.showSign && (
          <text
            x={450}
            y={textTop + font.size * 0.72 + 74}
            fill={theme.textMuted}
            fontSize={13}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.26em"
          >
            {`MOON IN ${moon.sign.toUpperCase()} ${moon.signGlyph}  ·  ${moon.illumPct}% LIT  ·  ${
              moon.waxing ? "WAXING" : "WANING"
            }`}
          </text>
        )}

        {/* tithi */}
        {config.showTithi && (
          <text
            x={450}
            y={textTop + font.size * 0.72 + 98}
            fill={theme.textMuted}
            fontSize={12}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.26em"
          >
            {`${moon.paksha.toUpperCase()} PAKSHA  ·  ${moon.tithi.toUpperCase()}  ·  DAY ${moon.ageDays}`}
          </text>
        )}

        {/* location + timestamp */}
        <text
          x={450}
          y={textTop + font.size * 0.72 + (config.showTithi ? 128 : 104)}
          fill={theme.textMuted}
          fontSize={12.5}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.28em"
        >
          {config.locationLabel.toUpperCase()}
        </text>
        <text
          x={450}
          y={textTop + font.size * 0.72 + (config.showTithi ? 152 : 128)}
          fill={theme.textMuted}
          fontSize={12.5}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.26em"
        >
          {dateLine} · {timeLine} · {coordLine}
        </text>

        {/* meaning */}
        {meaningLines.map((ln, i) => (
          <text
            key={i}
            x={450}
            y={textTop + font.size * 0.72 + (config.showTithi ? 192 : 168) + i * 26}
            fill={theme.textMuted}
            fontSize={16}
            fontFamily="'Cormorant Garamond', serif"
            fontStyle="italic"
            opacity={0.9}
          >
            {ln}
          </text>
        ))}
      </g>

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
          filter="url(#poster-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}

      {/* edge vignette */}
      <Vignette id="moon-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.4} />
    </svg>
  );
});

export default MoonPoster;
