import { forwardRef, useMemo } from "react";
import { moonPhase, eclipticLongitudes } from "@/lib/birthsky/astro";
import { siderealLongitude, signFromLon, moonPhaseName, glyphText } from "@/lib/birthsky/zodiac";
import {
  THEMES,
  TITLE_FONTS,
  type TitleFontId,
  type PosterTheme,
} from "@/lib/birthsky/themes";
import { CornerFlourish, Vignette, RuleFlourish, Sparkle } from "@/components/posters/ornaments";

export interface Milestone {
  id: string;
  date: string; // yyyy-mm-dd
  label: string;
}

export interface OurStoryConfig {
  title: string;
  couple: string;
  footer: string;
  themeId: string;
  font: TitleFontId;
  milestones: Milestone[];
  showMoon: boolean;
  showSigns: boolean;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

/** A small real moon-phase disc, illuminated fraction f, waxing right by convention. */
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
  const rx = r * Math.abs(2 * fraction - 1);
  const litRight = waxing;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={theme.sky ?? theme.bg} stroke={theme.textMuted} strokeWidth={0.8} />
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

interface OurStoryPosterProps {
  config: OurStoryConfig;
  className?: string;
}

const OurStoryPoster = forwardRef<SVGSVGElement, OurStoryPosterProps>(function OurStoryPoster(
  { config, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];

  const nodes = useMemo(() => {
    return config.milestones
      .filter((m) => m.date && m.label.trim())
      .map((m) => {
        // noon UTC of the calendar day — the sky reads the same at poster scale
        const [y, mo, d] = m.date.split("-").map(Number);
        const date = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, 12, 0));
        const ph = moonPhase(date);
        const lons = eclipticLongitudes(date);
        const sun = lons.find((b) => b.name === "Sun")!;
        const moon = lons.find((b) => b.name === "Moon")!;
        return {
          label: m.label.trim(),
          dateLine: date
            .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
            .toUpperCase(),
          fraction: ph.fraction,
          waxing: ph.waxing,
          phaseName: moonPhaseName(ph.fraction, ph.waxing),
          sunSign: signFromLon(siderealLongitude(sun.lon, date)),
          moonSign: signFromLon(siderealLongitude(moon.lon, date)),
        };
      });
  }, [config.milestones]);

  const cx = 450;
  const yStart = 322;
  const yEnd = 1052;
  const n = nodes.length;
  const gap = n > 1 ? (yEnd - yStart) / (n - 1) : 0;
  const spineTop = n > 0 ? yStart : 0;
  const spineBot = n > 0 ? yStart + gap * (n - 1) : 0;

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
          <linearGradient id="os-bg" x1="0" y1="0" x2="0" y2="1">
            {theme.bgGradient.map((c, i) => (
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        <filter id="os-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      {/* page */}
      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? "url(#os-bg)" : theme.bg} />

      {/* scattered faint stars for atmosphere */}
      <g fill={theme.star} opacity={0.5}>
        {[
          [70, 150, 1.1], [820, 120, 1.4], [140, 500, 1], [760, 640, 1.2],
          [60, 820, 1.3], [840, 900, 1], [120, 1080, 1.1], [800, 1120, 1.3],
          [40, 340, 0.9], [860, 420, 1.1],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>

      {/* header */}
      <g textAnchor="middle">
        <text
          x={cx}
          y={110}
          fill={theme.textMuted}
          fontSize={13}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.42em"
        >
          WRITTEN IN THE STARS
        </text>
        <RuleFlourish cx={cx} cy={138} width={150} color={theme.ornament} />
        <text
          x={cx}
          y={210}
          fill={theme.text}
          fontSize={font.size + 8}
          fontFamily={font.css}
          fontStyle={font.italic ? "italic" : undefined}
        >
          {config.title}
        </text>
        {config.couple && (
          <text
            x={cx}
            y={252}
            fill={theme.accent}
            fontSize={17}
            fontFamily="'Space Mono', monospace"
            letterSpacing="0.34em"
          >
            {config.couple.toUpperCase()}
          </text>
        )}
      </g>

      {/* timeline spine */}
      {n > 0 && (
        <line
          x1={cx}
          y1={spineTop}
          x2={cx}
          y2={spineBot}
          stroke={theme.horizonRing}
          strokeWidth={1.1}
          opacity={0.7}
        />
      )}

      {/* milestone nodes */}
      {nodes.map((nd, i) => {
        const y = yStart + gap * i;
        const left = i % 2 === 0;
        const anchorX = left ? cx - 70 : cx + 70;
        const textAnchor = left ? "end" : "start";
        const nodeR = 13;
        return (
          <g key={i}>
            {/* connector */}
            <line
              x1={left ? cx - nodeR : cx + nodeR}
              y1={y}
              x2={left ? cx - 58 : cx + 58}
              y2={y}
              stroke={theme.textMuted}
              strokeWidth={0.8}
              opacity={0.6}
            />
            {/* node = the real moon that day */}
            {config.showMoon ? (
              <>
                <circle cx={cx} cy={y} r={nodeR + 4} fill="none" stroke={theme.graticule} strokeWidth={0.7} />
                <MoonIcon x={cx} y={y} r={nodeR} fraction={nd.fraction} waxing={nd.waxing} theme={theme} />
              </>
            ) : (
              <>
                <circle cx={cx} cy={y} r={nodeR} fill={theme.bg} stroke={theme.accent} strokeWidth={1.2} />
                <Sparkle cx={cx} cy={y} r={6} color={theme.accent} />
              </>
            )}

            {/* card text */}
            <text
              x={anchorX}
              y={y - 16}
              fill={theme.accent}
              fontSize={12}
              fontFamily="'Space Mono', monospace"
              letterSpacing="0.22em"
              textAnchor={textAnchor}
            >
              {nd.dateLine}
            </text>
            <text
              x={anchorX}
              y={y + 8}
              fill={theme.text}
              fontSize={24}
              fontFamily="'Cormorant Garamond', serif"
              fontStyle="italic"
              textAnchor={textAnchor}
            >
              {nd.label}
            </text>
            {config.showSigns && (
              <text
                x={anchorX}
                y={y + 30}
                fill={theme.textMuted}
                fontSize={11}
                fontFamily="'Space Mono', monospace"
                letterSpacing="0.14em"
                textAnchor={textAnchor}
              >
                {nd.phaseName} · {glyphText(nd.moonSign)} MOON IN {nd.moonSign.name.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}

      {/* footer */}
      {config.footer && (
        <g textAnchor="middle">
          <RuleFlourish cx={cx} cy={1112} width={110} color={theme.ornament} />
          <text
            x={cx}
            y={1148}
            fill={theme.textMuted}
            fontSize={14}
            fontFamily="'Cormorant Garamond', serif"
            fontStyle="italic"
            letterSpacing="0.05em"
          >
            {config.footer}
          </text>
        </g>
      )}

      {/* frame hairlines */}
      <rect x={18} y={18} width={POSTER_W - 36} height={POSTER_H - 36} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
      {theme.doubleBorder && (
        <rect x={28} y={28} width={POSTER_W - 56} height={POSTER_H - 56} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />

      {/* grain + vignette */}
      {theme.grain > 0 && (
        <rect
          width={POSTER_W}
          height={POSTER_H}
          fill="#808080"
          filter="url(#os-grain)"
          opacity={theme.grain}
          style={{ mixBlendMode: "overlay" }}
        />
      )}
      <Vignette id="os-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.38} />
    </svg>
  );
});

export default OurStoryPoster;
