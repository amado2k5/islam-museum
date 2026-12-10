import { describe, expect, it } from "vitest";
import { REACH, onChart, side } from "../src/ui/radar";

// the page's own convention: north is -z, east is +x, and yaw 0 faces north, rising toward the east
const court = { x: 0, z: 100 }; // a hundred metres south of the origin

describe("the radar", () => {
  it("puts a far place on the rim, at the bottom when the diver faces away from it", () => {
    const a = onChart({ x: 0, z: 0, yaw: 0 }, court); // facing north, the court due south
    expect(a.r).toBe(1);
    expect(a.dx).toBeCloseTo(0, 6);
    expect(a.dy).toBeCloseTo(1, 6);
    expect(side(a.turn, a.metres)).toBe("behind");
  });

  it("puts it at the top once the diver turns to face it", () => {
    const a = onChart({ x: 0, z: 0, yaw: Math.PI }, court);
    expect(a.dy).toBeCloseTo(-1, 6);
    expect(side(a.turn, a.metres)).toBe("ahead");
  });

  it("puts it on the right when the diver faces east, as south is then to the right", () => {
    const a = onChart({ x: 0, z: 0, yaw: Math.PI / 2 }, court);
    expect(a.dx).toBeCloseTo(1, 6);
    expect(a.dy).toBeCloseTo(0, 6);
    expect(side(a.turn, a.metres)).toBe("right");
    expect(side(onChart({ x: 0, z: 0, yaw: -Math.PI / 2 }, court).turn, 100)).toBe("left");
  });

  it("brings a near place inside the rim, nearer the dot the nearer it is, and onto the dot when the diver is in it", () => {
    const half = onChart({ x: 0, z: 100 - REACH / 2, yaw: Math.PI }, court);
    expect(half.r).toBeCloseTo(0.5, 6);
    expect(half.dy).toBeCloseTo(-0.5, 6);
    const there = onChart({ x: 0, z: 100, yaw: 1.3 }, court);
    expect(there.r).toBe(0);
    expect(side(there.turn, there.metres)).toBe("here");
  });

  it("reaches about a hundred feet", () => {
    expect(REACH * 3.28084).toBeGreaterThan(95);
    expect(REACH * 3.28084).toBeLessThan(105);
  });
});
