import { unlockArtwork } from "@/lib/commerce";
/**
 * High-Resolution Export Engine for Vedic Aura Artwork
 *
 * Renders full 300 DPI equivalent print-ready files (2400 × 3200 px or larger)
 * with automatic file naming (e.g. Nikita_AuraCard.png, Nikita_AuraPortrait.png).
 */

import { generateAuraArtwork } from "./engine";
import { generateAuraPortrait } from "./portrait";
import { AURA_PALETTE } from "./palette";
import type { AuraConfig, AuraPortraitConfig, AuraStudioMode, CustomerInfo } from "./types";

export interface ExportOptions {
  mode: AuraStudioMode;
  auraConfig: AuraConfig;
  portraitConfig: AuraPortraitConfig;
  customer: CustomerInfo;
  format: "png" | "jpg";
  customWidth?: number;
  customHeight?: number;
}

export function generateFileName(
  customerName: string,
  mode: AuraStudioMode,
  format: "png" | "jpg"
): string {
  const sanitized = (customerName || "Vedic")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_");
  const suffix = mode === "card" ? "AuraCard" : "AuraPortrait";
  return `${sanitized}_${suffix}.${format}`;
}

/**
 * Renders a full high-resolution canvas offscreen and initiates download
 */
export async function downloadHighResAuraArtwork(options: ExportOptions): Promise<void> {
  const {
    mode,
    auraConfig,
    portraitConfig,
    customer,
    format,
    customWidth = 2400,
    customHeight = 3200,
  } = options;

  const design = { mode, config: mode === "card" ? auraConfig : portraitConfig, customer };
  if (!(await unlockArtwork("aura:" + JSON.stringify(design)))) return;

  const offscreen = document.createElement("canvas");
  offscreen.width = customWidth;
  offscreen.height = customHeight;
  const ctx = offscreen.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas 2D context");

  if (mode === "card") {
    // 1. Generate base organic aura artwork at 2400x3200
    generateAuraArtwork({
      canvas: offscreen,
      config: auraConfig,
      customDimensions: { width: customWidth, height: customHeight },
    });

    // 2. If full-card mode, render editorial typography overlays onto high-res canvas
    if (auraConfig.cardDisplayMode === "full-card") {
      renderEditorialCardTypography(ctx, customWidth, customHeight, auraConfig, customer);
    }
  } else {
    // Mode B: Portrait
    const img = portraitConfig.imageElement;
    if (img) {
      const imgAspect = img.width / img.height;
      const targetH = Math.max(3200, img.height);
      const targetW = portraitConfig.showPolaroidFrame ? Math.round(targetH * 0.75) : Math.round(targetH * imgAspect);

      offscreen.width = targetW;
      offscreen.height = targetH;

      generateAuraPortrait({
        canvas: offscreen,
        image: img,
        auraConfig,
        portraitConfig,
        customWidth: targetW,
        customHeight: targetH,
      });
    } else {
      generateAuraPortrait({
        canvas: offscreen,
        image: null,
        auraConfig,
        portraitConfig,
        customWidth: customWidth,
        customHeight: customHeight,
      });
    }
  }

  // Convert to blob and download
  const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
  const quality = format === "jpg" ? 0.95 : 1.0;

  const dataUrl = offscreen.toDataURL(mimeType, quality);
  const fileName = generateFileName(customer.name, mode, format);

  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Renders high-res editorial typography onto canvas with granular toggle support
 */
function renderEditorialCardTypography(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: AuraConfig,
  customer: CustomerInfo
): void {
  const t = config.textConfig;
  if (!t) return;

  ctx.save();

  const isDark = config.cardTheme === "velvet-dark";
  const textColor = isDark ? "#FFFFFF" : "#1A1A1A";
  const subtextColor = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(26, 26, 26, 0.6)";
  const metaColor = isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(26, 26, 26, 0.4)";
  const accentColor = isDark ? "rgba(255, 255, 255, 0.85)" : "#735B1D";

  // Top header
  if (t.showHeader) {
    ctx.textAlign = "center";
    ctx.fillStyle = metaColor;
    ctx.font = "500 24px 'Space Mono', monospace";
    ctx.letterSpacing = "6px";
    ctx.fillText(t.headerText || "THE ASTRAEL · VEDIC ENERGETIC STUDY", width / 2, height * 0.08);
  }

  if (t.showName) {
    ctx.textAlign = "center";
    ctx.fillStyle = textColor;
    ctx.font = "400 38px 'Cinzel', 'Playfair Display', serif";
    ctx.letterSpacing = "4px";
    ctx.fillText(
      t.nameText || (customer.name ? customer.name.toUpperCase() : "YOUR AURA"),
      width / 2,
      height * 0.115
    );

    // Subtle thin decorative line
    ctx.strokeStyle = metaColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.42, height * 0.135);
    ctx.lineTo(width * 0.58, height * 0.135);
    ctx.stroke();
  }

  // Bottom Editorial Section
  const bottomY = height * 0.82;

  // Archetype
  if (t.showArchetype) {
    ctx.textAlign = "center";
    ctx.fillStyle = textColor;
    ctx.font = "italic 400 48px 'Cinzel Decorative', 'Playfair Display', serif";
    ctx.letterSpacing = "2px";
    ctx.fillText(t.archetypeText || config.archetype || "The Intuitive Observer", width / 2, bottomY);
  }

  // Aura Code Summary
  if (t.showAuraCode) {
    const primaryName = AURA_PALETTE[config.primaryColor]?.name.toUpperCase() || "INDIGO";
    const secondaryName = AURA_PALETTE[config.secondaryColor]?.name.toUpperCase() || "BLUE";
    const accentName = AURA_PALETTE[config.accentColor]?.name.toUpperCase() || "GOLD";
    const defaultAuraCode = `AURA CODE: ${primaryName} · ${secondaryName} · ${accentName}`;

    ctx.textAlign = "center";
    ctx.fillStyle = accentColor;
    ctx.font = "600 26px 'Space Mono', monospace";
    ctx.letterSpacing = "5px";
    ctx.fillText(t.auraCodeText || defaultAuraCode, width / 2, bottomY + 50);
  }

  // Color Grid / Metadata Row
  if (t.showColorGrid) {
    const primaryName = AURA_PALETTE[config.primaryColor]?.name.toUpperCase() || "INDIGO";
    const secondaryName = AURA_PALETTE[config.secondaryColor]?.name.toUpperCase() || "BLUE";
    const accentName = AURA_PALETTE[config.accentColor]?.name.toUpperCase() || "GOLD";

    const colY = bottomY + 110;
    const col1X = width * 0.26;
    const col2X = width * 0.50;
    const col3X = width * 0.74;

    ctx.textAlign = "center";

    // Primary
    ctx.fillStyle = metaColor;
    ctx.font = "500 20px 'Space Mono', monospace";
    ctx.letterSpacing = "2px";
    ctx.fillText("PRIMARY RESONANCE", col1X, colY);
    ctx.fillStyle = subtextColor;
    ctx.font = "600 24px 'Space Mono', monospace";
    ctx.fillText(primaryName, col1X, colY + 32);

    // Secondary
    ctx.fillStyle = metaColor;
    ctx.font = "500 20px 'Space Mono', monospace";
    ctx.fillText("SECONDARY FIELD", col2X, colY);
    ctx.fillStyle = subtextColor;
    ctx.font = "600 24px 'Space Mono', monospace";
    ctx.fillText(secondaryName, col2X, colY + 32);

    // Accent
    ctx.fillStyle = metaColor;
    ctx.font = "500 20px 'Space Mono', monospace";
    ctx.fillText("ACCENT FORCE", col3X, colY);
    ctx.fillStyle = subtextColor;
    ctx.font = "600 24px 'Space Mono', monospace";
    ctx.fillText(accentName, col3X, colY + 32);
  }

  // Footer Disclaimer & Seed Stamp
  if (t.showFooter) {
    ctx.textAlign = "center";
    ctx.fillStyle = metaColor;
    ctx.font = "400 18px 'Space Mono', monospace";
    ctx.letterSpacing = "2px";
    ctx.fillText(
      t.footerText || `SEED #${config.seed} · MOVEMENT: ${config.movement.toUpperCase()} · SYMBOLIC VEDIC ARTWORK`,
      width / 2,
      height * 0.95
    );
  }

  ctx.restore();
}
