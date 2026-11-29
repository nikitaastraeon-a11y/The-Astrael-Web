import { describe, expect, it } from "vitest";
import { grahasAt, tithiAt } from "../pages/SkyNow";

// Reference: live Astraeon Swiss Ephemeris API, /chart for 2026-11-29 12:00 UTC (Lahiri).
const API: Record<string, [number, string, number]> = {
  Sun: [223.04, "Anuradha", 3], Moon: [110.52, "Ashlesha", 2], Mars: [127.13, "Magha", 3],
  Mercury: [205.66, "Vishakha", 2], Jupiter: [122.49, "Magha", 1], Venus: [182.95, "Chitra", 3],
  Saturn: [343.82, "Uttara Bhadrapada", 4], Rahu: [300.33, "Dhanishta", 3], Ketu: [120.33, "Magha", 1],
};

describe("Sky Now grahas", () => {
  const at = new Date(Date.UTC(2026, 10, 29, 12, 0));
  it.each(grahasAt(at).map((g) => [g.name, g] as const))("%s matches the API", (name, g) => {
    const [lon, nakshatra, pada] = API[name];
    expect(Math.abs(((g.lon - lon + 540) % 360) - 180)).toBeLessThan(0.1);
    expect([g.nakshatra, g.pada]).toEqual([nakshatra, pada]);
  });
  it("gives a tithi", () => { expect(tithiAt(at).name).toBeTruthy(); });
});
