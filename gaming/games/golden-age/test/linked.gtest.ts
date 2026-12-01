// Linked chapters (1 December 2026): a chapter won can be carried on into the next on the same city.
import { Rng } from "@im/kernel/prng";
import { describe, expect, it } from "vitest";
import { makePolicies } from "../src/policies";
import { learned, newGame, step, type Scenario, type State } from "../src/rules";
import { CARRY, CHAPTERS, carriedStart } from "../src/scenarios";

const policy = (name: string) => makePolicies(step).find((p) => p.name === name)!;
function play(sc: Scenario, s: State, name: string, seed: number): State {
  const p = policy(name);
  const rng = new Rng(`lab:${name}:${seed}:${sc.id}`);
  for (let g = 0; s.outcome === "playing" && g < sc.seasons * 2; g++)
    for (const c of p.plan(sc, s, rng)) {
      s = step(sc, s, c);
      if (s.outcome !== "playing") break;
    }
  return s;
}
function wonFirst(name: string): State {
  for (let seed = 1; seed < 60; seed++) {
    const s = play(CHAPTERS[0]!, newGame(CHAPTERS[0]!, seed), name, seed);
    if (s.outcome === "won") return s;
  }
  throw new Error(`${name} never won chapter 1`);
}

describe("linked chapters", () => {
  it("starts the next chapter on the city as it was left", () => {
    const s1 = wonFirst("balanced");
    const c2 = carriedStart(CHAPTERS[1]!, s1);
    const s2 = newGame(c2, 9);
    expect(c2.id).toBe(CHAPTERS[1]!.id);
    expect(s2.plots).toEqual(s1.plots);
    expect(s2.canals).toEqual(s1.canals);
    expect(s2.households).toBe(s1.households);
    expect(s2.treasury).toBe(Math.max(0, s1.treasury));
    expect(s2.grain).toBe(s1.grain);
    expect(s2.canalCondition).toBe(s1.canalCondition);
    for (const r of s1.researched) expect(s2.researched).toContain(r);
    for (const r of CHAPTERS[1]!.start.researched ?? []) expect(s2.researched).toContain(r);
    expect(s2.intake).toBeGreaterThanOrEqual(CHAPTERS[1]!.start.intake);
    // The chapter keeps its length and events; its goal is measured from the city brought in.
    expect(c2.seasons).toBe(CHAPTERS[1]!.seasons);
    expect(c2.goal.households).toBeGreaterThanOrEqual(Math.max(CHAPTERS[1]!.goal.households, s1.households) - 5);
    expect(c2.goal.knowledge).toBeGreaterThan(learned(s1));
    expect(c2.goal.welfare).toBe(CHAPTERS[1]!.goal.welfare - CARRY.welfare);
    // The authored chapter is untouched.
    expect(CHAPTERS[1]!.start.buildings.length).toBeLessThan(48);
  });
  it("can be won on a carried city, and the whole campaign is won by no way of playing every time", () => {
    const wins: Record<string, number> = {};
    for (const name of ["irrigator", "merchant", "scholar", "balanced"]) {
      let w2 = 0, w3 = 0, n = 0;
      for (let seed = 1; seed <= 24; seed++) {
        const s1 = play(CHAPTERS[0]!, newGame(CHAPTERS[0]!, seed), name, seed);
        if (s1.outcome !== "won") continue;
        n++;
        const c2 = carriedStart(CHAPTERS[1]!, s1);
        const s2 = play(c2, newGame(c2, seed), name, seed);
        if (s2.outcome !== "won") continue;
        w2++;
        const c3 = carriedStart(CHAPTERS[2]!, s2);
        if (play(c3, newGame(c3, seed), name, seed).outcome === "won") w3++;
      }
      wins[name] = w3;
      expect(w2, `${name} wins a carried chapter 2`).toBeGreaterThan(0);
      expect(w3, `${name} does not win every carried chapter 3`).toBeLessThan(Math.max(1, n));
    }
    // At least two ways of playing carry a city through all three chapters.
    expect(Object.values(wins).filter((w) => w > 0).length).toBeGreaterThanOrEqual(2);
  });
});
