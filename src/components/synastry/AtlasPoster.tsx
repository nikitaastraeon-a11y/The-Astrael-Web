import { forwardRef, useMemo } from "react";
import { solarSystemBodies, eclipticCurvePoints } from "@/lib/birthsky/astro";
import {
  computeAtlasWindow,
  projectAtlas,
  projectAtlasPolyline,
  equatorCurvePoints,
  angularSeparation,
  romanDateLine,
  type AtlasWindow,
} from "@/lib/birthsky/atlas";
import { THEMES, TITLE_FONTS, type TitleFontId } from "@/lib/birthsky/themes";
import type { PersonInput } from "@/components/synastry/SynastryPoster";
import type { SkyData } from "@/components/birthsky/SkyPoster";
import { Sparkle, CornerFlourish, Vignette, RuleFlourish } from "@/components/posters/ornaments";

export interface AtlasPosterConfig {
  a: PersonInput;
  b: PersonInput;
  title: string;
  subtitle: string;
  themeId: string;
  font: TitleFontId;
  showConstellations: boolean;
  showConstNames: boolean;
  showGraticule: boolean;
  showEcliptic: boolean;
}

export const POSTER_W = 900;
export const POSTER_H = 1200;

const RECT_X = 72;
const RECT_Y = 246;
const RECT_W = POSTER_W - RECT_X * 2;
const RECT_H = 726;
const ASPECT = RECT_W / RECT_H;

function starRadius(mag: number): number {
  return Math.max(0.4, 3.2 * Math.pow(1.42, -mag));
}

/** The surveyor's-mark reticle used for each person's Sun position. */
function ReticleMark({ x, y, color }: { x: number; y: number; color: string }) {
  const r = 10;
  return (
    <g stroke={color} fill="none" strokeWidth={0.9}>
      <circle cx={x} cy={y} r={r} />
      <circle cx={x} cy={y} r={1.6} fill={color} stroke="none" />
      <line x1={x - r - 7} y1={y} x2={x - r - 1} y2={y} />
      <line x1={x + r + 1} y1={y} x2={x + r + 7} y2={y} />
      <line x1={x} y1={y - r - 7} x2={x} y2={y - r - 1} />
      <line x1={x} y1={y + r + 1} x2={x} y2={y + r + 7} />
    </g>
  );
}

interface AtlasPosterProps {
  config: AtlasPosterConfig;
  data: SkyData | null;
  className?: string;
}

