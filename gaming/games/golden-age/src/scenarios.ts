// Authored scenarios. Each is a starting district, a number of seasons, and what "a flourishing district" means.
import { Rng, hash32 } from "@im/kernel/prng";
import { PLOTS, learned, plotOf, type Scenario, type State } from "./rules";

/**
 * The first scenario: an inherited district with an old, silted canal, two farms, four houses and a thin treasury.
 * Six years. The water network cannot carry both more farms and more people as it stands, and there is not money
 * for everything: canals bring resilience, markets bring coin, schools bring the knowledge that later unlocks both.
 * The welfare goal is 60 (62 until 30 November 2026): at 62 the irrigator and the scholar fell just short and only
 * two strategies won one campaign in five; at 60 all four do, and no probe wins (lab, 1,000 seeds).
 */
export const FAILING_CANAL: Scenario = {
  id: "failing-canal",
  seasons: 24,
  start: {
    treasury: 130,
    grain: 60,
    households: 56,
    intake: 60,
    buildings: [
      [plotOf(2, 1), "house"],
      [plotOf(3, 1), "house"],
      [plotOf(2, 2), "house"],
      [plotOf(4, 2), "house"],
      [plotOf(1, 1), "farm"],
      [plotOf(1, 2), "farm"],
    ],
    canals: [
      [plotOf(1, 0), plotOf(1, 1)],
      [plotOf(1, 1), plotOf(1, 2)],
    ],
  },
  goal: { households: 200, welfare: 60, knowledge: 200, steadySeasons: 4 },
  eventRate: 300,
};

/**
 * The second chapter: the canal holds and the district is fed, and now it is asked to become a place of learning.
 * Five years. Paper has reached the district, so the library can be built from the first season, but schools and
 * libraries cost upkeep every season and employ few, while more than half the households have no work. Learning
 * has to be paid for by something, and the people kept fed and content while it is. The canal carries less than a
 * district twice the size will need: lined canals and the water wheel, which are themselves learning, are how it
 * gets more.
 *
 * The numbers were chosen in the simulation lab (two sweeps of start and goal, 25 November 2026) as the point where
 * all four scripted strategies win at least one campaign in five and none wins nine in ten.
 */
export const HOUSE_OF_BOOKS: Scenario = {
  id: "house-of-books",
  seasons: 20,
  start: {
    treasury: 110,
    grain: 120,
    households: 130,
    intake: 80,
    canalCondition: 1000,
    researched: ["paper"],
    buildings: [
      [plotOf(0, 0), "granary"],
      [plotOf(2, 0), "farm"],
      [plotOf(3, 0), "farm"],
      [plotOf(0, 1), "farm"],
      [plotOf(0, 2), "farm"],
      [plotOf(0, 3), "farm"],
      [plotOf(2, 1), "school"],
      [plotOf(3, 1), "bath"],
      [plotOf(4, 1), "market"],
      [plotOf(5, 1), "house"],
      [plotOf(2, 2), "house"],
      [plotOf(3, 2), "house"],
      [plotOf(4, 2), "house"],
      [plotOf(2, 3), "house"],
      [plotOf(1, 4), "house"],
    ],
    canals: [
      [plotOf(1, 0), plotOf(1, 1)],
      [plotOf(1, 1), plotOf(1, 2)],
      [plotOf(1, 2), plotOf(1, 3)],
      [plotOf(1, 1), plotOf(2, 1)],
      [plotOf(2, 1), plotOf(3, 1)],
      [plotOf(3, 1), plotOf(4, 1)],
    ],
  },
  goal: { households: 280, welfare: 66, knowledge: 480, steadySeasons: 4 },
  eventRate: 300,
};

/**
 * The third chapter: the district is prosperous, and fevers come with the caravans. What a good year builds a bad
 * year can undo, so the steward is asked to make its welfare last: to endow its public buildings, so that they
 * stand whatever the treasury does. Five years.
 *
 * It is the first chapter with a rule of its own. A school, bath, library or hospital can be endowed: a sum is set
 * aside for ever, its upkeep is paid from then on, and it can no longer be cleared. Wealth, which piled up unused
 * in the second chapter, is what endowments are made of, and the chapter cannot be won without making them.
 *
 * Numbers from the simulation lab (four sweeps, 25 November 2026). All four scripted strategies win at least two
 * campaigns in five, but the merchant wins every one and still ends rich: at no price tried that left the other
 * strategies alive was an endowment a real drain on a trading city. A levy on every household was tried as well
 * and left only the merchant able to win, so it was not kept. See docs/gaming/games/golden-age.md.
 */
