import { describe, expect, it } from "vitest";
import { skyBodies } from "@/lib/birthsky/astro";
import { clockTime, riseSet } from "@/components/starmap/riseSet";

const DELHI = { lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" };
const at = (d: Date, name: string) => skyBodies(d).find(b => b.name === name)!;
const minutes = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

describe("riseSet", () => {
  it("puts Delhi's 27 June 1996 sunset near 19:23 and the next sunrise near 05:25 IST", () => {
    const date = new Date("1996-06-27T17:00:00Z"); // 22:30 IST, after dark
    const sun = at(date, "Sun");
    const rs = riseSet(sun.ra, sun.dec, DELHI.lat, DELHI.lon, date, -0.833, d => at(d, "Sun"));
    expect(rs.kind).toBe("normal");
    if (rs.kind !== "normal") return;
    expect(rs.up).toBe(false);
    expect(Math.abs(minutes(clockTime(rs.set, DELHI.tz)) - minutes("19:23"))).toBeLessThanOrEqual(4);
    expect(Math.abs(minutes(clockTime(rs.rise, DELHI.tz)) - minutes("05:25"))).toBeLessThanOrEqual(4);
  });

  it("calls Polaris circumpolar from London and Canopus never-rising from London", () => {
    const date = new Date("2000-01-01T00:00:00Z");
    expect(riseSet(37.95, 89.26, 51.5, -0.13, date).kind).toBe("circumpolar");
    expect(riseSet(95.99, -52.7, 51.5, -0.13, date).kind).toBe("never");
  });
});
