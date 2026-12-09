// The route of the recorder (tools/route.ts): what the second outside review asked to be shown, at a pace the
// diver's body can swim.
import { describe, expect, it } from "vitest";
import { CRUISE } from "../src/ui/diver";
import { GREETING } from "../src/ui/help";
import { does } from "../src/ui/keys";
import { planned, REVIEW } from "../tools/route";

describe("the route of the review's recording (review of 8 December 2026, section 7)", () => {
  it("goes through what the reviewer asked to be shown, in that order: surface, descent, reef, passage, court, astrolabe, free swimming", () => {
    const parts = REVIEW.legs.map((l) => l.part).filter((p): p is string => !!p);
    const asked = ["at the surface", "the descent", "the reef, to the arch", "the passage", "in the court", "the astrolabe", "free swimming"];
    let from = 0;
    for (const name of asked) {
      const k = parts.indexOf(name, from);
      expect(k, name).toBeGreaterThanOrEqual(from);
      from = k + 1;
    }
  });

  it("begins with the eye above the water and never asks for more speed than finning gives", () => {
    expect(REVIEW.start.y).toBeGreaterThan(0);
    expect(REVIEW.start.y).toBeLessThan(3);
    for (const leg of REVIEW.legs) {
      if (!leg.to) continue;
      expect(leg.speed ?? 1).toBeGreaterThan(0);
      expect(leg.speed ?? 1).toBeLessThanOrEqual(CRUISE);
    }
  });

  it("is written to reach its closing stretch before the recorder would cut it short to get there", () => {
    // (the recorder goes to the closing stretch when that many seconds are left of the five minutes; as swum on
    // 9 December 2026 the route came to it at 4:40, three seconds later than it is written to)
    const seconds = planned(REVIEW);
    expect(seconds).toBeGreaterThan(180);
    expect(seconds).toBeLessThan(300 - REVIEW.closingSeconds);
  });

  it("opens the card of controls as it begins and closes it as the diver goes under, with the page's own key", () => {
    const taps = REVIEW.legs.map((l, k) => [k, l.tap, l.part] as const).filter(([, tap]) => tap);
    expect(taps).toEqual([
      [0, "KeyH", "at the surface"],
      [2, "KeyH", "under the surface"],
    ]);
    expect(does("help", "KeyH")).toBe(true);
    // (open for the two stays at the surface: about as long as it stays for a visitor)
    const open = (REVIEW.legs[0]!.hold ?? 0) + (REVIEW.legs[1]!.hold ?? 0);
    expect(Math.abs(open - GREETING)).toBeLessThanOrEqual(1);
  });

  it("ends on one closing stretch, and the stretch after it waits for the end", () => {
    const closing = REVIEW.legs.map((l, k) => (l.closing ? k : -1)).filter((k) => k >= 0);
    expect(closing.length).toBe(1);
    expect(closing[0]).toBe(REVIEW.legs.length - 2);
    expect(REVIEW.legs[REVIEW.legs.length - 1]!.hold).toBeGreaterThanOrEqual(300);
  });

  it("comes no nearer the tiled wall than the diver's body can, and stops a metre from the instrument", () => {
    // (the far wall's inner face stands at z 372.6; the instrument at 2.9, -8.55, 376.3)
    const wall = REVIEW.legs.filter((l) => l.to && l.to[2] !== null && l.to[2] < 374);
    expect(wall.length).toBeGreaterThan(0);
    for (const l of wall) expect(l.to![2]! - 372.6).toBeGreaterThan(0.42 + 0.3);
    const nearest = Math.min(...REVIEW.legs.filter((l) => l.to && l.to.every((v) => v !== null)).map((l) => Math.hypot(l.to![0]! - 2.9, l.to![1]! + 8.55, l.to![2]! - 376.3)));
    expect(nearest).toBeGreaterThan(0.85);
    expect(nearest).toBeLessThan(1.15);
  });
});
