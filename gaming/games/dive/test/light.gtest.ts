// DIVE: the diver's lamp, the window of sky and the row of materials (review of 8 December 2026, task 7).
//
// The lamp used to follow the inverse square from a point, so a thing at arm's length took over thirty times the
// light of a thing four metres off and bleached to white; and nothing closed the eye on it. These are the rules that replaced
// that, tested as numbers: the pictures they are judged by are in docs/gaming/evidence/dive/.
import { describe, expect, it } from "vitest";
import { MATERIALS } from "../src/view/court/court";
import { LAMP, LAMP_MODES, lampBeam, lampEye, lampFalloff, lampLit, lampNeed, lampStrength } from "../src/view/lamp";
import { CAPILLARY, IOR, WINDOW } from "../src/view/optics";
import { CAUSTIC } from "../src/view/sea";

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

  it("is strongest in the dark and less in the deep by day; by day in the shallows it is off", () => {
    expect(LAMP.night).toBeGreaterThan(LAMP.deep);
    expect(LAMP.deep).toBeGreaterThan(0);
    // (a fill for what is in shade was tried with task 7 and taken out with task 8: at arm's length it showed as a
    // glint on glazed tile in full sun; nothing of it is left in the law)
    expect(Object.keys(LAMP)).not.toContain("fill");
    // and with no lamp the eye is open
    expect(lampEye(0)).toBe(1);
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

describe("the waves' light, by stated numbers (review of 8 December 2026, D10 and D11)", () => {
  it("smears a line of focused light by the sun's own breadth, and by a further smear that is the smaller of the two", () => {
    // the sun is a disc 0.53 degrees across; in water its rays lie closer together by the water's index
    const radius = (((0.53 / 2) * Math.PI) / 180 / IOR) * 1;
    expect(CAUSTIC.sun).toBeCloseTo(radius, 4);
    expect(CAUSTIC.scatter).toBeGreaterThan(0);
    expect(CAUSTIC.scatter).toBeLessThan(CAUSTIC.sun);
  });

  it("fades the pattern with depth: about two thirds of its contrast at the court's floor, and not gone at thirty metres", () => {
    const kept = (depth: number): number => Math.exp(-CAUSTIC.fade * depth);
    // (the court's floor lies 9.85 m down)
    expect(kept(9.85)).toBeGreaterThan(0.6);
    expect(kept(9.85)).toBeLessThan(0.8);
    expect(kept(30)).toBeGreaterThan(0.25);
  });

  it("keeps part of the pattern on a face that lies along the sun's ray, and all of it on one that faces the ray", () => {
    expect(CAUSTIC.steep[0]).toBeGreaterThan(0);
    expect(CAUSTIC.steep[0]).toBeLessThan(CAUSTIC.steep[1]);
    expect(CAUSTIC.steep[1]).toBeLessThan(1);
    expect(CAUSTIC.least).toBeGreaterThan(0);
    expect(CAUSTIC.least).toBeLessThan(1);
  });

  it("gathers the light in patches: the floor's pattern a little stronger and weaker, a shaft there or all but gone", () => {
    const [from, to, most] = CAUSTIC.gather.shaft;
    expect(from).toBeLessThan(to);
    expect(most).toBeGreaterThan(1);
    expect(CAUSTIC.gather.floor).toBeGreaterThan(0);
    expect(CAUSTIC.gather.floor).toBeLessThan(1);
    // a patch is wider than the pattern's own lines by far, and smaller than the court
    expect(CAUSTIC.gather.across).toBeGreaterThan(5);
    expect(CAUSTIC.gather.across).toBeLessThan(60);
  });

  it("gives the ripples no texture carries a slope under what the whole sea has in a light wind", () => {
    // Cox and Munk: the mean square slope of a sea under a wind of U metres a second is 0.003 + 0.00512 U
    const whole = Math.sqrt(0.003 + 0.00512 * 4);
    expect(CAPILLARY).toBeGreaterThan(0);
    expect(CAPILLARY).toBeLessThan(whole / 2);
  });
});

describe("the lamp's switch", () => {
  it("is not wanted by day in the shallows, and is wanted in the deep, in the dark and in a dim place", () => {
    expect(lampNeed(1.1, 10)).toBe(0);
    expect(lampNeed(1.1, 10, 0)).toBe(0);
    expect(lampNeed(1.1, 26)).toBeCloseTo(LAMP.deep, 6);
    expect(lampNeed(8, 5)).toBeCloseTo(LAMP.night, 6);
    expect(lampNeed(0.8, 10, 1)).toBeCloseTo(LAMP.dusk, 6);
    // (the dusk of a deep place asks for more than the depth alone does)
    expect(LAMP.dusk).toBeGreaterThan(LAMP.deep);
    let last = 0;
    for (let d = 0; d <= 1; d += 0.1) {
      expect(lampNeed(0.8, 10, d)).toBeGreaterThanOrEqual(last);
      last = lampNeed(0.8, 10, d);
    }
  });
  it("comes on by itself in dim water and goes out again in bright, with a gap between so it does not flicker", () => {
    expect(LAMP.on).toBeGreaterThan(LAMP.off);
    expect(lampLit("auto", false, LAMP.on + 0.01)).toBe(true);
    expect(lampLit("auto", false, LAMP.on - 0.01)).toBe(false);
    // once lit it stays lit through the gap, and goes out under it
    expect(lampLit("auto", true, (LAMP.on + LAMP.off) / 2)).toBe(true);
    expect(lampLit("auto", false, (LAMP.on + LAMP.off) / 2)).toBe(false);
    expect(lampLit("auto", true, LAMP.off - 0.01)).toBe(false);
    // a diver going down to the observatory and coming back up to the arrival
    let lit = false;
    const seen: boolean[] = [];
    for (const [depth, dusk] of [[10, 0], [16, 0.2], [22, 0.8], [26, 1], [22, 0.8], [16, 0.2], [10, 0]] as const) {
      lit = lampLit("auto", lit, lampNeed(0.9, depth, dusk));
      seen.push(lit);
    }
    expect(seen[0]).toBe(false);
    expect(seen[3]).toBe(true);
    expect(seen[6]).toBe(false);
  });
  it("obeys the diver's hand over itself, either way", () => {
    expect([...LAMP_MODES]).toEqual(["auto", "on", "off"]);
    expect(lampLit("on", false, 0)).toBe(true);
    expect(lampLit("off", true, LAMP.night)).toBe(false);
    // by hand in bright water it still gives a light worth having; in the dark it gives what the dark asks
    expect(lampStrength("on", 0)).toBe(LAMP.hand);
    expect(lampStrength("on", LAMP.night)).toBe(LAMP.night);
    expect(lampStrength("auto", 1.7)).toBe(1.7);
  });
});
