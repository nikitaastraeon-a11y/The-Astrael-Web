import { describe, expect, it } from "vitest";
import { eclipticLongitudes, skyBodies } from "@/lib/birthsky/astro";

describe("skyBodies", () => {
  const date = new Date("1996-06-27T17:00:00Z");
  const bodies = skyBodies(date);
  const byName = Object.fromEntries(bodies.map(b => [b.name, b]));

  it("includes every planet, Pluto and both nodes", () => {
    for (const n of ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Rahu", "Ketu"]) {
      expect(byName[n], n).toBeDefined();
    }
  });

  it("agrees with eclipticLongitudes for every shared body", () => {
    for (const ref of eclipticLongitudes(date)) {
      const diff = Math.abs(((byName[ref.name].lon - ref.lon + 540) % 360) - 180);
      expect(diff, ref.name).toBeLessThan(0.01);
    }
  });

  it("puts Ketu opposite Rahu and marks both retrograde", () => {
    expect(Math.abs(((byName.Ketu.lon - byName.Rahu.lon + 360) % 360) - 180)).toBeLessThan(1e-9);
    expect(byName.Rahu.retrograde && byName.Ketu.retrograde).toBe(true);
  });

  it("gives plausible magnitudes", () => {
    expect(byName.Venus.mag).toBeLessThan(-3.5);
    expect(byName.Jupiter.mag).toBeLessThan(-1.5);
    expect(byName.Neptune.mag).toBeGreaterThan(7.5);
    expect(byName.Pluto.mag).toBeGreaterThan(13);
  });

  it("flags known 1996 retrogrades (Jupiter, Uranus, Neptune, Pluto were retrograde in late June)", () => {
    for (const n of ["Jupiter", "Uranus", "Neptune", "Pluto"]) expect(byName[n].retrograde, n).toBe(true);
    expect(byName.Sun.retrograde).toBe(false);
  });
});
