/**
 * Vedic Aura Procedural Hand-Drawn Artwork Engine
 *
 * Simulates genuine mixed-media artwork: watercolor washes, soft pastel layering,
 * colored pencil hatching, wax crayon textures, graphite outlines, scanned paper grain,
 * and Full 9-Graha Vedic Planetary Spectrum harmonics.
 */

import { AURA_PALETTE, VEDIC_GRAHA_COLORS, hexToRgba, hexToRgb } from "./palette";
import {
  AuraPRNG,
  SimplexNoise,
  generateOrganicBlobPoints,
  drawSmoothClosedCurve,
  drawHandDrawnStroke,
  type Point2D,
} from "./noise";
import { getChakraYOffsets } from "./vedic";
import type { AuraConfig, PlanetaryStrengths, VedicPlanetId } from "./types";

export interface RenderDimensions {
  width: number;
  height: number;
}

export interface RenderOptions {
  canvas: HTMLCanvasElement;
  config: AuraConfig;
  customDimensions?: RenderDimensions;
  pixelRatio?: number;
}

/**
 * Main procedural aura artwork generator
 */
export function generateAuraArtwork(options: RenderOptions): void {
  const { canvas, config, customDimensions } = options;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = customDimensions ? customDimensions.width : canvas.width;
  const height = customDimensions ? customDimensions.height : canvas.height;

  // Initialize deterministic PRNG and Simplex noise from seed
  const prng = new AuraPRNG(config.seed);
  const noise = new SimplexNoise(prng);

  // Preset modifiers
  const isHandDrawn = config.stylePreset === "hand-drawn";
  const isSoftAura = config.stylePreset === "soft-aura";
  const isEditorial = config.stylePreset === "editorial";

  const intensityScale = (config.intensity / 100) * 1.1;
  const spreadScale = (config.spread / 100) * 1.15;
  const baseOpacity = (config.opacity / 100);
  const textureMultiplier = (config.textureStrength / 100);
  const handDrawnMul = (config.handDrawnIntensity / 100);

  // Clear canvas
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // 1. Draw Paper Background Tone
  drawPaperBackground(ctx, width, height, config.cardTheme, prng);

  // Centers and Dimensions
  const cx = width / 2;
  const cy = height * 0.46; // slightly elevated optical center for editorial layout
  const baseRadiusX = width * 0.30 * spreadScale;
  const baseRadiusY = height * 0.28 * spreadScale;

  // Get active Chakra anchors
  const chakraYAnchors = getChakraYOffsets(config.chakras).map((pct) => height * pct);

  // -------------------------------------------------------------
  // FULL PLANETARY SPECTRUM MODE (9-Graha Complete Vedic Aura)
  // -------------------------------------------------------------
  if (config.auraSpectrumMode === "full-planetary") {
    drawFullPlanetarySpectrumAura(
      ctx,
      cx,
      cy,
      baseRadiusX,
      baseRadiusY,
      config,
      noise,
      prng,
      baseOpacity,
      intensityScale,
      chakraYAnchors
    );
  } else {
    // -------------------------------------------------------------
    // FOCUSED 3-COLOR HARMONY MODE (Primary, Secondary, Accent)
    // -------------------------------------------------------------
    const primaryDef = AURA_PALETTE[config.primaryColor] || AURA_PALETTE.indigo;
    const secondaryDef = AURA_PALETTE[config.secondaryColor] || AURA_PALETTE.blue;
    const accentDef = AURA_PALETTE[config.accentColor] || AURA_PALETTE.gold;

    // LAYER 1: Large Soft Outer Aura Wash
    drawOuterAuraWash(
      ctx,
      cx,
      cy,
      baseRadiusX * 1.45,
      baseRadiusY * 1.45,
      secondaryDef.hex,
      primaryDef.hex,
      noise,
      prng,
      baseOpacity * (isSoftAura ? 0.48 : 0.38) * intensityScale,
      config.movement
    );

    // LAYER 2: Secondary Organic Color Field
    const secondaryStrength = (config.secondaryStrength / 100);
    drawSecondaryField(
      ctx,
      cx + prng.range(-width * 0.04, width * 0.04),
      cy + prng.range(-height * 0.03, height * 0.03),
      baseRadiusX * 1.15,
      baseRadiusY * 1.18,
      secondaryDef.hex,
      noise,
      prng,
      baseOpacity * 0.55 * secondaryStrength * intensityScale,
      config.movement
    );

    // LAYER 3: Primary Aura Field
    const primaryStrength = (config.primaryStrength / 100);
    drawPrimaryAuraField(
      ctx,
      cx,
      cy,
      baseRadiusX * 0.88,
      baseRadiusY * 0.88,
      primaryDef.hex,
      secondaryDef.hex,
      noise,
      prng,
      baseOpacity * (isEditorial ? 0.65 : 0.78) * primaryStrength * intensityScale,
      config.movement,
      chakraYAnchors,
      isSoftAura
    );

    // LAYER 4: Accent Color Strokes & Wisps
    const accentStrength = (config.accentStrength / 100);
    if (accentStrength > 0.05) {
      drawAccentStrokes(
        ctx,
        cx,
        cy,
        baseRadiusX,
        baseRadiusY,
        accentDef.hex,
        noise,
        prng,
        baseOpacity * 0.85 * accentStrength * intensityScale,
        config.movement,
        chakraYAnchors,
        isHandDrawn
      );
    }

    // LAYER 5: Fine Hand-Drawn Graphite / Colored-Pencil Marks
    if (handDrawnMul > 0.1 && (isHandDrawn || isEditorial)) {
      drawFinePencilMarks(
        ctx,
        cx,
        cy,
        baseRadiusX,
        baseRadiusY,
        primaryDef.pencilTone,
        accentDef.pencilTone,
        noise,
        prng,
        handDrawnMul * (isEditorial ? 0.45 : 0.85),
        config.movement,
        chakraYAnchors
      );
    }
  }

  // -------------------------------------------------------------
  // LAYER 6: Tactile Scanned Paper, Pastel Grain & Chalk Speckles
  // -------------------------------------------------------------
  if (textureMultiplier > 0.05) {
    applyPaperAndPastelGrain(
      ctx,
      width,
      height,
      prng,
      textureMultiplier * (isSoftAura ? 0.35 : 0.65),
      config.cardTheme
    );
  }

  ctx.restore();
}