export const WHAT_ENDURES: Scenario = {
  id: "what-endures",
  seasons: 20,
  endowments: true,
  // Fever is the common event here; drought and silt are rarer than in the first two chapters.
  eventRate: 450,
  eventWeights: [14, 14, 22, 10, 40],
  start: {
    treasury: 140,
    grain: 150,
    households: 180,
    intake: 120,
    canalCondition: 1000,
    researched: ["paper", "lined-canals"],
    buildings: [
      [plotOf(0, 0), "granary"],
      [plotOf(2, 0), "farm"],
      [plotOf(3, 0), "farm"],
      [plotOf(4, 0), "farm"],
      [plotOf(5, 0), "farm"],
      [plotOf(0, 1), "farm"],
      [plotOf(0, 2), "farm"],
      [plotOf(0, 3), "farm"],
      [plotOf(2, 1), "school"],
      [plotOf(3, 1), "bath"],
      [plotOf(5, 1), "workshop"],
      [plotOf(6, 1), "house"],
      [plotOf(2, 2), "house"],
      [plotOf(3, 2), "house"],
      [plotOf(5, 2), "house"],
      [plotOf(6, 2), "house"],
      [plotOf(2, 3), "library"],
      [plotOf(3, 3), "market"],
      [plotOf(5, 3), "house"],
      [plotOf(1, 4), "house"],
      [plotOf(3, 4), "house"],
      [plotOf(4, 4), "house"],
    ],
    canals: [
      [plotOf(1, 0), plotOf(1, 1)],
      [plotOf(1, 1), plotOf(1, 2)],
      [plotOf(1, 2), plotOf(1, 3)],
      [plotOf(1, 1), plotOf(2, 1)],
      [plotOf(2, 1), plotOf(3, 1)],
      [plotOf(3, 1), plotOf(4, 1)],
      [plotOf(4, 1), plotOf(5, 1)],
      [plotOf(4, 1), plotOf(4, 2)],
      [plotOf(4, 2), plotOf(4, 3)],
    ],
  },
  // 740 learned, not 520: at 520 a trading city won every campaign with learning to spare. In the lab (200 seeds, 27
  // November 2026) 740 left the merchant at 47%, the scholar 74, the balanced player 40 and the irrigator 19; the idle
  // and random cities none. No way of playing is now certain.
  goal: { households: 380, welfare: 64, knowledge: 740, steadySeasons: 4, endowments: 4 },
};

/** The campaign, in order. A chapter starts from its own authored district, not from the player's last one. */
export const CHAPTERS: Scenario[] = [FAILING_CANAL, HOUSE_OF_BOOKS, WHAT_ENDURES];
export const SCENARIOS: Record<string, Scenario> = Object.fromEntries(CHAPTERS.map((s) => [s.id, s]));

/**
 * Free play: a small, well-watered start, twenty years, endowments open, and a goal set far off so that the city can
 * be built at the player's own pace. It can still be lost to debt or unrest, as any city can.
 */
export const OPEN_PLAIN: Scenario = {
  id: "open-plain",
  seasons: 80,
  start: {
    treasury: 200,
    grain: 80,
    households: 40,
    intake: 70,
    canalCondition: 1000,
    buildings: [
      [plotOf(2, 1), "house"],
      [plotOf(3, 1), "house"],
      [plotOf(2, 2), "house"],
      [plotOf(1, 1), "farm"],
    ],
    canals: [
      [plotOf(1, 0), plotOf(1, 1)],
      [plotOf(1, 1), plotOf(2, 1)],
    ],
  },
  goal: { households: 420, welfare: 62, knowledge: 480, steadySeasons: 4 },
  eventRate: 260,
  endowments: true,
};

