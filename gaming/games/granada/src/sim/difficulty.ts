// The three difficulties (founder, 29 November 2026: easy, medium and hard, easy by default, chosen before a game
// starts and fixed for it). Each is the same valley with different conditions, so that each changes the whole game
// the way the world would, not one number: what the steward starts with, how much the river and the rain bring, what
// the market asks and pays, what each answer to a question costs, and what the end of winter asks for.
//
// Medium is the game as it was calibrated on 27 November 2026 (200 seeds per player, scripted players in
// players.ts). Easy and hard were set in the same lab; the win rates they give are pinned in the tests.
import type { Scenario } from "./village";

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];
export const DEFAULT_DIFFICULTY: Difficulty = "easy";
export const isDifficulty = (v: unknown): v is Difficulty => DIFFICULTIES.includes(v as Difficulty);

interface Conditions {
  /** The treasury the steward starts with. (The stores stay as they are: more grain in a store that is nearly full
   * leaves the first harvest nowhere to go, which made easy harder for the traders, 29 November 2026.) */
  wealth: number;
  /** The river's flow in every season, and the chance of rain on a day. */
  river: number;
  rain: number;
  /** What the market asks (above 1, dearer) and what it pays (below 1, less). */
  ask: number;
  bid: number;
  /** The money price of every answer to a question. */
  answers: number;
  /** Days of food asked for at the end of winter, and welfare, more or less than medium's. */
  reserveDays: number;
  welfare: number;
}

export const CONDITIONS: Record<Difficulty, Conditions> = {
  easy: { wealth: 1.5, river: 1.15, rain: 1.25, ask: 0.9, bid: 1.08, answers: 0.8, reserveDays: -6, welfare: -5 },
  medium: { wealth: 1, river: 1, rain: 1, ask: 1, bid: 1, answers: 1, reserveDays: 0, welfare: 0 },
  hard: { wealth: 0.85, river: 0.94, rain: 0.9, ask: 1.05, bid: 0.95, answers: 1.15, reserveDays: 2, welfare: 3 },
};

/** The scenario as a difficulty makes it. Medium returns the scenario itself. */
export function applyDifficulty(sc: Scenario, level: Difficulty): Scenario {
  if (level === "medium") return sc;
  const c = CONDITIONS[level];
  const round = (n: number) => Math.round(n);
  const goods = Object.fromEntries(
    Object.entries(sc.market.goods).map(([good, g]) => {
      const ask = round(g.ask * c.ask);
      // What the market pays stays below what it asks, so a round trip never makes money.
      const bid = Math.min(round(g.bid * c.bid), ask - 1);
      return [good, { ...g, ask, bid }];
    }),
  ) as Scenario["market"]["goods"];
  return {
    ...sc,
    treasury: round(sc.treasury * c.wealth),
    market: { ...sc.market, goods },
    water: {
      ...sc.water,
      inflow: sc.water.inflow.map((v) => round(v * c.river)) as Scenario["water"]["inflow"],
      rainChance: sc.water.rainChance.map((v) => Math.min(60, round(v * c.rain))) as Scenario["water"]["rainChance"],
    },
    decisions: sc.decisions?.map((d) => ({ ...d, options: d.options.map((o) => (o.dinars ? { ...o, dinars: round(o.dinars * c.answers) } : o)) })),
    goal: { ...sc.goal, reserveDays: Math.max(8, sc.goal.reserveDays + c.reserveDays), welfare: sc.goal.welfare + c.welfare },
  };
}