/**
 * FULL 9-GRAHA PLANETARY SPECTRUM GENERATOR
 * Renders all active planets in proportion to their strength!
 */
function drawFullPlanetarySpectrumAura(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  config: AuraConfig,
  noise: SimplexNoise,
  prng: AuraPRNG,
  baseOpacity: number,
  intensityScale: number,
  chakraYAnchors: number[]
): void {
  const strengths: PlanetaryStrengths = config.planetaryStrengths || {
    sun: 75,
    moon: 80,
    mars: 65,
    mercury: 70,
    jupiter: 85,
    venus: 75,
    saturn: 60,
    rahu: 55,
    ketu: 50,
  };

  // Convert to sorted array of planets by strength
  const planetKeys = Object.keys(strengths) as VedicPlanetId[];
  const sortedPlanets = planetKeys
    .map((k) => ({
      id: k,
      strength: (strengths[k] ?? 50) / 100,
      def: VEDIC_GRAHA_COLORS[k],
    }))
    .sort((a, b) => b.strength - a.strength);

  // 1. Outer Planetary Wash Fields (Lower/Mid strength planets create expansive background layers)
  const outerPlanets = sortedPlanets.slice(4); // 5 supporting planets
  outerPlanets.forEach((p, idx) => {
    if (p.strength < 0.15) return;
    const layerRx = rx * (1.35 + idx * 0.12);
    const layerRy = ry * (1.35 + idx * 0.12);
    const offsetAngle = (idx / outerPlanets.length) * Math.PI * 2;
    const offX = Math.cos(offsetAngle) * (rx * 0.12);
    const offY = Math.sin(offsetAngle) * (ry * 0.12);

    const points = generateOrganicBlobPoints(
      cx + offX,
      cy + offY,
      layerRx,
      layerRy,
      28,
      noise,
      1.4 + idx * 0.3,
      0.28,
      offsetAngle + prng.range(0, 0.4)
    );

    const grad = ctx.createRadialGradient(
      cx + offX,
      cy + offY,
      layerRx * 0.1,
      cx + offX,
      cy + offY,
      layerRx * 1.05
    );
    grad.addColorStop(0, hexToRgba(p.def.hex, baseOpacity * 0.45 * p.strength * intensityScale));
    grad.addColorStop(0.65, hexToRgba(p.def.hex, baseOpacity * 0.22 * p.strength * intensityScale));
    grad.addColorStop(1, hexToRgba(p.def.hex, 0));

    ctx.fillStyle = grad;
    drawSmoothClosedCurve(ctx, points);
    ctx.fill();
  });

  // 2. Mid Planetary Harmonic Lobes (Planets ranked 2 to 4)
  const midPlanets = sortedPlanets.slice(1, 4);
  midPlanets.forEach((p, idx) => {
    const lobeRx = rx * (1.05 + idx * 0.1);
    const lobeRy = ry * (1.05 + idx * 0.1);
    const angle = (idx / midPlanets.length) * Math.PI * 2 + prng.range(-0.3, 0.3);
    const offX = Math.cos(angle) * (rx * 0.16);
    const offY = Math.sin(angle) * (ry * 0.16);

    const points = generateOrganicBlobPoints(
      cx + offX,
      cy + offY,
      lobeRx,
      lobeRy,
      30,
      noise,
      1.8,
      0.32,
      angle
    );

    const grad = ctx.createRadialGradient(
      cx + offX,
      cy + offY,
      lobeRx * 0.1,
      cx + offX,
      cy + offY,
      lobeRx * 0.95
    );
    grad.addColorStop(0, hexToRgba(p.def.hex, baseOpacity * 0.65 * p.strength * intensityScale));
    grad.addColorStop(0.7, hexToRgba(p.def.hex, baseOpacity * 0.3 * p.strength * intensityScale));
    grad.addColorStop(1, hexToRgba(p.def.hex, 0));

    ctx.fillStyle = grad;
    drawSmoothClosedCurve(ctx, points);
    ctx.fill();

    // Watercolor fringe
    ctx.strokeStyle = hexToRgba(p.def.hex, baseOpacity * 0.25 * p.strength);
    ctx.lineWidth = prng.range(1.5, 3.0);
    ctx.stroke();
  });

  // 3. Dominant Planet Core Field (Rank #1 strongest planet)
  const topPlanet = sortedPlanets[0];
  const coreRx = rx * 0.88;
  const coreRy = ry * 0.88;

  const corePoints = generateOrganicBlobPoints(
    cx,
    cy,
    coreRx,
    coreRy,
    32,
    noise,
    2.2,
    0.26,
    prng.range(0, 2)
  );

  const coreGrad = ctx.createRadialGradient(cx, cy, coreRx * 0.08, cx, cy, coreRx * 1.05);
  coreGrad.addColorStop(0, hexToRgba(topPlanet.def.hex, baseOpacity * 0.95 * topPlanet.strength * intensityScale));
  coreGrad.addColorStop(0.45, hexToRgba(topPlanet.def.hex, baseOpacity * 0.75 * topPlanet.strength * intensityScale));
  coreGrad.addColorStop(0.8, hexToRgba(sortedPlanets[1].def.hex, baseOpacity * 0.45 * intensityScale));
  coreGrad.addColorStop(1, hexToRgba(topPlanet.def.hex, 0));

  ctx.fillStyle = coreGrad;
  drawSmoothClosedCurve(ctx, corePoints);
  ctx.fill();

  // 4. Directional Harmonic Strokes for All Active Planets
  sortedPlanets.forEach((p, pIdx) => {
    if (p.strength < 0.3) return;
    const strokeCount = Math.floor(4 + p.strength * 8);
    for (let i = 0; i < strokeCount; i++) {
      const angle = (pIdx * 0.7) + (i / strokeCount) * Math.PI * 2 + prng.range(-0.15, 0.15);
      const innerDist = rx * prng.range(0.3, 0.6);
      const outerDist = rx * prng.range(0.8, 1.25);

      const p1: Point2D = {
        x: cx + Math.cos(angle) * innerDist,
        y: cy + Math.sin(angle) * (innerDist * 0.92),
      };
      const p2: Point2D = {
        x: cx + Math.cos(angle) * outerDist,
        y: cy + Math.sin(angle) * (outerDist * 0.92),
      };

      ctx.strokeStyle = hexToRgba(p.def.hex, baseOpacity * 0.65 * p.strength * intensityScale);
      ctx.lineWidth = prng.range(1.5, 3.5);
      drawHandDrawnStroke(ctx, p1, p2, prng, 2.5);
      ctx.stroke();
    }
  });

  // 5. Hand-Drawn Pencil Contours in Dominant Planetary Shades
  const handDrawnMul = (config.handDrawnIntensity / 100);
  if (handDrawnMul > 0.15) {
    sortedPlanets.slice(0, 3).forEach((p, rIdx) => {
      const ringRx = rx * (0.65 + rIdx * 0.22);
      const ringRy = ry * (0.65 + rIdx * 0.22);
      const rPoints = generateOrganicBlobPoints(cx, cy, ringRx, ringRy, 36, noise, 2.3, 0.2, rIdx * 1.1);

      ctx.strokeStyle = hexToRgba(p.def.pencilTone, handDrawnMul * 0.55 * p.strength);
      ctx.lineWidth = prng.range(0.8, 1.5);
      ctx.setLineDash([prng.range(8, 16), prng.range(4, 8)]);
      drawSmoothClosedCurve(ctx, rPoints);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
}

/**
 * Background paper wash (Cream / Parchment / Velvet Dark)
 */
function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: AuraConfig["cardTheme"],
  prng: AuraPRNG
): void {
  ctx.save();

  let bgGradient: CanvasGradient;

  if (theme === "velvet-dark") {
    bgGradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.1,
      width * 0.5,
      height * 0.5,
      width * 0.85
    );
    bgGradient.addColorStop(0, "#131418");
    bgGradient.addColorStop(0.7, "#0D0E11");
    bgGradient.addColorStop(1, "#08090A");
  } else if (theme === "parchment") {
    bgGradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.1,
      width * 0.5,
      height * 0.5,
      width * 0.85
    );
    bgGradient.addColorStop(0, "#F7F3EA");
    bgGradient.addColorStop(0.7, "#EFE8DA");
    bgGradient.addColorStop(1, "#E6DDCB");
  } else if (theme === "pure-minimal") {
    bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, "#FAF9F6");
    bgGradient.addColorStop(1, "#F3F1EC");
  } else {
    // warm-cream (default)
    bgGradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      width * 0.15,
      width * 0.5,
      height * 0.5,
      width * 0.82
    );
    bgGradient.addColorStop(0, "#FAF8F4");
    bgGradient.addColorStop(0.65, "#F4EFE6");
    bgGradient.addColorStop(1, "#EBE4D8");
  }

  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper wash vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    width * 0.35,
    width / 2,
    height / 2,
    width * 0.75
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, theme === "velvet-dark" ? "rgba(0,0,0,0.35)" : "rgba(120,105,80,0.06)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * LAYER 1: Soft Outer Aura Wash
 */
