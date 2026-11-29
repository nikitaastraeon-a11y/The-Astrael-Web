import { forwardRef, useId, useMemo } from "react";
import { ACG_THEMES, ANGLE_DASH, type OrientationId } from "@/lib/astroposter/themes";
import { WORLD_LAND_PATH, MAP_W, MAP_H, projectLonLat } from "@/lib/astroposter/worldland";
import { GLYPH } from "@/components/vedic/PlanetGlyph";
import type { ACGFeature, ACGNatalPosition } from "@/lib/astraeonApi";
import type { Verdict } from "@/lib/astroposter/cities";

export type MatStyle = "none" | "thin" | "medium" | "wide";
export type LegendMode = "off" | "bottom" | "left" | "right";

export interface PosterCity {
  name: string;
  lat: number;
  lon: number;
  verdict: Verdict;
}

export interface AcgPosterConfig {
  themeId: string;
  orientation: OrientationId;
  aspect: number; // page width / height
  // map layers
  showLand: boolean;
  showGraticule: boolean;
  showGlow: boolean;
  showLines: boolean;
  lineWeight: number;
  onlyPlanets?: string[];
  // framing
  matStyle: MatStyle;
  frameRule: boolean;
  // text (empty string = hidden)
  title: string;
  name: string;
  birthLine: string;
  coordsLine: string;
  customLine: string;
  // planet legend
  legend: LegendMode;
  // cities
  cityVerdict: boolean;
  cityLabels: boolean;
}

// Internal coordinate resolution. Everything is laid out in these units and the
// SVG viewBox scales to the real paper size.
const VH_BASE = 1600;

const SIGN_ABBR: Record<string, string> = {
  Aries: "ARI", Taurus: "TAU", Gemini: "GEM", Cancer: "CAN", Leo: "LEO",
  Virgo: "VIR", Libra: "LIB", Scorpio: "SCO", Sagittarius: "SAG",
  Capricorn: "CAP", Aquarius: "AQU", Pisces: "PIS",
};

const VERDICT_COLOR: Record<Verdict, string> = {
  favorable: "#57a373",
  challenging: "#c05f47",
  neutral: "",
};

export interface AcgPosterProps {
  config: AcgPosterConfig;
  features: ACGFeature[];
  natal?: ACGNatalPosition[];
  cities?: PosterCity[];
  className?: string;
}

const MAT_FRAC: Record<MatStyle, number> = { none: 0, thin: 0.045, medium: 0.075, wide: 0.11 };

