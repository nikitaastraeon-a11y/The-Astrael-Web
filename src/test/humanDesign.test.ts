import { describe, expect, it } from "vitest";
import { calculateHumanDesign, CHANNELS, designMoment, GATE_CENTER, gateAt } from "@/lib/humanDesign";
import { GATE_NAMES } from "@/components/humandesign/humanDesignData";

const input = { id: "t", name: "T", birthDate: "", birthTime: "", birthPlace: "" };

describe("Human Design calculation", () => {
  it("maps the wheel: gate 41 starts at 2° Aquarius, gate 25 at 28°15' Pisces", () => {
    expect(gateAt(302.01)).toEqual({ gate: 41, line: 1 });
    expect(gateAt(358.3).gate).toBe(25);
    expect(gateAt(301.99)).toEqual({ gate: 60, line: 6 });
  });

  it("puts every gate in the same centre as the bodygraph data", () => {
    for (let g = 1; g <= 64; g++) expect(GATE_CENTER[g], `gate ${g}`).toBe(GATE_NAMES[g].center);
    expect(CHANNELS).toHaveLength(36);
  });

  it("finds the design moment 88° of Sun before birth", () => {
    const birth = new Date("1948-04-09T05:14:00Z");
    const days = (birth.getTime() - designMoment(birth).getTime()) / 86400000;
    expect(days).toBeGreaterThan(85);
    expect(days).toBeLessThan(93);
  });

  // Ra Uru Hu, 9 April 1948, 00:14 in Montreal: the published 5/1 Splenic Manifestor,
  // Left Angle Cross of the Clarion (51/57 | 61/62).
  it("reproduces Ra Uru Hu's published chart", () => {
    const chart = calculateHumanDesign(new Date("1948-04-09T05:14:00Z"), input);
    expect(chart.type).toBe("MANIFESTOR");
    expect(chart.authority).toBe("Splenic");
    expect(chart.profile).toBe("5/1");
    expect(chart.incarnationCross).toBe("Left Angle Cross (51/57 | 61/62)");
  });

  // Barack Obama, 4 August 1961, 19:24 in Honolulu: 6/2 Projector, Left Angle Cross of Refinement (33/19 | 2/1).
  it("reproduces Barack Obama's published chart", () => {
    const chart = calculateHumanDesign(new Date("1961-08-05T05:24:00Z"), input);
    expect(chart.type).toBe("PROJECTOR");
    expect(chart.profile).toBe("6/2");
    expect(chart.incarnationCross).toBe("Left Angle Cross (33/19 | 2/1)");
  });
});