function drawOuterAuraWash(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color1: string,
  color2: string,
  noise: SimplexNoise,
  prng: AuraPRNG,
  opacity: number,
  movement: AuraConfig["movement"]
): void {
  ctx.save();
  ctx.globalCompositeOperation = "source-over";

  const numPasses = 3;
  const deformScale = movement === "expansive" ? 0.35 : movement === "calm" ? 0.15 : 0.25;

  for (let pass = 0; pass < numPasses; pass++) {
    const passRx = rx * (1.0 + pass * 0.12 + prng.range(-0.05, 0.05));
    const passRy = ry * (1.0 + pass * 0.14 + prng.range(-0.05, 0.05));
    const angleOffset = pass * 1.2 + prng.range(0, 0.5);

    const points = generateOrganicBlobPoints(
      cx + prng.range(-15, 15),
      cy + prng.range(-15, 15),
      passRx,
      passRy,
      28,
      noise,
      1.2,
      deformScale,
      angleOffset,
      { x: prng.range(-0.5, 0.5), y: prng.range(-0.5, 0.5) }
    );

    const grad = ctx.createRadialGradient(cx, cy, passRx * 0.15, cx, cy, passRx * 1.1);
    grad.addColorStop(0, hexToRgba(color1, opacity * 0.45));
    grad.addColorStop(0.55, hexToRgba(color2, opacity * 0.28));
    grad.addColorStop(0.85, hexToRgba(color1, opacity * 0.12));
    grad.addColorStop(1, hexToRgba(color2, 0));

    ctx.fillStyle = grad;
    drawSmoothClosedCurve(ctx, points);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * LAYER 2: Secondary Organic Color Field
 */
function drawSecondaryField(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  noise: SimplexNoise,
  prng: AuraPRNG,
  opacity: number,
  movement: AuraConfig["movement"]
): void {
  ctx.save();

  const deform =
    movement === "fluid" || movement === "spiraling"
      ? 0.38
      : movement === "contained"
      ? 0.16
      : 0.26;

  const numLobes = movement === "layered" ? 4 : 2;

  for (let i = 0; i < numLobes; i++) {
    const lobeAngle = (i / numLobes) * Math.PI * 2 + prng.range(-0.4, 0.4);
    const offsetX = Math.cos(lobeAngle) * (rx * 0.18);
    const offsetY = Math.sin(lobeAngle) * (ry * 0.18);

    const points = generateOrganicBlobPoints(
      cx + offsetX,
      cy + offsetY,
      rx * (0.85 + prng.range(-0.1, 0.1)),
      ry * (0.88 + prng.range(-0.1, 0.1)),
      24,
      noise,
      1.6,
      deform,
      prng.range(0, Math.PI),
      { x: prng.range(-0.8, 0.8), y: prng.range(-0.8, 0.8) }
    );

    const grad = ctx.createRadialGradient(
      cx + offsetX * 0.5,
      cy + offsetY * 0.5,
      rx * 0.1,
      cx + offsetX,
      cy + offsetY,
      rx * 0.95
    );
    grad.addColorStop(0, hexToRgba(color, opacity * 0.6));
    grad.addColorStop(0.6, hexToRgba(color, opacity * 0.35));
    grad.addColorStop(0.9, hexToRgba(color, opacity * 0.1));
    grad.addColorStop(1, hexToRgba(color, 0));

    ctx.fillStyle = grad;
    drawSmoothClosedCurve(ctx, points);
    ctx.fill();

    // Watercolor fringe
    ctx.strokeStyle = hexToRgba(color, opacity * 0.25);
    ctx.lineWidth = prng.range(1.5, 3.5);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * LAYER 3: Primary Aura Core Field
 */
function drawPrimaryAuraField(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  primaryColor: string,
  secondaryColor: string,
  noise: SimplexNoise,
  prng: AuraPRNG,
  opacity: number,
  movement: AuraConfig["movement"],
  chakraYAnchors: number[],
  isSoft: boolean
): void {
  ctx.save();

  const deform =
    movement === "intense"
      ? 0.34
      : movement === "calm"
      ? 0.14
      : movement === "spiraling"
      ? 0.32
      : 0.22;

  const points = generateOrganicBlobPoints(
    cx,
    cy,
    rx,
    ry,
    32,
    noise,
    2.1,
    deform,
    prng.range(0, 2),
    { x: prng.range(-0.3, 0.3), y: prng.range(-0.3, 0.3) }
  );

  const grad = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx * 1.05);
  grad.addColorStop(0, hexToRgba(primaryColor, opacity * 0.95));
  grad.addColorStop(0.4, hexToRgba(primaryColor, opacity * 0.80));
  grad.addColorStop(0.75, hexToRgba(secondaryColor, opacity * 0.45));
  grad.addColorStop(0.95, hexToRgba(primaryColor, opacity * 0.15));
  grad.addColorStop(1, hexToRgba(primaryColor, 0));

  ctx.fillStyle = grad;
  drawSmoothClosedCurve(ctx, points);
  ctx.fill();

  // Inner high-density pigment nuclei
  for (let k = 0; k < 2; k++) {
    const innerPoints = generateOrganicBlobPoints(
      cx + prng.range(-rx * 0.08, rx * 0.08),
      cy + prng.range(-ry * 0.08, ry * 0.08),
      rx * (0.45 + k * 0.2),
      ry * (0.48 + k * 0.2),
      20,
      noise,
      2.5,
      deform * 1.2,
      prng.range(0, Math.PI)
    );
    const innerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 0.6);
    innerGrad.addColorStop(0, hexToRgba(primaryColor, opacity * 0.4));
    innerGrad.addColorStop(1, hexToRgba(primaryColor, 0));
    ctx.fillStyle = innerGrad;
    drawSmoothClosedCurve(ctx, innerPoints);
    ctx.fill();
  }

  // Chakra-aligned energy concentrations
  chakraYAnchors.forEach((chakraY) => {
    const cGrad = ctx.createRadialGradient(cx, chakraY, 5, cx, chakraY, rx * 0.45);
    cGrad.addColorStop(0, hexToRgba(primaryColor, opacity * 0.5));
    cGrad.addColorStop(0.7, hexToRgba(secondaryColor, opacity * 0.2));
    cGrad.addColorStop(1, hexToRgba(primaryColor, 0));
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, chakraY, rx * 0.4, ry * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * LAYER 4: Accent Color Strokes & Energetic Wisps
 */
function drawAccentStrokes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  accentColor: string,
  noise: SimplexNoise,
  prng: AuraPRNG,
  opacity: number,
  movement: AuraConfig["movement"],
  chakraYAnchors: number[],
  isHandDrawn: boolean
): void {
  ctx.save();

  if (movement === "radiating" || movement === "intense") {
    const rayCount = movement === "intense" ? 36 : 24;
    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI * 2 + prng.range(-0.1, 0.1);
      const innerDist = rx * prng.range(0.35, 0.65);
      const outerDist = rx * prng.range(0.85, 1.35);

      const p1: Point2D = {
        x: cx + Math.cos(angle) * innerDist,
        y: cy + Math.sin(angle) * (innerDist * 0.95),
      };
      const p2: Point2D = {
        x: cx + Math.cos(angle) * outerDist,
        y: cy + Math.sin(angle) * (outerDist * 0.95),
      };

      ctx.strokeStyle = hexToRgba(accentColor, opacity * prng.range(0.3, 0.75));
      ctx.lineWidth = prng.range(1.5, 4.0);
      drawHandDrawnStroke(ctx, p1, p2, prng, 3);
      ctx.stroke();
    }
  } else if (movement === "spiraling") {
    const numSpirals = 4;
    for (let s = 0; s < numSpirals; s++) {
      const startAngle = (s / numSpirals) * Math.PI * 2 + prng.range(0, 0.5);
      const turns = 1.6 + prng.range(0, 0.4);
      const steps = 40;

      ctx.beginPath();
      for (let st = 0; st <= steps; st++) {
        const t = st / steps;
        const currentAngle = startAngle + t * turns * Math.PI * 2;
        const currentR = rx * (0.2 + t * 0.85);
        const noiseOffset = noise.noise2D(Math.cos(currentAngle) * 2, Math.sin(currentAngle) * 2) * 12;

        const px = cx + Math.cos(currentAngle) * (currentR + noiseOffset);
        const py = cy + Math.sin(currentAngle) * ((currentR + noiseOffset) * 0.92);

        if (st === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.strokeStyle = hexToRgba(accentColor, opacity * prng.range(0.4, 0.8));
      ctx.lineWidth = prng.range(2.0, 4.5);
      ctx.stroke();
    }
  } else {
    const numCurves = movement === "fluid" ? 14 : 8;
    for (let c = 0; c < numCurves; c++) {
      const angle = (c / numCurves) * Math.PI * 2 + prng.range(-0.2, 0.2);
      const r = rx * prng.range(0.5, 0.95);
      const p1: Point2D = {
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * (r * 0.9),
      };
      const p2: Point2D = {
        x: cx + Math.cos(angle + 0.6) * (r * 1.15),
        y: cy + Math.sin(angle + 0.6) * (r * 1.05),
      };

      ctx.strokeStyle = hexToRgba(accentColor, opacity * prng.range(0.35, 0.7));
      ctx.lineWidth = prng.range(2.0, 5.0);
      drawHandDrawnStroke(ctx, p1, p2, prng, 2.5);
      ctx.stroke();
    }
  }

  // Chakra accent points
  chakraYAnchors.forEach((chakraY) => {
    const numSparks = prng.rangeInt(3, 6);
    for (let i = 0; i < numSparks; i++) {
      const offsetX = prng.range(-rx * 0.35, rx * 0.35);
      const offsetY = prng.range(-ry * 0.12, ry * 0.12);
      const rad = prng.range(3, 8);

      ctx.fillStyle = hexToRgba(accentColor, opacity * prng.range(0.5, 0.85));
      ctx.beginPath();
      ctx.arc(cx + offsetX, chakraY + offsetY, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.restore();
}

/**
 * LAYER 5: Fine Hand-Drawn Pencil & Graphite Contour Marks
 */
function drawFinePencilMarks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  primaryPencil: string,
  accentPencil: string,
  noise: SimplexNoise,
  prng: AuraPRNG,
  intensity: number,
  movement: AuraConfig["movement"],
  chakraYAnchors: number[]
): void {
  ctx.save();

  const numRings = 4;
  for (let r = 0; r < numRings; r++) {
    const ringRx = rx * (0.55 + r * 0.18 + prng.range(-0.04, 0.04));
    const ringRy = ry * (0.55 + r * 0.18 + prng.range(-0.04, 0.04));
    const points = generateOrganicBlobPoints(
      cx,
      cy,
      ringRx,
      ringRy,
      36,
      noise,
      2.4,
      0.22,
      r * 0.8 + prng.range(0, 0.5)
    );

    ctx.strokeStyle = hexToRgba(r % 2 === 0 ? primaryPencil : accentPencil, intensity * 0.45);
    ctx.lineWidth = prng.range(0.75, 1.4);
    ctx.setLineDash([prng.range(6, 14), prng.range(3, 7)]);
    drawSmoothClosedCurve(ctx, points);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const numHatchPatches = movement === "intense" ? 8 : 4;
  for (let p = 0; p < numHatchPatches; p++) {
    const patchAngle = (p / numHatchPatches) * Math.PI * 2 + prng.range(-0.3, 0.3);
    const patchR = rx * prng.range(0.4, 0.85);
    const px = cx + Math.cos(patchAngle) * patchR;
    const py = cy + Math.sin(patchAngle) * (patchR * 0.9);

    const hatchLines = prng.rangeInt(5, 10);
    const hatchAngle = prng.range(-Math.PI / 4, Math.PI / 4);
    const hatchLen = prng.range(16, 32);

    for (let h = 0; h < hatchLines; h++) {
      const offset = (h - hatchLines / 2) * 3.5;
      const lx1 = px + offset * Math.cos(hatchAngle + Math.PI / 2) - (hatchLen / 2) * Math.cos(hatchAngle);
      const ly1 = py + offset * Math.sin(hatchAngle + Math.PI / 2) - (hatchLen / 2) * Math.sin(hatchAngle);
      const lx2 = px + offset * Math.cos(hatchAngle + Math.PI / 2) + (hatchLen / 2) * Math.cos(hatchAngle);
      const ly2 = py + offset * Math.sin(hatchAngle + Math.PI / 2) + (hatchLen / 2) * Math.sin(hatchAngle);

      ctx.strokeStyle = hexToRgba(primaryPencil, intensity * prng.range(0.25, 0.6));
      ctx.lineWidth = prng.range(0.6, 1.2);
      ctx.beginPath();
      ctx.moveTo(lx1 + prng.gaussian() * 0.5, ly1 + prng.gaussian() * 0.5);
      ctx.lineTo(lx2 + prng.gaussian() * 0.5, ly2 + prng.gaussian() * 0.5);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * LAYER 6: Tactile Scanned Paper, Pastel Grain & Chalk Speckles
 */
function applyPaperAndPastelGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  prng: AuraPRNG,
  textureStrength: number,
  theme: AuraConfig["cardTheme"]
): void {
  ctx.save();

  const particleCount = Math.min(8000, Math.floor((width * height) / 120 * textureStrength));
  const isDark = theme === "velvet-dark";

  for (let i = 0; i < particleCount; i++) {
    const x = prng.range(0, width);
    const y = prng.range(0, height);
    const size = prng.range(0.6, 1.8);
    const alpha = prng.range(0.015, 0.07) * textureStrength;

    const isLightGrain = prng.next() > 0.5;
    if (isDark) {
      ctx.fillStyle = isLightGrain ? `rgba(255, 255, 255, ${alpha * 1.5})` : `rgba(0, 0, 0, ${alpha * 2})`;
    } else {
      ctx.fillStyle = isLightGrain ? `rgba(255, 255, 255, ${alpha * 1.8})` : `rgba(70, 55, 40, ${alpha})`;
    }

    ctx.fillRect(x, y, size, size);
  }

  ctx.restore();
}
