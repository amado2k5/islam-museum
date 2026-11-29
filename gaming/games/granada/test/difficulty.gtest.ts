// The three difficulties: easy is never harder than medium for any way of playing, nor medium than hard; doing nothing
// loses at every level; the careful steward wins at every level; medium is the game as it was calibrated.
import { describe, expect, it } from "vitest";
import { DEFAULT_DIFFICULTY, DIFFICULTIES, applyDifficulty, type Difficulty } from "../src/sim/difficulty";
import { PLAYERS, REAL_PLAYERS, playVillage } from "../src/sim/players";
import { WATER_FOR_THE_VALLEY } from "../src/sim/scenarios";
import { newVillage } from "../src/sim/village";

const SEEDS = 24;
const wins = (level: Difficulty, player: string): number => {
  const sc = applyDifficulty(WATER_FOR_THE_VALLEY, level);
  let won = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const c = playVillage(sc, newVillage(sc, seed), PLAYERS[player]!, seed);
    expect(c.violations, `${level} ${player} ${seed}`).toEqual([]);
    if (c.state.outcome?.won) won++;
  }
  return won;
};

describe("the difficulties", () => {
  it("default to easy, and leave medium as the game was made", () => {
    expect(DEFAULT_DIFFICULTY).toBe("easy");
    expect(applyDifficulty(WATER_FOR_THE_VALLEY, "medium")).toBe(WATER_FOR_THE_VALLEY);
  });

  it("keep every market's paying price below its asking price", () => {
    for (const level of DIFFICULTIES)
      for (const g of Object.values(applyDifficulty(WATER_FOR_THE_VALLEY, level).market.goods)) expect(g.bid).toBeLessThan(g.ask);
  });

  it("are easier at easy and harder at hard, for every way of playing", { timeout: 600_000 }, () => {
    for (const p of REAL_PLAYERS) {
      const [e, m, h] = DIFFICULTIES.map((l) => wins(l, p));
      expect(e, `${p}: easy against medium`).toBeGreaterThanOrEqual(m!);
      expect(m, `${p}: medium against hard`).toBeGreaterThanOrEqual(h!);
    }
    // Easy is forgiving: every real way of playing wins it nearly always. Hard is not: most of them lose it.
    for (const p of REAL_PLAYERS) expect(wins("easy", p), p).toBeGreaterThanOrEqual(SEEDS - 2);
    expect(REAL_PLAYERS.filter((p) => wins("hard", p) >= SEEDS / 2).length).toBeLessThanOrEqual(4);
  });

  it("still ask for play: doing nothing loses, and care wins, at every level", { timeout: 300_000 }, () => {
    for (const level of DIFFICULTIES) {
      expect(wins(level, "idle"), `${level}: idle`).toBe(0);
      expect(wins(level, "careful"), `${level}: careful`).toBe(SEEDS);
    }
  });
});