/** Today's district: the first chapter's problem, its numbers and its first buildings varied by the date, the same for everyone that day. */
export const DAILY_PREFIX = "daily-";
export function dailyScenario(date: string): Scenario {
  const rng = new Rng(hash32(`golden-age-daily:${date}`, 0));
  const shift = (cell: number): number => {
    const x = cell % 8;
    const y = Math.floor(cell / 8);
    return plotOf(Math.min(6, x + rng.int(0, 1)), Math.min(4, y + rng.int(0, 1)));
  };
  const buildings = FAILING_CANAL.start.buildings.map(([p, b]) => [b === "farm" ? p : shift(p), b] as [number, typeof b]);
  const seen = new Set<number>();
  return {
    ...FAILING_CANAL,
    id: `${DAILY_PREFIX}${date}`,
    start: {
      ...FAILING_CANAL.start,
      treasury: 100 + rng.int(0, 6) * 10,
      intake: 50 + rng.int(0, 6) * 5,
      canalCondition: 500 + rng.int(0, 6) * 50,
      // Two houses never share a plot.
      buildings: buildings.filter(([p]) => !seen.has(p) && seen.add(p)),
    },
    eventRate: 240 + rng.int(0, 6) * 25,
  };
}
/** The game's seed for a day: every player of that day's district meets the same seasons. */
export const dailySeed = (date: string): number => hash32(`golden-age-daily-seed:${date}`, 0) | 0;

/** A scenario by its id: a chapter, free play, or a day's district. */
export function scenarioById(id: string): Scenario | undefined {
  if (id in SCENARIOS) return SCENARIOS[id];
  if (id === OPEN_PLAIN.id) return OPEN_PLAIN;
  if (id.startsWith(DAILY_PREFIX) && /^\d{4}-\d{2}-\d{2}$/.test(id.slice(DAILY_PREFIX.length))) return dailyScenario(id.slice(DAILY_PREFIX.length));
  return undefined;
}
/** Which strings a scenario reads: a day's district reads the daily ones, whatever its date. */
export const scenarioKind = (id: string): string => (id.startsWith(DAILY_PREFIX) ? "daily" : id);

/**
 * Linked chapters (the design's campaign, added 1 December 2026): the next chapter played on the city the steward
 * built, not on its own authored district. The chapter keeps its length, its goal, its events and what it opens
 * (endowments); the start is the city as it was left: every building and canal, the households, the treasury and
 * the store, the research done (with what the chapter itself gives), the canals' condition and the river's intake
 * (never less than the chapter's own). The id stays the chapter's, so a saved game reads back as that chapter.
 */
/** How a carried chapter's goal is set from the city brought into it (see the lab in docs/gaming/games/golden-age.md). */
// A carried chapter asks the city to hold its size (never fewer households than it brought), to learn a third more of
// the chapter's own goal on top of what it knows, and to keep welfare 8 points below the authored goal: a big city
// strains its people. Lab of 1 December 2026 (100 seeds, chapter 1 won and carried on): chapter 2 won by irrigator 66%,
// merchant 100%, scholar 96%, balanced 63%; chapter 3 by 60%, 2%, 21%, 56%. No way of playing wins the whole campaign.
export const CARRY = { households: 1.0, knowledge: 0.35, welfare: 8 };
export function carriedStart(next: Scenario, from: State): Scenario {
  const buildings: Array<[number, NonNullable<State["plots"][number]>]> = [];
  from.plots.forEach((b, p) => {
    if (b) buildings.push([p, b]);
  });
  const canals: Array<[number, number]> = from.canals.map((k) => [Math.floor(k / PLOTS), k % PLOTS]);
  const researched = [...new Set([...from.researched, ...(next.start.researched ?? [])])];
  const k = CARRY;
  return {
    ...next,
    goal: {
      ...next.goal,
      households: Math.max(next.goal.households, Math.round((from.households * k.households) / 10) * 10),
      knowledge: Math.max(next.goal.knowledge, Math.round((learned(from) + next.goal.knowledge * k.knowledge) / 10) * 10),
      welfare: next.goal.welfare - k.welfare,
    },
    start: {
      treasury: Math.max(0, from.treasury),
      grain: Math.max(0, from.grain),
      households: from.households,
      buildings,
      canals,
      intake: Math.max(from.intake, next.start.intake),
      researched,
      canalCondition: from.canalCondition,
      upgraded: [...(from.upgraded ?? [])],
    },
  };
}