const AtlasPoster = forwardRef<SVGSVGElement, AtlasPosterProps>(function AtlasPoster(
  { config, data, className },
  ref
) {
  const theme = THEMES.find((t) => t.id === config.themeId) ?? THEMES[0];
  const font = TITLE_FONTS.find((f) => f.id === config.font) ?? TITLE_FONTS[0];

  const sunA = useMemo(() => solarSystemBodies(config.a.date).find((b) => b.name === "Sun")!, [config.a.date]);
  const sunB = useMemo(() => solarSystemBodies(config.b.date).find((b) => b.name === "Sun")!, [config.b.date]);

  const win: AtlasWindow = useMemo(
    () => computeAtlasWindow([sunA, sunB], ASPECT),
    [sunA.ra, sunA.dec, sunB.ra, sunB.dec]
  );

  const separation = useMemo(
    () => angularSeparation(sunA.ra, sunA.dec, sunB.ra, sunB.dec),
    [sunA.ra, sunA.dec, sunB.ra, sunB.dec]
  );

  const proj = (ra: number, dec: number) => projectAtlas(ra, dec, win, RECT_W, RECT_H);

  const stars = useMemo(() => {
    if (!data) return [];
    const out: { x: number; y: number; r: number; o: number; mag: number }[] = [];
    const magCut = win.raSpan > 130 ? 4.6 : win.raSpan > 90 ? 5.1 : 5.6;
    for (const f of data.stars) {
      const [ra, dec] = f.geometry.coordinates;
      const mag = f.properties.mag;
      if (mag > magCut) continue;
      const p = proj(ra, dec);
      if (!p.inside) continue;
      out.push({ x: p.x, y: p.y, r: starRadius(mag), o: mag > 4.5 ? 0.6 : mag > 3.2 ? 0.8 : 1, mag });
    }
    return out;
  }, [data, win]);

  const constellations = useMemo(() => {
    if (!data || !config.showConstellations) return "";
    let d = "";
    for (const f of data.lines) {
      for (const line of f.geometry.coordinates) {
        d += projectAtlasPolyline(line, win, RECT_W, RECT_H);
      }
    }
    return d;
  }, [data, config.showConstellations, win]);

  const constNames = useMemo(() => {
    if (!data || !config.showConstNames) return [];
    const out: { x: number; y: number; label: string }[] = [];
    for (const f of data.names) {
      if (f.geometry.type !== "Point") continue;
      const [ra, dec] = f.geometry.coordinates;
      const p = proj(ra, dec);
      if (!p.inside) continue;
      out.push({ x: p.x, y: p.y, label: f.properties.en || f.properties.name || f.id });
    }
    return out;
  }, [data, config.showConstNames, win]);

  const graticule = useMemo(() => {
    if (!config.showGraticule) return "";
    let d = "";
    for (let dec = -80; dec <= 80; dec += 20) {
      const pts: [number, number][] = [];
      for (let ra = 0; ra <= 360; ra += 3) pts.push([ra, dec]);
      d += projectAtlasPolyline(pts, win, RECT_W, RECT_H);
    }
    for (let ra = 0; ra < 360; ra += 30) {
      const pts: [number, number][] = [];
      for (let dec = -85; dec <= 85; dec += 2) pts.push([ra, dec]);
      d += projectAtlasPolyline(pts, win, RECT_W, RECT_H);
    }
    return d;
  }, [config.showGraticule, win]);

  const eclipticPts = useMemo(() => eclipticCurvePoints(config.a.date, 2), [config.a.date]);
  const eclipticPath = useMemo(
    () => (config.showEcliptic ? projectAtlasPolyline(eclipticPts, win, RECT_W, RECT_H) : ""),
    [config.showEcliptic, eclipticPts, win]
  );
  const equatorPath = useMemo(
    () => (config.showEcliptic ? projectAtlasPolyline(equatorCurvePoints(3), win, RECT_W, RECT_H) : ""),
    [config.showEcliptic, win]
  );

  // label positions found by walking the real curves to a spot near the
  // plate's right edge, clear of the frame, instead of a fixed corner
  const eclipticLabelPos = useMemo(() => {
    const targetRa = win.raCenter + win.raSpan * 0.36;
    let best = eclipticPts[0];
    let bestDelta = Infinity;
    for (const [ra, dec] of eclipticPts) {
      let off = ((ra - targetRa + 540) % 360) - 180;
      if (Math.abs(off) < bestDelta) {
        bestDelta = Math.abs(off);
        best = [ra, dec];
      }
    }
    const p = projectAtlas(best[0], best[1], win, RECT_W, RECT_H);
    // nudge further from the line, away from the plate centre, so it never
    // sits on top of the equator label even when the two curves cross nearby
    const away = p.y < RECT_H / 2 ? -16 : 16;
    return { x: p.x, y: p.y + away };
  }, [eclipticPts, win]);
  const equatorLabelPos = useMemo(() => {
    const p = projectAtlas(win.raCenter - win.raSpan * 0.36, 0, win, RECT_W, RECT_H);
    return { x: p.x, y: p.y - 10 };
  }, [win]);

  // RA/Dec tick labels along the plate edges
  const raTicks = useMemo(() => {
    const out: { x: number; label: string }[] = [];
    for (let ra = 0; ra < 360; ra += 30) {
      const p = proj(ra, win.decCenter);
      if (p.x < 4 || p.x > RECT_W - 4) continue;
      out.push({ x: p.x, label: `${ra}°` });
    }
    return out;
  }, [win]);
  const decTicks = useMemo(() => {
    const out: { y: number; label: string }[] = [];
    for (let dec = -80; dec <= 80; dec += 20) {
      const p = proj(win.raCenter, dec);
      if (p.y < 4 || p.y > RECT_H - 4) continue;
      out.push({ y: p.y, label: dec === 0 ? "0°" : dec > 0 ? `+${dec}°` : `${dec}°` });
    }
    return out;
  }, [win]);

  const pA = proj(sunA.ra, sunA.dec);
  const pB = proj(sunB.ra, sunB.dec);

  const clipId = "atlas-clip";
  const skyFillId = "atlas-sky-fill";
  const bgFillId = "atlas-bg-fill";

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
          <rect x={0} y={0} width={RECT_W} height={RECT_H} />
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
              <stop key={i} offset={`${(i / (theme.bgGradient!.length - 1)) * 100}%`} stopColor={c} />
            ))}
          </linearGradient>
        )}
        <filter id="atlas-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.9" />
          </feComponentTransfer>
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      <rect width={POSTER_W} height={POSTER_H} fill={theme.bgGradient ? `url(#${bgFillId})` : theme.bg} />

      {/* title block */}
      <g textAnchor="middle">
        <text x={450} y={78} fill={theme.textMuted} fontSize={12} fontFamily="'Space Mono', monospace" letterSpacing="0.42em">
          COELUM STELLATUM
        </text>
        <RuleFlourish cx={450} cy={102} width={120} color={theme.ornament} />
        {config.title && (
          <text
            x={450}
            y={150 + font.size * 0.22}
            fill={theme.text}
            fontSize={Math.min(font.size, 46)}
            fontFamily={font.css}
            fontStyle={font.italic ? "italic" : undefined}
          >
            {config.title}
          </text>
        )}
        {config.subtitle && (
          <text x={450} y={206} fill={theme.textMuted} fontSize={11.5} fontFamily="'Space Mono', monospace" letterSpacing="0.3em">
            {config.subtitle.toUpperCase()}
          </text>
        )}
      </g>

      {/* the plate */}
      <g transform={`translate(${RECT_X},${RECT_Y})`}>
        <g clipPath={`url(#${clipId})`}>
          <rect width={RECT_W} height={RECT_H} fill={theme.skyGradient ? `url(#${skyFillId})` : theme.sky ?? theme.bg} />

          {graticule && (
            <path
              d={graticule}
              fill="none"
              stroke={theme.graticule}
              strokeWidth={0.6}
              strokeDasharray={theme.dashedGrid ? "3 4" : undefined}
            />
          )}

          {equatorPath && (
            <path d={equatorPath} fill="none" stroke={theme.textMuted} strokeWidth={0.8} opacity={0.55} />
          )}
          {eclipticPath && (
            <path d={eclipticPath} fill="none" stroke={theme.accent} strokeWidth={0.9} strokeDasharray="1 4" opacity={0.85} />
          )}

          {constellations && (
            <path
              d={constellations}
              fill="none"
              stroke={theme.constellation}
              strokeWidth={theme.constellationWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          <g fill={theme.star}>
            {stars.filter((s) => s.mag >= 2).map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
            ))}
            {stars.filter((s) => s.mag < 2).map((s, i) => (
              <Sparkle key={`sp${i}`} cx={s.x} cy={s.y} r={s.r * 2.1} color={theme.star} />
            ))}
          </g>

          {constNames.map((n, i) => (
            <text
              key={i}
              x={n.x}
              y={n.y}
              fill={theme.accent}
              fontSize={12.5}
              fontFamily="'Cormorant Garamond', serif"
              fontStyle="italic"
              textAnchor="middle"
              opacity={0.85}
            >
              {n.label}
            </text>
          ))}

          {/* the synastry link */}
          <line x1={pA.x} y1={pA.y} x2={pB.x} y2={pB.y} stroke={theme.accent} strokeWidth={1} strokeDasharray="1 3.5" opacity={0.75} />

          <ReticleMark x={pA.x} y={pA.y} color={theme.text} />
          <ReticleMark x={pB.x} y={pB.y} color={theme.text} />
        </g>

        {/* names above/below their own mark (never left/right) so the two
            labels stay clear of each other even when the marks sit close */}
        <text x={pA.x} y={pA.y - 18} fill={theme.text} fontSize={17} fontFamily="'Cormorant Garamond', serif" fontStyle="italic" textAnchor="middle">
          {config.a.name}
        </text>
        <text x={pB.x} y={pB.y + 30} fill={theme.text} fontSize={17} fontFamily="'Cormorant Garamond', serif" fontStyle="italic" textAnchor="middle">
          {config.b.name}
        </text>

        {/* the Sun-to-Sun separation, as a fixed corner caption so it never
            collides with the marks or names regardless of how close they sit */}
        <text
          x={14}
          y={RECT_H - 14}
          fill={theme.accent}
          fontSize={9.5}
          fontFamily="'Space Mono', monospace"
          letterSpacing="0.08em"
        >
          {separation.toFixed(1)}° BETWEEN THE TWO SUNS
        </text>

        {/* plate border + tick labels */}
        <rect x={0} y={0} width={RECT_W} height={RECT_H} fill="none" stroke={theme.horizonRing} strokeWidth={1.2} />
        {theme.doubleBorder && (
          <rect x={-8} y={-8} width={RECT_W + 16} height={RECT_H + 16} fill="none" stroke={theme.graticule} strokeWidth={0.7} />
        )}
        {raTicks.map((t, i) => (
          <text key={i} x={t.x} y={-11} fill={theme.textMuted} fontSize={10} fontFamily="'Space Mono', monospace" textAnchor="middle">
            {t.label}
          </text>
        ))}
        {decTicks.map((t, i) => (
          <text key={i} x={-14} y={t.y + 3.5} fill={theme.textMuted} fontSize={10} fontFamily="'Space Mono', monospace" textAnchor="end">
            {t.label}
          </text>
        ))}
        {config.showEcliptic && (
          <>
            <rect x={eclipticLabelPos.x - 34} y={eclipticLabelPos.y - 13} width={68} height={16} fill={theme.sky ?? theme.bg} opacity={0.78} />
            <text
              x={eclipticLabelPos.x}
              y={eclipticLabelPos.y}
              fill={theme.accent}
              fontSize={11.5}
              fontFamily="'Cormorant Garamond', serif"
              fontStyle="italic"
              textAnchor="middle"
              opacity={0.95}
            >
              Ecliptica
            </text>
            <rect x={equatorLabelPos.x - 32} y={equatorLabelPos.y - 11} width={64} height={14} fill={theme.sky ?? theme.bg} opacity={0.78} />
            <text
              x={equatorLabelPos.x}
              y={equatorLabelPos.y}
              fill={theme.textMuted}
              fontSize={10.5}
              fontFamily="'Cormorant Garamond', serif"
              fontStyle="italic"
              textAnchor="middle"
              opacity={0.85}
            >
              Aequator
            </text>
          </>
        )}
      </g>

      {/* the cartouche */}
      <g textAnchor="middle">
        <rect x={260} y={1008} width={380} height={94} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
        <rect x={266} y={1014} width={368} height={82} fill="none" stroke={theme.graticule} strokeWidth={0.6} />
        <text x={450} y={1046} fill={theme.text} fontSize={22} fontFamily="'Cormorant Garamond', serif" fontStyle="italic">
          {config.a.name} &amp; {config.b.name}
        </text>
        <text x={450} y={1070} fill={theme.textMuted} fontSize={10} fontFamily="'Space Mono', monospace" letterSpacing="0.1em">
          {config.a.place.toUpperCase()} — {config.b.place.toUpperCase()}
        </text>
        <text x={450} y={1089} fill={theme.textMuted} fontSize={9} fontFamily="'Space Mono', monospace" letterSpacing="0.06em">
          {romanDateLine(config.a.date)} &nbsp;—&nbsp; {romanDateLine(config.b.date)}
        </text>
      </g>

      {/* frame hairlines */}
      <rect x={18} y={18} width={POSTER_W - 36} height={POSTER_H - 36} fill="none" stroke={theme.horizonRing} strokeWidth={1} />
      {theme.doubleBorder && (
        <rect x={28} y={28} width={POSTER_W - 56} height={POSTER_H - 56} fill="none" stroke={theme.graticule} strokeWidth={0.8} />
      )}
      <CornerFlourish x={18} y={18} w={POSTER_W - 36} h={POSTER_H - 36} inset={10} color={theme.ornament} />

      {theme.grain > 0 && (
        <rect width={POSTER_W} height={POSTER_H} fill="#808080" filter="url(#atlas-grain)" opacity={theme.grain} style={{ mixBlendMode: "overlay" }} />
      )}
      <Vignette id="atlas-vignette" w={POSTER_W} h={POSTER_H} color={theme.vignette} opacity={0.35} />
    </svg>
  );
});

export default AtlasPoster;
