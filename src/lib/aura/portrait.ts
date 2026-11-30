/**
 * Mode B — Aura Photography & Chromotherapy Portrait Engine
 *
 * Surrounds the subject with vibrant chromatic aura colors (AuraCam 6000 style)
 * while keeping the center completely empty so the aura never goes onto the face.
 */

import { AURA_PALETTE, hexToRgba, hexToRgb } from "./palette";
import {
  AuraPRNG,
  SimplexNoise,
  generateOrganicBlobPoints,
  drawSmoothClosedCurve,
  drawHandDrawnStroke,
  type Point2D,
} from "./noise";
import type { AuraConfig, AuraPortraitConfig } from "./types";

export interface PortraitRenderOptions {
  canvas: HTMLCanvasElement;
  image?: HTMLImageElement | null;
  auraConfig: AuraConfig;
  portraitConfig: AuraPortraitConfig;
  customWidth?: number;
  customHeight?: number;
}

export function generateAuraPortrait(options: PortraitRenderOptions): void {
  const { canvas, image, auraConfig, portraitConfig, customWidth, customHeight } = options;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const totalW = customWidth || canvas.width;
  const totalH = customHeight || canvas.height;

  const prng = new AuraPRNG(auraConfig.seed);
  const noise = new SimplexNoise(prng);

  const primaryDef = AURA_PALETTE[auraConfig.primaryColor] || AURA_PALETTE.indigo;
  const secondaryDef = AURA_PALETTE[auraConfig.secondaryColor] || AURA_PALETTE.blue;
  const accentDef = AURA_PALETTE[auraConfig.accentColor] || AURA_PALETTE.gold;

  const isPolaroid = portraitConfig.showPolaroidFrame;

  // Calculate inner photo area if Polaroid frame is enabled
  const padX = isPolaroid ? totalW * 0.07 : 0;
  const padTop = isPolaroid ? totalH * 0.06 : 0;
  const padBottom = isPolaroid ? totalH * 0.14 : 0; // classic polaroid chin

  const innerW = totalW - padX * 2;
  const innerH = totalH - padTop - padBottom;
  const innerX = padX;
  const innerY = padTop;

  ctx.save();
  ctx.clearRect(0, 0, totalW, totalH);

  // 1. Draw outer Polaroid / Studio Mount Frame if enabled
  if (isPolaroid) {
    ctx.fillStyle = "#FBFBFA"; // classic warm off-white polaroid card
    ctx.fillRect(0, 0, totalW, totalH);

    // Subtle drop shadow inside photo aperture
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 1;
    ctx.strokeRect(innerX, innerY, innerW, innerH);
  }

  // Clip to inner photo area
  ctx.save();
  if (isPolaroid) {
    ctx.beginPath();
    ctx.rect(innerX, innerY, innerW, innerH);
    ctx.clip();
  }

  // 2. Base Dark/Warm Studio Background
  const bgGrad = ctx.createLinearGradient(innerX, innerY, innerX, innerY + innerH);
  bgGrad.addColorStop(0, "#08090C");
  bgGrad.addColorStop(0.5, "#101116");
  bgGrad.addColorStop(1, "#0A0B0E");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(innerX, innerY, innerW, innerH);

  // Center coordinates & Void Dimensions
  const cx = innerX + innerW * 0.5;
  const cy = innerY + innerH * 0.5;
  const headCy = innerY + innerH * 0.35;

  // Center Void: Width & Height of the protected center corridor (Face & Body)
  const voidHalfW = ((portraitConfig.centerVoidRadius ?? 70) / 100) * (innerW * 0.32);
  const voidHalfH = ((portraitConfig.centerVoidHeight ?? 85) / 100) * (innerH * 0.48);

  const bgIntensity = ((portraitConfig.backgroundAuraIntensity ?? 90) / 100) * (auraConfig.intensity / 100);
  const bgSpread = ((portraitConfig.backgroundAuraSpread ?? 80) / 100) * (auraConfig.spread / 100);
  const crownStrength = ((portraitConfig.crownHaloStrength ?? 90) / 100);
  const leftStrength = ((portraitConfig.leftFieldStrength ?? 85) / 100);
  const rightStrength = ((portraitConfig.rightFieldStrength ?? 85) / 100);

  // 3. LAYER 1: BASE SUBJECT PHOTO
  if (image) {
    ctx.save();
    const imgAspect = image.width / image.height;
    const apertureAspect = innerW / innerH;

    let drawW = innerW;
    let drawH = innerH;
    let drawX = innerX;
    let drawY = innerY;

    if (imgAspect > apertureAspect) {
      drawW = innerH * imgAspect;
      drawX = innerX + (innerW - drawW) / 2;
    } else {
      drawH = innerW / imgAspect;
      drawY = innerY + (innerH - drawH) / 2;
    }

    ctx.drawImage(image, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // 4. LAYER 2: SURROUNDINGS-ONLY AURA LAYER
  // We render the aura on an offscreen layer, hollow out the center corridor completely,
  // and blend the vibrant surroundings onto the portrait.
  const auraLayer = document.createElement("canvas");
  auraLayer.width = innerW;
  auraLayer.height = innerH;
  const aCtx = auraLayer.getContext("2d");

  if (aCtx) {
    // (A) Top Crown / Sky Arch (Surrounds top above head)
    if (crownStrength > 0.05) {
      const topArch = aCtx.createRadialGradient(
        innerW * 0.5,
        0,
        innerW * 0.05,
        innerW * 0.5,
        innerH * 0.25,
        innerW * 0.85 * bgSpread
      );
      topArch.addColorStop(0, hexToRgba(primaryDef.hex, 0.95 * bgIntensity * crownStrength));
      topArch.addColorStop(0.4, hexToRgba(secondaryDef.hex, 0.85 * bgIntensity * crownStrength));
      topArch.addColorStop(0.75, hexToRgba(primaryDef.hex, 0.5 * bgIntensity * crownStrength));
      topArch.addColorStop(1, hexToRgba(primaryDef.hex, 0));

      aCtx.fillStyle = topArch;
      aCtx.fillRect(0, 0, innerW, innerH * 0.55);
    }

    // (B) Left Surrounding Field (Surrounds left side)
    if (leftStrength > 0.05) {
      const leftGrad = aCtx.createRadialGradient(
        0,
        innerH * 0.5,
        innerW * 0.05,
        innerW * 0.2,
        innerH * 0.5,
        innerW * 0.65 * bgSpread
      );
      leftGrad.addColorStop(0, hexToRgba(secondaryDef.hex, 0.95 * bgIntensity * leftStrength));
      leftGrad.addColorStop(0.45, hexToRgba(secondaryDef.hex, 0.7 * bgIntensity * leftStrength));
      leftGrad.addColorStop(0.8, hexToRgba(primaryDef.hex, 0.3 * bgIntensity * leftStrength));
      leftGrad.addColorStop(1, hexToRgba(secondaryDef.hex, 0));

      aCtx.fillStyle = leftGrad;
      aCtx.fillRect(0, 0, innerW * 0.55, innerH);
    }

    // (C) Right Surrounding Field (Surrounds right side)
    if (rightStrength > 0.05) {
      const rightGrad = aCtx.createRadialGradient(
        innerW,
        innerH * 0.5,
        innerW * 0.05,
        innerW * 0.8,
        innerH * 0.5,
        innerW * 0.65 * bgSpread
      );
      rightGrad.addColorStop(0, hexToRgba(accentDef.hex, 0.95 * bgIntensity * rightStrength));
      rightGrad.addColorStop(0.45, hexToRgba(accentDef.hex, 0.7 * bgIntensity * rightStrength));
      rightGrad.addColorStop(0.8, hexToRgba(primaryDef.hex, 0.3 * bgIntensity * rightStrength));
      rightGrad.addColorStop(1, hexToRgba(accentDef.hex, 0));

      aCtx.fillStyle = rightGrad;
      aCtx.fillRect(innerW * 0.45, 0, innerW * 0.55, innerH);
    }

    // (D) Hand-Drawn Energetic Chalk / Pencil Rays in Surroundings
    const handDrawnMul = (auraConfig.handDrawnIntensity / 100);
    if (handDrawnMul > 0.15) {
      const numRays = 20;
      for (let i = 0; i < numRays; i++) {
        // Angle points into the surroundings (avoiding straight center down)
        const angle = (i / numRays) * Math.PI * 2;
        const isCenter = Math.abs(Math.sin(angle)) < 0.3 && Math.cos(angle) > 0;
        if (isCenter) continue;

        const r1 = voidHalfW * prng.range(1.1, 1.4);
        const r2 = innerW * prng.range(0.45, 0.75);

        const p1: Point2D = {
          x: innerW * 0.5 + Math.cos(angle) * r1,
          y: headCy - innerY + Math.sin(angle) * (r1 * 0.9),
        };
        const p2: Point2D = {
          x: innerW * 0.5 + Math.cos(angle) * r2,
          y: headCy - innerY + Math.sin(angle) * (r2 * 0.9),
        };

        const strokeColor = i % 2 === 0 ? primaryDef.hex : accentDef.hex;
        aCtx.strokeStyle = hexToRgba(strokeColor, 0.45 * handDrawnMul * bgIntensity);
        aCtx.lineWidth = prng.range(2.0, 4.5);
        drawHandDrawnStroke(aCtx, p1, p2, prng, 3);
        aCtx.stroke();
      }
    }

    // (E) CRITICAL STEP: HOLLOW OUT THE CENTER ENTIRELY
    // Use destination-out with a soft feathered capsule/ellipse centered on the subject
    aCtx.save();
    aCtx.globalCompositeOperation = "destination-out";

    // 1. Clear Face & Head Zone
    const faceHollowGrad = aCtx.createRadialGradient(
      innerW * 0.5,
      headCy - innerY,
      voidHalfW * 0.4,
      innerW * 0.5,
      headCy - innerY,
      voidHalfW * 1.15
    );
    faceHollowGrad.addColorStop(0, "rgba(0,0,0,1)");
    faceHollowGrad.addColorStop(0.75, "rgba(0,0,0,0.95)");
    faceHollowGrad.addColorStop(1, "rgba(0,0,0,0)");

    aCtx.fillStyle = faceHollowGrad;
    aCtx.beginPath();
    aCtx.ellipse(innerW * 0.5, headCy - innerY, voidHalfW * 1.15, voidHalfH * 0.75, 0, 0, Math.PI * 2);
    aCtx.fill();

    // 2. Clear Body Corridor (Down to Bottom)
    const bodyHollowGrad = aCtx.createRadialGradient(
      innerW * 0.5,
      innerH * 0.65,
      voidHalfW * 0.5,
      innerW * 0.5,
      innerH * 0.65,
      voidHalfW * 1.25
    );
    bodyHollowGrad.addColorStop(0, "rgba(0,0,0,1)");
    bodyHollowGrad.addColorStop(0.8, "rgba(0,0,0,0.9)");
    bodyHollowGrad.addColorStop(1, "rgba(0,0,0,0)");

    aCtx.fillStyle = bodyHollowGrad;
    aCtx.beginPath();
    aCtx.ellipse(innerW * 0.5, innerH * 0.65, voidHalfW * 1.25, voidHalfH * 0.85, 0, 0, Math.PI * 2);
    aCtx.fill();

    aCtx.restore();

    // 5. BLEND THE SURROUNDING AURA ONTO THE MAIN CANVAS
    ctx.save();
    ctx.globalCompositeOperation = (portraitConfig.blendMode || "screen") as GlobalCompositeOperation;
    ctx.drawImage(auraLayer, innerX, innerY);
    ctx.restore();
  }

  // 6. LAYER 3: VINTAGE POLAROID / FILM GRAIN & EXPOSURE VIGNETTE
  const grainMul = ((portraitConfig.filmGrainStrength ?? 50) / 100);
  if (grainMul > 0.05) {
    ctx.save();
    const grainCount = Math.min(5000, Math.floor((innerW * innerH) / 150 * grainMul));
    for (let g = 0; g < grainCount; g++) {
      const gx = innerX + prng.range(0, innerW);
      const gy = innerY + prng.range(0, innerH);
      const gSize = prng.range(0.8, 1.5);
      const gAlpha = prng.range(0.015, 0.055) * grainMul;
      ctx.fillStyle = prng.next() > 0.5 ? `rgba(255,255,255,${gAlpha * 1.5})` : `rgba(0,0,0,${gAlpha * 2})`;
      ctx.fillRect(gx, gy, gSize, gSize);
    }

    // Classic subtle outer edge vignette
    const vignette = ctx.createRadialGradient(
      cx,
      cy,
      innerW * 0.42,
      cx,
      cy,
      innerW * 0.78
    );
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.32)");
    ctx.fillStyle = vignette;
    ctx.fillRect(innerX, innerY, innerW, innerH);

    ctx.restore();
  }

  ctx.restore(); // end inner photo clip

  // 7. Polaroid Chin Caption (If Polaroid Mode is on)
  if (isPolaroid) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(40, 40, 45, 0.85)";
    ctx.font = "italic 400 24px 'Cinzel Decorative', 'Playfair Display', serif";
    ctx.fillText(
      auraConfig.archetype || "Aura Study",
      totalW / 2,
      totalH - padBottom * 0.45
    );

    ctx.fillStyle = "rgba(40, 40, 45, 0.5)";
    ctx.font = "500 13px 'Space Mono', monospace";
    ctx.letterSpacing = "3px";
    const code = `${primaryDef.name.toUpperCase()} · ${secondaryDef.name.toUpperCase()} · ${accentDef.name.toUpperCase()}`;
    ctx.fillText(code, totalW / 2, totalH - padBottom * 0.22);
    ctx.restore();
  }

  ctx.restore();
}
