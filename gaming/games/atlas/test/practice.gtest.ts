// Practice by era and by region (1 December 2026): every choice offered fills a game, and the game keeps to it.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { decodePack, type PackFile } from "../src/pack";
import { ERAS, ROUNDS_PER_GAME, practiceFilter, practicePlaces, practiceRegions, practiceRounds } from "../src/rules";

const pack = decodePack(JSON.parse(readFileSync(fileURLToPath(new URL("../data/pack.v1.json", import.meta.url)), "utf8")) as PackFile);

describe("practice by era and region", () => {
  it("offers only regions that fill a game, and every era fills one", () => {
    const regions = practiceRegions(pack);
    expect(regions.length).toBeGreaterThan(3);
    for (const g of regions) expect(practicePlaces(pack, { era: null, region: g })).toBeGreaterThanOrEqual(ROUNDS_PER_GAME);
    for (let e = 0; e < ERAS.length; e++) expect(practicePlaces(pack, { era: e, region: null }), `era ${e}`).toBeGreaterThanOrEqual(ROUNDS_PER_GAME);
  });
  it("keeps a narrowed game to its era and region, with five different places", () => {
    for (let e = 0; e < ERAS.length; e++) {
      const f = practiceFilter(pack, { era: e, region: null });
      const rounds = practiceRounds(pack, `t${e}`, f);
      expect(rounds).toHaveLength(ROUNDS_PER_GAME);
      for (const i of rounds) expect(f(pack.rounds[i]!)).toBe(true);
      expect(new Set(rounds.map((i) => pack.rounds[i]!.place)).size).toBe(ROUNDS_PER_GAME);
    }
    const g = practiceRegions(pack)[0]!;
    for (const i of practiceRounds(pack, "r", practiceFilter(pack, { era: null, region: g }))) expect(pack.places[pack.rounds[i]!.place]!.region).toBe(g);
  });
});

import { pastDays } from "../src/rules";
describe("the archive of past days", () => {
  it("lists earlier days newest first, never before the schedule starts", () => {
    const start = pack.schedule.start;
    const [y, m, d] = start.split("-").map(Number);
    const later = new Date(Date.UTC(y!, m! - 1, d! + 20)).toISOString().slice(0, 10);
    const days = pastDays(pack, later, 14);
    expect(days).toHaveLength(14);
    expect(days[0]! > days[13]!).toBe(true);
    expect(days.every((x) => x < later && x >= start)).toBe(true);
    const early = new Date(Date.UTC(y!, m! - 1, d! + 3)).toISOString().slice(0, 10);
    expect(pastDays(pack, early, 14)).toHaveLength(3);
  });
});
