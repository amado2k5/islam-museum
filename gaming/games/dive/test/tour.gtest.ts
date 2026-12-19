// The tour of the seven places (tools/tour-shots.ts, tools/tour-cut.py): its shots are ones film.ts can fly, at a
// pace a viewer can follow, and the cut names the same shots in the same order.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fastest, poseAt } from "../tools/film-path";
import { SHOTS } from "../tools/tour-shots";

const cut = readFileSync(resolve(__dirname, "../tools/tour-cut.py"), "utf8");

describe("the tour of the seven places", () => {
  it("has shots with names of their own, each a whole number of frames long", () => {
    expect(new Set(SHOTS.map((s) => s.name)).size).toBe(SHOTS.length);
    for (const s of SHOTS) expect(Math.abs(Math.round(s.seconds * 30) - s.seconds * 30), s.name).toBeLessThan(1e-9);
  });

  it("goes no faster than a viewer can follow, and never above the sea but where a shot says so", () => {
    for (const s of SHOTS) {
      const pace = fastest(s);
      expect(pace.metres, `${s.name} goes ${pace.metres.toFixed(1)} m a second at its fastest`).toBeLessThan(7);
      expect(pace.degrees, `${s.name} turns ${pace.degrees.toFixed(0)} degrees a second at its fastest`).toBeLessThan(80);
      for (let i = 0; i <= 20; i++) {
        const p = poseAt(s, i / 20);
        expect(Number.isFinite(p.x + p.y + p.z + p.yaw + p.pitch), s.name).toBe(true);
        if (!s.above) expect(p.y, s.name).toBeLessThan(3);
      }
    }
  });

  it("is cut from every shot once, in the order they are filmed", () => {
    const named = [...cut.matchAll(/"(t\d\d-[a-z]+)"/g)].map((m) => m[1]);
    expect(named).toEqual(SHOTS.map((s) => s.name));
  });

  it("ends in the dark and comes back to the light: the tower's two shots are the last under water", () => {
    const names = SHOTS.map((s) => s.name);
    expect(names.slice(-3)).toEqual(["t13-dark", "t14-rise", "t15-return"]);
    const dark = SHOTS.find((s) => s.name === "t13-dark")!;
    expect(Math.min(...dark.keys.map((k) => k.p[1]))).toBeLessThan(-49);
  });
});
