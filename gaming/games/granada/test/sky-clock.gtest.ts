// The sun over Granada and the five prayers: in their right order, at sensible hours through the year, and the walk
// to the mosque before each prayer and home after it.
import { describe, expect, it } from "vitest";
import { PRAYERS, dayOfYear, prayerTimes, sunAt, towardMosque } from "../src/sim/sky-clock";

describe("the sky clock", () => {
  it("puts the sun highest at noon, highest in June and lowest in December", () => {
    expect(sunAt(172, 12).elevation).toBeGreaterThan(sunAt(172, 9).elevation);
    expect(sunAt(172, 12).elevation).toBeCloseTo(76.3, 0);
    expect(sunAt(355, 12).elevation).toBeCloseTo(29.4, 0);
    expect(sunAt(80, 0).elevation).toBeLessThan(-40);
  });

  it("gives the five prayers in order, every day of the year", () => {
    for (let d = 1; d <= 365; d++) {
      const t = prayerTimes(d);
      const hours = PRAYERS.map((p) => t[p]);
      for (let i = 1; i < hours.length; i++) expect(hours[i]!, `day ${d}`).toBeGreaterThan(hours[i - 1]!);
      expect(t.fajr).toBeGreaterThan(2);
      expect(t.isha).toBeLessThan(23);
    }
  });

  it("matches Granada's times at the equinox, in solar time", () => {
    const t = prayerTimes(80);
    expect(t.fajr).toBeCloseTo(4.5, 0);
    expect(t.dhuhr).toBeCloseTo(12.07, 1);
    expect(t.maghrib).toBeCloseTo(18.05, 1);
    expect(t.isha).toBeCloseTo(19.4, 0);
  });

  it("sends people to the mosque before a prayer, keeps them through it, and brings them home after it", () => {
    const t = prayerTimes(80);
    expect(towardMosque(t.dhuhr - 1, t)).toBeNull();
    const going = towardMosque(t.dhuhr - 0.2, t)!;
    expect(going.prayer).toBe("dhuhr");
    expect(going.going).toBe(true);
    expect(going.at).toBeGreaterThan(0);
    expect(going.at).toBeLessThan(1);
    expect(towardMosque(t.dhuhr + 0.1, t)).toEqual({ prayer: "dhuhr", at: 1, going: true });
    const home = towardMosque(t.dhuhr + 0.6, t)!;
    expect(home.going).toBe(false);
    expect(home.at).toBeLessThan(1);
    expect(towardMosque(t.dhuhr + 1.2, t)).toBeNull();
  });

  it("counts the day of the year", () => {
    expect(dayOfYear(new Date(Date.UTC(1475, 0, 1)))).toBe(1);
    expect(dayOfYear(new Date(Date.UTC(1475, 2, 21)))).toBe(80);
  });
});
