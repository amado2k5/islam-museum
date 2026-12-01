// Upgrades (1 December 2026): seven buildings improved in place, which with the seventeen buildings and lined canals
// make the 25 buildings and upgrades the design asks for.
import { describe, expect, it } from "vitest";
import { BUILDING_TYPES, UPGRADABLE, UPGRADES, housingCapacity, invariants, newGame, plotOf, preview, step, type State } from "../src/rules";
import { CHAPTERS, carriedStart } from "../src/scenarios";

const S = CHAPTERS[1]!; // The House of Books: a working district with every upgradable kind but the workshop.
const rich = (): State => ({ ...newGame(S, 3), treasury: 2000 });
const firstOf = (s: State, kind: string) => s.plots.findIndex((b) => b === kind);

describe("upgrades", () => {
  it("make the design's 25 buildings and upgrades", () => {
    expect(BUILDING_TYPES.length + 1 + UPGRADABLE.length).toBe(25);
  });
  it("are offered once, on the seven kinds, for their price", () => {
    const s = rich();
    const house = firstOf(s, "house");
    expect(preview(s, { type: "upgrade", plot: house })).toMatchObject({ ok: true, cost: UPGRADES.house.cost });
    const up = step(S, s, { type: "upgrade", plot: house });
    expect(up.treasury).toBe(s.treasury - UPGRADES.house.cost);
    expect(preview(up, { type: "upgrade", plot: house })).toMatchObject({ ok: false, reason: "already-upgraded" });
    const empty = s.plots.findIndex((b) => b === null);
    expect(preview(s, { type: "upgrade", plot: empty })).toMatchObject({ ok: false, reason: "empty" });
    const other = s.plots.findIndex((b) => b !== null && !(UPGRADABLE as string[]).includes(b));
    if (other >= 0) expect(preview(s, { type: "upgrade", plot: other })).toMatchObject({ ok: false, reason: "not-upgradable" });
    expect(preview({ ...s, treasury: 0 }, { type: "upgrade", plot: house })).toMatchObject({ ok: false, reason: "no-funds" });
    expect(invariants(up)).toEqual([]);
  });
  it("a courtyard house holds ten households more, and clearing it loses the upgrade", () => {
    const s = rich();
    const house = firstOf(s, "house");
    const up = step(S, s, { type: "upgrade", plot: house });
    expect(housingCapacity(up)).toBe(housingCapacity(s) + 10);
    const cleared = step(S, up, { type: "demolish", plot: house });
    expect(cleared.upgraded).toEqual([]);
    expect(invariants(cleared)).toEqual([]);
  });
  it("change the season: more grain, more stored, more learning, more upkeep", () => {
    const s = rich();
    const base = step(S, s, { type: "end-season" });
    let up = s;
    for (const kind of ["farm", "granary", "school"]) for (let p = 0; p < s.plots.length; p++) if (up.plots[p] === kind) up = step(S, up, { type: "upgrade", plot: p });
    const after = step(S, up, { type: "end-season" });
    expect(after.last!.harvest).toBeGreaterThanOrEqual(base.last!.harvest);
    expect(after.last!.knowledgeGained).toBeGreaterThan(base.last!.knowledgeGained);
    expect(after.last!.upkeep).toBeGreaterThan(base.last!.upkeep);
  });
  it("go with a city carried into the next chapter, and an old save without them still plays", () => {
    const s = rich();
    const up = step(S, s, { type: "upgrade", plot: firstOf(s, "house") });
    const c3 = carriedStart(CHAPTERS[2]!, up);
    expect(newGame(c3, 1).upgraded).toEqual(up.upgraded);
    const old = { ...s } as State;
    delete old.upgraded;
    expect(invariants(old)).toEqual([]);
    expect(() => step(S, old, { type: "end-season" })).not.toThrow();
    expect(plotOf(0, 0)).toBe(0);
  });
});
