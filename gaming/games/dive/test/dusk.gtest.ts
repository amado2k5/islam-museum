// How the day's light fades with depth and comes back on the way up, and how far the eye is let open in the dim.
import { describe, expect, it } from "vitest";
import { DUSK, DUSK_LEAST, DUSK_MOST, KNEE, SEA_DUSK, duskEye, seaDusk } from "../src/view/dusk";
import { LAMP, lampNeed } from "../src/view/lamp";

describe("the dusk of the sea by depth", () => {
  it("is none in the upper sea, where the reef's top and the court are", () => {
    for (const d of [0, 5, 12, 20, 30, SEA_DUSK[0]![0]]) expect(seaDusk(d)).toBe(0);
    expect(seaDusk(-3)).toBe(0);
  });
  it("deepens with every metre below that, and never lightens going down", () => {
    let last = 0;
    for (let d = 30; d <= 70; d += 0.5) {
      const v = seaDusk(d);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
    expect(seaDusk(40)).toBeGreaterThan(0);
    expect(seaDusk(46)).toBeGreaterThan(seaDusk(40));
  });
  it("is the pitch dark from the low fifties down, and no more than that below", () => {
    expect(seaDusk(52)).toBe(DUSK_MOST);
    expect(seaDusk(90)).toBe(DUSK_MOST);
  });
  it("comes back the same way going up: it is read from the depth alone", () => {
    const down = [34, 40, 46, 50, 55].map(seaDusk);
    const up = [55, 50, 46, 40, 34].map(seaDusk).reverse();
    expect(up).toEqual(down);
  });
  it("has no jump in it", () => {
    for (let d = 30; d < 60; d += 0.1) expect(Math.abs(seaDusk(d + 0.1) - seaDusk(d))).toBeLessThan(0.05);
  });
});

describe("the eye in the dusk", () => {
  it("is wide open where there is no dusk, and closes steadily to the whole dusk of a shaded place", () => {
    expect(duskEye(0)).toBe(1);
    expect(duskEye(1)).toBeCloseTo(1 - DUSK, 12);
    expect(duskEye(-2)).toBe(1);
  });
  it("closes fast past the knee: the pitch dark is some hundreds of times darker than the open sea", () => {
    expect(duskEye(KNEE + 0.01)).toBeLessThan(duskEye(KNEE));
    expect(duskEye(DUSK_MOST)).toBeLessThan(0.01);
    expect(duskEye(DUSK_MOST)).toBeGreaterThanOrEqual(DUSK_LEAST);
    expect(duskEye(99)).toBe(duskEye(DUSK_MOST));
  });
  it("never opens again as the dusk deepens, and has no jump at the knee", () => {
    let last = 1;
    for (let d = 0; d <= DUSK_MOST; d += 0.01) {
      const v = duskEye(d);
      expect(v).toBeLessThanOrEqual(last + 1e-12);
      expect(last - v).toBeLessThan(0.02);
      last = v;
    }
  });
  it("has the diver's lamp fully on in the whole dusk and beyond", () => {
    expect(lampNeed(0, 20, 1)).toBeCloseTo(LAMP.dusk, 9);
    expect(lampNeed(0, 20, DUSK_MOST)).toBeCloseTo(LAMP.dusk, 9);
  });
});
