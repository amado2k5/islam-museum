// DIVE: the diver's lamp, the window of sky and the row of materials (review of 8 December 2026, task 7).
//
// The lamp used to follow the inverse square from a point, so a thing at arm's length took over thirty times the
// light of a thing four metres off and bleached to white; and nothing closed the eye on it. These are the rules that replaced
// that, tested as numbers: the pictures they are judged by are in docs/gaming/evidence/dive/.
import { describe, expect, it } from "vitest";
import { MATERIALS } from "../src/view/court/court";
import { LAMP, lampBeam, lampEye, lampFalloff } from "../src/view/lamp";
import { IOR, WINDOW } from "../src/view/optics";

describe("the diver's lamp", () => {
  it("is stated for a thing four metres off, and falls with distance beyond it", () => {
    expect(lampFalloff(LAMP.far)).toBeCloseTo(1, 12);
    let last = Infinity;
    for (const d of [0.1, 0.3, 0.7, 1.5, 4, 8, 16]) {
      expect(lampFalloff(d)).toBeLessThan(last);
      last = lampFalloff(d);
    }
    // far off it falls by the power it states (twice the distance: 2^-(2 * power))
    expect(lampFalloff(64) / lampFalloff(32)).toBeCloseTo(2 ** (-2 * LAMP.power), 3);
  });

  it("stops rising near the hand: at arm's length it is a third of what a point would throw, and at the glass it is bounded", () => {
    const point = (d: number): number => (LAMP.far / d) ** 2;
    expect(lampFalloff(0.7)).toBeLessThan(point(0.7) / 3);
    expect(lampFalloff(0.3)).toBeLessThan(point(0.3) / 8);
    expect(lampFalloff(0)).toBeLessThan(30);
    expect(Number.isFinite(lampFalloff(0))).toBe(true);
  });

  it("has a bright middle and a dim round, and nothing darker than the round", () => {
    expect(lampBeam(0)).toBeCloseTo(1, 12);
    expect(lampBeam(LAMP.spot[1])).toBeCloseTo(1, 12);
    expect(lampBeam(LAMP.spot[0])).toBeCloseTo(LAMP.round, 12);
    expect(lampBeam(70)).toBeCloseTo(LAMP.round, 12);
    let last = 1;
    for (let deg = 0; deg <= 40; deg += 2) {
      expect(lampBeam(deg)).toBeLessThanOrEqual(last + 1e-12);
      last = lampBeam(deg);
    }
  });

  it("closes the eye on what it lights, so that nothing matt is given to the eye brighter than the mark", () => {
    expect(lampEye(0)).toBe(1);
    let last = 0;
    for (const d of [16, 8, 4, 1.5, 0.7, 0.3, 0.1]) {
      const lit = LAMP.night * lampFalloff(d);
      const given = lit * lampEye(lit);
      // nearer is still brighter (the eye never turns a near thing darker than a far one), but never past the mark
      expect(given).toBeGreaterThan(last);
      expect(given).toBeLessThan(LAMP.eye);
      last = given;
    }
    // a wall at arm's length is given to the eye less than twice as bright as one four metres off; by the square
    // alone it was over thirty times ((4 / 0.7) squared)
    const near = LAMP.night * lampFalloff(0.7);
    const far = LAMP.night * lampFalloff(4);
    expect((near * lampEye(near)) / (far * lampEye(far))).toBeLessThan(2);
  });

  it("is strongest in the dark, less in the deep by day, and by day in the shallows only a fill for what is in shade", () => {
    expect(LAMP.night).toBeGreaterThan(LAMP.deep);
    expect(LAMP.deep).toBeGreaterThan(LAMP.fill * 20);
    // the fill hardly closes the eye: by day a view keeps the brightness the depth gives it (from two metres off to
    // a part in a thousand, at arm's length to a fiftieth, and with the glass against a wall to a tenth)
    expect(lampEye(LAMP.fill * lampFalloff(2))).toBeGreaterThan(0.998);
    expect(lampEye(LAMP.fill * lampFalloff(0.7))).toBeGreaterThan(0.98);
    expect(lampEye(LAMP.fill * lampFalloff(0))).toBeGreaterThan(0.9);
  });
});

describe("what a mirror sees under water", () => {
  it("is the sky only inside the window: 48.6 degrees off straight up, by the water's index", () => {
    expect(IOR).toBeCloseTo(1.333, 3);
    expect((Math.acos(WINDOW) * 180) / Math.PI).toBeCloseTo((Math.asin(1 / IOR) * 180) / Math.PI, 9);
    expect((Math.acos(WINDOW) * 180) / Math.PI).toBeCloseTo(48.6, 1);
  });
});

describe("the row of materials in the room", () => {
  it("stands its samples apart, each a slab taller than wide with a ball clear in front of it", () => {
    expect(MATERIALS.step).toBeGreaterThan(MATERIALS.wide);
    expect(MATERIALS.tall).toBeGreaterThan(MATERIALS.wide);
    // (the slab is 0.07 m thick about the row's line; the ball stands before it and does not touch it)
    expect(MATERIALS.before - MATERIALS.ball).toBeGreaterThan(0.035);
    // and a ball is small enough to be seen whole at a hand's distance (0.3 m) in a view 62 degrees high
    expect(MATERIALS.ball).toBeLessThan(0.3 * Math.tan((31 * Math.PI) / 180));
  });
});
