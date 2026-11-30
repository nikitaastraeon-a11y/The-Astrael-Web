import { describe, expect, it, beforeEach } from "vitest";
import { bigThree, birthInstant, chartOrNull, deletePerson, groupOf, orderRef, orderStatus, ordersFor, peopleFor, relationLabel, savePerson, type StoredOrder } from "@/lib/account";

// Reference: live Astraeon Swiss Ephemeris API, /chart for 1992-03-14 06:45 Asia/Kolkata,
// New Delhi (28.6139, 77.209), Lahiri. The Sun sits at 29.97° Aquarius, right on a cusp.
const birth = { date: "1992-03-14", time: "06:45", city: "New Delhi", lat: 28.6139, lng: 77.209, timezone: "Asia/Kolkata" };
const API = { Lagna: 333.2165, Moon: 85.361, Sun: 329.9655 };

describe("bigThree", () => {
  it("converts local birth time to UTC with the city's zone", () => {
    expect(birthInstant(birth).toISOString()).toBe("1992-03-14T01:15:00.000Z");
  });
  it.each(bigThree(birth).map((p) => [p.label, p] as const))("%s matches the API", (label, p) => {
    const lon = WESTERN.indexOf(p.sign) * 30 + p.degree;
    const diff = Math.abs(((lon - API[label as keyof typeof API] + 540) % 360) - 180);
    expect(diff).toBeLessThan(0.1);
  });
  it("names the API's signs and Moon nakshatra", () => {
    const [lagna, moon, sun] = bigThree(birth);
    expect([lagna.sign, moon.sign, sun.sign]).toEqual(["Pisces", "Gemini", "Aquarius"]);
    expect([lagna.rashi, moon.rashi, sun.rashi]).toEqual(["Meena", "Mithuna", "Kumbha"]);
    expect(moon.nakshatra).toBe("Punarvasu");
  });
});
const WESTERN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

describe("orders", () => {
  const base = { currency: "USD", region: "US", totalUsd: 10 } as const;
  beforeEach(() => {
    localStorage.setItem("the-astrael.demo.v1.orders", JSON.stringify([
      { ...base, id: "aaaaaaaa-1111", date: "2026-01-01T00:00:00Z", email: "a@x.com", items: [{ id: "letters", title: "Letters" }] },
      { ...base, id: "bbbbbbbb-2222", date: "2026-02-01T00:00:00Z", email: "a@x.com", items: [{ id: "4539195849", title: "Forecast" }] },
      { ...base, id: "cccccccc-3333", date: "2026-03-01T00:00:00Z", email: "b@x.com", items: [] },
    ]));
  });
  it("lists only the account's orders, newest first", () => {
    expect(ordersFor("a@x.com").map((o) => o.id)).toEqual(["bbbbbbbb-2222", "aaaaaaaa-1111"]);
  });
  it("marks readings received and digital purchases complete", () => {
    const [reading, digital] = ordersFor("a@x.com");
    expect(orderStatus(reading)).toBe("received");
    expect(orderStatus(digital)).toBe("complete");
    expect(orderStatus({ ...reading, status: "delivered" } as StoredOrder & { status: "delivered" })).toBe("delivered");
  });
  it("gives a short stable reference", () => {
    expect(orderRef({ id: "bbbbbbbb-2222" })).toBe("ASTR-BBBBBB");
  });
});

describe("birth time unknown", () => {
  it("drops the Lagna and names both signs when the Moon or Sun changes sign that day", () => {
    // The Moon is at 25° Gemini at 06:45 IST and enters Cancer that afternoon;
    // the Sun, at 29.97° Aquarius, enters Pisces the same morning.
    const cells = bigThree(birth, true);
    expect(cells.map((c) => c.label)).toEqual(["Moon", "Sun"]);
    expect(cells[0].rashi).toBe("Mithuna or Karka");
    expect(cells[0].uncertain).toBe(true);
    expect(cells[1].rashi).toBe("Kumbha or Meena");
  });
  it("names a single sign when nothing changes that day", () => {
    const [moon, sun] = bigThree({ ...birth, date: "1992-03-15" }, true);
    expect(sun.uncertain).toBeUndefined();
    expect(sun.rashi).toBe("Meena");
    expect(moon.rashi).toBe("Karka");
  });
});

describe("saved people", () => {
  const me = { id: "me", email: "me@x.com", full_name: "Me" };
  const birthOf = (date: string) => ({ ...birth, date });
  beforeEach(() => localStorage.clear());
  it("saves, sorts by group then name, edits and deletes", () => {
    savePerson(me, { name: "Ravi", relation: "Colleague", birth: birthOf("1990-01-01"), timeUnknown: false });
    const mom = savePerson(me, { name: "Usha", relation: "Mother", birth: birthOf("1965-05-05"), timeUnknown: true });
    savePerson(me, { name: "Anil", relation: "Father", birth: birthOf("1962-02-02"), timeUnknown: false });
    expect(peopleFor(me).map((p) => p.name)).toEqual(["Anil", "Usha", "Ravi"]);
    savePerson(me, { ...mom, name: "Usha Rao" });
    expect(peopleFor(me).find((p) => p.id === mom.id)?.name).toBe("Usha Rao");
    expect(peopleFor(me)).toHaveLength(3);
    deletePerson(me, mom.id);
    expect(peopleFor(me).map((p) => p.name)).toEqual(["Anil", "Ravi"]);
  });
  it("groups relations and labels custom ones", () => {
    expect([groupOf("Son"), groupOf("Ex-partner"), groupOf("Client"), groupOf("Neighbour")]).toEqual(["Family", "Partner", "Work", "Other"]);
    expect(relationLabel({ relation: "Other", label: "Neighbour" })).toBe("Neighbour");
    expect(relationLabel({ relation: "Son" })).toBe("Son");
  });
});

describe("chartOrNull", () => {
  it("returns null instead of throwing for an unreadable time zone", () => {
    expect(chartOrNull({ ...birth, timezone: "Asia/Nowhere" })).toBeNull();
    expect(chartOrNull(birth)).toHaveLength(3);
  });
});