const AcgPoster = forwardRef<SVGSVGElement, AcgPosterProps>(
  ({ config, features, natal = [], cities = [], className }, ref) => {
    const theme = ACG_THEMES.find((t) => t.id === config.themeId) ?? ACG_THEMES[0];
    const uid = useId().replace(/[:]/g, "");
    const VH = VH_BASE;
    const VW = Math.round(VH * config.aspect);
    const S = Math.min(VW, VH);

    const serif = "'Cormorant Garamond', Georgia, serif";
    const mono = "'Space Mono', ui-monospace, monospace";

    // ── Region layout inside the mat ─────────────────────────────────────────
    const pad = Math.round(MAT_FRAC[config.matStyle] * S);
    const innerX = pad, innerY = pad;
    const innerW = VW - 2 * pad, innerH = VH - 2 * pad;

    const hasTitle = !!config.title.trim();
    const hasName = !!config.name.trim();
    const footerLines = [config.birthLine, config.coordsLine, config.customLine].filter((l) => l.trim());
    const legendPlanets = useMemo(() => {
      const order = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Rahu", "Ketu", "Uranus", "Neptune", "Pluto"];
      const present = natal.filter((n) => !config.onlyPlanets?.length || config.onlyPlanets.includes(n.name));
      return present.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    }, [natal, config.onlyPlanets]);
    const showLegend = config.legend !== "off" && legendPlanets.length > 0;

    // Font sizes scale with the short edge.
    const titleFs = 0.026 * S;
    const nameFs = 0.06 * S;
    const footerFs = 0.016 * S;
    const gap = 0.02 * S;

    const headerH = (hasTitle ? titleFs * 1.7 : 0) + (hasName ? nameFs * 1.15 : 0) + (hasTitle || hasName ? gap : 0);
    const footerH = footerLines.length ? footerLines.length * footerFs * 1.55 + gap : 0;

    const legendBottom = showLegend && config.legend === "bottom";
    const legendSide = showLegend && (config.legend === "left" || config.legend === "right");
    const legendRowH = legendBottom ? 0.09 * S : 0;
    const legendColW = legendSide ? 0.19 * innerW : 0;

    // Map rectangle: whatever's left after header/footer/legend.
    const mapX = innerX + (config.legend === "left" ? legendColW : 0);
    const mapY = innerY + headerH;
    const mapW = innerW - legendColW;
    const mapH = innerH - headerH - footerH - legendRowH;

    // Cover transform: fill mapRect with the 1000x500 map, cropping overflow.
    const scale = Math.max(mapW / MAP_W, mapH / MAP_H);
    const mtx = mapX + (mapW - MAP_W * scale) / 2;
    const mty = mapY + (mapH - MAP_H * scale) / 2;
    const toMap = (lon: number, lat: number): [number, number] => {
      const [mx, my] = projectLonLat(lon, lat);
      return [mx * scale + mtx, my * scale + mty];
    };

    const visible = useMemo(
      () =>
        config.onlyPlanets?.length
          ? features.filter((f) => config.onlyPlanets!.includes(f.properties.planet))
          : features,
      [features, config.onlyPlanets]
    );
    const lineColor = (planet: string) => theme.mono ?? theme.palette[planet] ?? "#ffffff";

    const linePaths = useMemo(
      () =>
        visible.map((f, i) => ({
          id: i,
          d:
            "M" +
            f.geometry.coordinates
              .map(([lon, lat]) => { const [x, y] = toMap(lon, lat); return `${x.toFixed(1)},${y.toFixed(1)}`; })
              .join(" L"),
          planet: f.properties.planet,
          angle: f.properties.angle,
        })),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [visible, mapX, mapY, mapW, mapH]
    );

    const graticule: string[] = [];
    if (config.showGraticule) {
      for (let lon = -150; lon <= 150; lon += 30) {
        const [a, b] = toMap(lon, 90), [c, d] = toMap(lon, -90);
        graticule.push(`M${a.toFixed(1)},${b.toFixed(1)} L${c.toFixed(1)},${d.toFixed(1)}`);
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const [a, b] = toMap(-180, lat), [c, d] = toMap(180, lat);
        graticule.push(`M${a.toFixed(1)},${b.toFixed(1)} L${c.toFixed(1)},${d.toFixed(1)}`);
      }
    }

    const lw = config.lineWeight;
    const bgFill = theme.bgGradient ? `url(#bg${uid})` : theme.bg;
    const clip = `clip${uid}`;

    // ── Planet glyph + label helpers ─────────────────────────────────────────
    const glyphAt = (planet: string, cx: number, cy: number, gs: number, color: string) => (
      <g
        transform={`translate(${(cx - gs / 2).toFixed(1)},${(cy - gs / 2).toFixed(1)}) scale(${(gs / 24).toFixed(4)})`}
        style={{ color }}
        stroke={color}
        fill="none"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPH[planet] ?? null}
      </g>
    );
    const posLabel = (p: ACGNatalPosition) =>
      `${Math.floor(p.degree_in_sign)}° ${SIGN_ABBR[p.sign] ?? p.sign.slice(0, 3).toUpperCase()}${p.retrograde ? " ℞" : ""}`;

    // ── Legend rendering ─────────────────────────────────────────────────────
    let legendNode: React.ReactNode = null;
    if (legendBottom) {
      const n = legendPlanets.length;
      const rowY = mapY + mapH + legendRowH / 2;
      const itemW = innerW / n;
      const gs = Math.min(0.03 * S, itemW * 0.42);
      const labelFs = Math.min(0.016 * S, itemW * 0.15);
      legendNode = (
        <g>
          {legendPlanets.map((p, i) => {
            const cx = innerX + itemW * (i + 0.5);
            return (
              <g key={p.name}>
                {glyphAt(p.name, cx, rowY - gs * 0.5, gs, theme.ink)}
                <text x={cx} y={rowY + gs * 0.95} textAnchor="middle" fontFamily={mono}
                  fontSize={labelFs} fill={theme.inkMuted} letterSpacing={labelFs * 0.02}>
                  {posLabel(p)}
                </text>
              </g>
            );
          })}
        </g>
      );
    } else if (legendSide) {
      const n = legendPlanets.length;
      const colX = config.legend === "left" ? innerX + legendColW * 0.16 : mapX + mapW + legendColW * 0.16;
      const availH = mapH;
      const rowH = Math.min(availH / n, 0.06 * S);
      const startY = mapY + (availH - rowH * n) / 2 + rowH / 2;
      const gs = Math.min(0.028 * S, rowH * 0.6);
      const labelFs = Math.min(0.016 * S, rowH * 0.3);
      legendNode = (
        <g>
          {legendPlanets.map((p, i) => {
            const cy = startY + rowH * i;
            return (
              <g key={p.name}>
                {glyphAt(p.name, colX, cy, gs, theme.ink)}
                <text x={colX + gs * 0.9} y={cy + labelFs * 0.35} fontFamily={mono}
                  fontSize={labelFs} fill={theme.inkMuted}>
                  {posLabel(p)}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    // ── City markers ─────────────────────────────────────────────────────────
    const cityR = 0.006 * S;
    const cityFs = 0.014 * S;
    const cityNodes = cities.map((c, i) => {
      const [x, y] = toMap(c.lon, c.lat);
      if (x < mapX || x > mapX + mapW || y < mapY || y > mapY + mapH) return null;
      const col = config.cityVerdict && VERDICT_COLOR[c.verdict] ? VERDICT_COLOR[c.verdict] : theme.ink;
      // Flip the label to the left of the dot when it sits near the right edge,
      // so a long name doesn't run off the map and get clipped.
      const flip = x > mapX + mapW * 0.8;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={cityR} fill={col} stroke={theme.mat} strokeWidth={cityR * 0.35} />
          {config.cityLabels && (
            <text x={flip ? x - cityR * 1.8 : x + cityR * 1.8} y={y + cityFs * 0.36}
              textAnchor={flip ? "end" : "start"} fontFamily={mono} fontSize={cityFs}
              fill={theme.ink} stroke={theme.mat} strokeWidth={cityFs * 0.14}
              paintOrder="stroke" strokeLinejoin="round">
              {c.name}
            </text>
          )}
        </g>
      );
    });

    return (
      <svg ref={ref} viewBox={`0 0 ${VW} ${VH}`} className={className}
        xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          {theme.bgGradient && (
            <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={theme.bgGradient[0]} />
              {theme.bgGradient.length === 3 && <stop offset="0.5" stopColor={(theme.bgGradient as string[])[1]} />}
              <stop offset="1" stopColor={theme.bgGradient[theme.bgGradient.length - 1]} />
            </linearGradient>
          )}
          <clipPath id={clip}><rect x={mapX} y={mapY} width={mapW} height={mapH} /></clipPath>
          {config.showGlow && theme.glow && (
            <filter id={`glow${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={lw * 1.6} />
            </filter>
          )}
          {theme.grain > 0 && (
            <filter id={`grain${uid}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          )}
          {theme.vignette && (
            <radialGradient id={`vig${uid}`} cx="0.5" cy="0.5" r="0.72">
              <stop offset="0.55" stopColor={theme.vignette} stopOpacity="0" />
              <stop offset="1" stopColor={theme.vignette} stopOpacity="0.5" />
            </radialGradient>
          )}
        </defs>

        {/* Mat / paper */}
        <rect x="0" y="0" width={VW} height={VH} fill={pad > 0 ? theme.mat : bgFill} />

        {/* Map region */}
        <g clipPath={`url(#${clip})`}>
          <rect x={mapX} y={mapY} width={mapW} height={mapH} fill={bgFill} />
          {config.showLand && (
            <g transform={`translate(${mtx.toFixed(2)},${mty.toFixed(2)}) scale(${scale.toFixed(4)})`}>
              <path d={WORLD_LAND_PATH} fill={theme.land} stroke={theme.landStroke}
                strokeWidth={(lw * 0.5) / scale} strokeLinejoin="round" />
            </g>
          )}
          {config.showGraticule && (
            <path d={graticule.join(" ")} fill="none" stroke={theme.graticule} strokeWidth={lw * 0.4} />
          )}
          {config.showLines && config.showGlow && theme.glow && (
            <g filter={`url(#glow${uid})`} opacity="0.9">
              {linePaths.map((p) => (
                <path key={`g${p.id}`} d={p.d} fill="none" stroke={lineColor(p.planet)}
                  strokeWidth={lw * 2.2} strokeLinecap="round" strokeOpacity="0.5" />
              ))}
            </g>
          )}
          {config.showLines && linePaths.map((p) => (
            <path key={p.id} d={p.d} fill="none" stroke={lineColor(p.planet)} strokeWidth={lw}
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={ANGLE_DASH[p.angle] || undefined} strokeOpacity="0.95" />
          ))}
          {theme.vignette && <rect x={mapX} y={mapY} width={mapW} height={mapH} fill={`url(#vig${uid})`} />}
          {cityNodes}
        </g>

        {/* Frame rule around the map */}
        {config.frameRule && (
          <>
            <rect x={mapX} y={mapY} width={mapW} height={mapH} fill="none"
              stroke={theme.accent} strokeWidth={S * 0.0016} opacity="0.9" />
            <rect x={mapX + S * 0.008} y={mapY + S * 0.008} width={mapW - S * 0.016} height={mapH - S * 0.016}
              fill="none" stroke={theme.accent} strokeWidth={S * 0.0007} opacity="0.55" />
          </>
        )}

        {/* Header text */}
        {(hasTitle || hasName) && (
          <g textAnchor="middle">
            {hasTitle && (
              <text x={VW / 2} y={innerY + titleFs} fontFamily={mono} fontSize={titleFs}
                fill={theme.accent} letterSpacing={titleFs * 0.32}>
                {config.title.toUpperCase()}
              </text>
            )}
            {hasName && (
              <text x={VW / 2} y={innerY + (hasTitle ? titleFs * 1.7 : 0) + nameFs * 0.82}
                fontFamily={serif} fontSize={nameFs} fontWeight={500} fill={theme.ink}>
                {config.name}
              </text>
            )}
          </g>
        )}

        {/* Legend */}
        {legendNode}

        {/* Footer text */}
        {footerLines.length > 0 && (
          <g textAnchor="middle">
            {footerLines.map((line, i) => (
              <text key={i} x={VW / 2} y={innerY + innerH - footerH + gap + footerFs * (1.4 * i + 1)}
                fontFamily={mono} fontSize={footerFs}
                fill={i === 0 ? theme.ink : theme.inkMuted} letterSpacing={footerFs * 0.08}>
                {line}
              </text>
            ))}
          </g>
        )}

        {/* Grain over the whole poster */}
        {theme.grain > 0 && (
          <rect x="0" y="0" width={VW} height={VH} filter={`url(#grain${uid})`}
            opacity={theme.grain} style={{ mixBlendMode: "overlay" }} />
        )}
      </svg>
    );
  }
);

AcgPoster.displayName = "AcgPoster";
export default AcgPoster;
