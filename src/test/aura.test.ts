import { describe, it, expect } from "vitest";
import { AURA_PALETTE, COLOR_OPTIONS, VEDIC_GRAHA_COLORS, hexToRgb, hexToRgba } from "../lib/aura/palette";
import { AuraPRNG, SimplexNoise, generateOrganicBlobPoints } from "../lib/aura/noise";
import { calculateVedicAura, getChakraYOffsets } from "../lib/aura/vedic";
import { generateFileName } from "../lib/aura/export";
import { TEST_AURA_PRESETS } from "../components/aura/AuraPresetsGallery";
import type { CustomerInfo } from "../lib/aura/types";

describe("Aura Palette & Colors", () => {
  it("contains all 10 required base colors with exact hex definitions", () => {
    expect(AURA_PALETTE.red.hex).toBe("#C63B3B");
    expect(AURA_PALETTE.orange.hex).toBe("#D98236");
    expect(AURA_PALETTE.green.hex).toBe("#4D9A72");
    expect(AURA_PALETTE.blue.hex).toBe("#4779B8");
    expect(AURA_PALETTE.indigo.hex).toBe("#514A9D");
    expect(AURA_PALETTE.violet.hex).toBe("#76539C");
    expect(AURA_PALETTE.pink.hex).toBe("#C9829B");
    expect(AURA_PALETTE.gold.hex).toBe("#C9A84E");
    expect(AURA_PALETTE.silver.hex).toBe("#B8BEC8");
    expect(AURA_PALETTE["smoky-grey"].hex).toBe("#686A73");
  });

  it("contains all 9 Vedic Grahas with designated colors and chakras", () => {
    expect(VEDIC_GRAHA_COLORS.sun.hex).toBe("#C9A84E");
    expect(VEDIC_GRAHA_COLORS.moon.hex).toBe("#B8BEC8");
    expect(VEDIC_GRAHA_COLORS.mars.hex).toBe("#C63B3B");
    expect(VEDIC_GRAHA_COLORS.mercury.hex).toBe("#4D9A72");
    expect(VEDIC_GRAHA_COLORS.jupiter.hex).toBe("#D8B83E");
    expect(VEDIC_GRAHA_COLORS.venus.hex).toBe("#C9829B");
    expect(VEDIC_GRAHA_COLORS.saturn.hex).toBe("#514A9D");
    expect(VEDIC_GRAHA_COLORS.rahu.hex).toBe("#76539C");
    expect(VEDIC_GRAHA_COLORS.ketu.hex).toBe("#686A73");
  });

  it("converts hex to valid rgba strings", () => {
    const rgba = hexToRgba("#514A9D", 0.75);
    expect(rgba).toBe("rgba(81, 74, 157, 0.75)");
  });

  it("converts hex to rgb tuples correctly", () => {
    const rgb = hexToRgb("#C63B3B");
    expect(rgb).toEqual([198, 59, 59]);
  });
});

describe("Deterministic PRNG & Noise", () => {
  it("produces deterministic numbers from identical seed", () => {
    const prng1 = new AuraPRNG(42891);
    const prng2 = new AuraPRNG(42891);

    const values1 = [prng1.next(), prng1.next(), prng1.next()];
    const values2 = [prng2.next(), prng2.next(), prng2.next()];

    expect(values1).toEqual(values2);
  });

  it("produces different numbers from different seeds", () => {
    const prng1 = new AuraPRNG(12345);
    const prng2 = new AuraPRNG(98765);

    expect(prng1.next()).not.toEqual(prng2.next());
  });

  it("generates closed organic polygon points", () => {
    const prng = new AuraPRNG(555);
    const noise = new SimplexNoise(prng);
    const points = generateOrganicBlobPoints(300, 300, 100, 100, 16, noise, 1.5, 0.25);

    expect(points.length).toBe(16);
    points.forEach((p) => {
      expect(typeof p.x).toBe("number");
      expect(typeof p.y).toBe("number");
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    });
  });
});

describe("Vedic Astrology Calculation Engine", () => {
  const sampleCustomer: CustomerInfo = {
    name: "Nikita Astraeon",
    dateStr: "1998-04-26",
    timeStr: "21:30",
    place: "Delhi, India",
    displayPlace: "Delhi, India",
    lat: 28.6139,
    lon: 77.209,
    timeZone: "Asia/Kolkata",
  };

  it("calculates aura parameters and 9-graha planetary strengths deterministically", () => {
    const result1 = calculateVedicAura(sampleCustomer);
    const result2 = calculateVedicAura(sampleCustomer);

    expect(result1.primaryColor).toBe(result2.primaryColor);
    expect(result1.movement).toBe(result2.movement);
    expect(result1.archetype).toBe(result2.archetype);
    expect(result1.chakras.length).toBeGreaterThan(0);
    expect(result1.planetaryStrengths).toBeDefined();
    expect(result1.planetaryStrengths.sun).toBeGreaterThanOrEqual(0);
    expect(result1.planetaryStrengths.moon).toBeGreaterThanOrEqual(0);
  });

  it("maps chakras to valid canvas Y offsets between 0 and 1", () => {
    const offsets = getChakraYOffsets(["crown", "heart", "root"]);
    expect(offsets).toHaveLength(3);
    offsets.forEach((off) => {
      expect(off).toBeGreaterThan(0);
      expect(off).toBeLessThan(1);
    });
    // Crown should be higher (smaller Y) than Root (larger Y)
    expect(offsets[0]).toBeLessThan(offsets[2]);
  });
});

describe("Export File Naming", () => {
  it("formats file name correctly for Aura Card", () => {
    const name = generateFileName("Nikita Astraeon", "card", "png");
    expect(name).toBe("Nikita_Astraeon_AuraCard.png");
  });

  it("formats file name correctly for Aura Portrait", () => {
    const name = generateFileName("Nikita", "portrait", "jpg");
    expect(name).toBe("Nikita_AuraPortrait.jpg");
  });
});

describe("Curated Test Presets", () => {
  it("contains all 10 test presets with complete configurations", () => {
    expect(TEST_AURA_PRESETS).toHaveLength(10);
    TEST_AURA_PRESETS.forEach((p) => {
      expect(AURA_PALETTE[p.primary]).toBeDefined();
      expect(AURA_PALETTE[p.secondary]).toBeDefined();
      expect(AURA_PALETTE[p.accent]).toBeDefined();
      expect(p.movement).toBeDefined();
      expect(p.archetype.length).toBeGreaterThan(0);
    });
  });
});
