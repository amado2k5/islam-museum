// The play of the Golden Age walkthrough, scene by scene (film.ts runs them in ORDER). A scene calls h.beat(name)
// where a line may be said: the line `<scene>.<name>` of script/<lang>.json, if there is one.
//
// The game is played as a player plays it: clicks on its own controls (the tool bar, the tabs, End the season) and on
// the plots and canal links of the 3D district. The hook window.__GA__ (gaming/games/golden-age/src/ui/app.ts, `const
// hook`) is used to read the state, to find where a plot is on the screen (screenOfPlot, screenOfLink) and, for the
// seasons that pass in the time-lapse, to give the same commands without a click. The moves are chosen by the game's
// own rules (rules.ts: preview and step), so a move the game would refuse is never made; a move that is refused is
// skipped with a note in the log, never an error.
import type { Page } from "playwright";
import { newGame, preview, step, wateredPlots, servedByWater, distance, type Command, type State, type BuildingType } from "../../../gaming/games/golden-age/src/rules";
import { scenarioById } from "../../../gaming/games/golden-age/src/scenarios";
import { makePolicies } from "../../../gaming/games/golden-age/src/policies";
import { plotCentre } from "../../../gaming/games/golden-age/src/view/layout";
import { Rng } from "@im/kernel/prng";

export type Pose = { tx: number; tz: number; yaw: number; pitch: number; distance: number };
export type H = {
  page: Page; r: any; lang: string;
  game: <T = unknown>(expr: string) => Promise<T>;
  test: (expr: string) => Promise<boolean>;
  until: (expr: string, limit?: number) => Promise<void>;
  wait: (s: number) => Promise<void>;
  click: (sel: string, after?: number) => Promise<void>;
  glide: (to: Partial<Pose>, seconds?: number) => Promise<void>;
  drift: (seconds: number, turn?: number) => Promise<void>;
  pose: () => Promise<Pose>;
  beat: (name: string, opts?: { wait?: boolean }) => Promise<void>;
  finishSpeaking: () => Promise<void>;
  key: (k: string, after?: number) => Promise<void>;
};

const SCENARIO = scenarioById("failing-canal")!;
const SEED = 7;
/** The film's own copy of the game, kept in step with the page: the same chapter, the same seed, the same commands. */
let mirror: State = newGame(SCENARIO, SEED);
const rng = new Rng(SEED);
const policy = makePolicies(step).find((p) => p.name === "balanced")!;

const deg = Math.PI / 180;
const WHOLE: Pose = { tx: -66, tz: -88, yaw: 0.32, pitch: 38 * deg, distance: 330 };

async function maybe(h: H, sel: string, after = 0.6): Promise<boolean> {
  if ((await h.page.locator(sel).count()) === 0 || !(await h.page.locator(sel).first().isVisible())) {
    console.log(`  (not on the page: ${sel})`);
    return false;
  }
  await h.click(sel, after);
  return true;
}

/** Looks at a plot: the camera comes to it, at a height from which the district round it is in view. */
async function look(h: H, plot: number, seconds = 2.5, dist = 190): Promise<void> {
  const [tx, tz] = plotCentre(plot);
  await h.glide({ tx, tz, distance: dist, pitch: 40 * deg }, seconds);
}
/** Clicks the page at where a plot, or a canal link, is on the screen. */
async function clickAt(h: H, at: [number, number] | null, after = 0.9): Promise<void> {
  if (!at) return void console.log("  (no screen position)");
  await h.r.move(at[0], at[1], 0.6);
  await h.r.hold(0.15);
  await h.r.click();
  await h.r.hold(after);
}
const screenOfPlot = (h: H, p: number) => h.game<[number, number] | null>(`g.screenOfPlot(${p})`);
const screenOfLink = (h: H, a: number, b: number) => h.game<[number, number] | null>(`g.screenOfLink(${a}, ${b})`);

/** Gives one command as a player does, with clicks; the mirror takes the same step. Returns whether the game took it. */
async function play(h: H, c: Command): Promise<boolean> {
  const before = await h.game<number>("g.state().treasury");
  const ok = preview(mirror, c);
  if (!ok.ok) {
    console.log(`  (the game would refuse ${c.type}: ${ok.reason})`);
    return false;
  }
  if (c.type === "build") {
    await maybe(h, `#tool-${c.building}`, 0.5);
    await look(h, c.plot, 1.8);
    await clickAt(h, await screenOfPlot(h, c.plot));
  } else if (c.type === "canal") {
    await maybe(h, "#tool-canal", 0.5);
    await clickAt(h, await screenOfLink(h, c.a, c.b));
  } else if (c.type === "upgrade") {
    await maybe(h, "#tool-upgrade", 0.5);
    await look(h, c.plot, 1.8, 150);
    await clickAt(h, await screenOfPlot(h, c.plot));
  } else if (c.type === "end-season") {
    await maybe(h, "#end-season", 1.0);
  } else {
    await h.game(`g.dispatch(${JSON.stringify(c)})`);
  }
  mirror = step(SCENARIO, mirror, c);
  const now = await h.game<number>("g.state().treasury");
  if (c.type !== "end-season" && now === before) {
    // The click did not land on the plot: give the command directly, so that the film and the game stay in step.
    console.log(`  (the click did not take: ${c.type}; given directly)`);
    await h.game(`g.dispatch(${JSON.stringify(c)})`);
  }
  await h.game("g.setTool('inspect')");
  return true;
}

// ---------------------------------------------------------------- choosing where
const plotsWith = (s: State, t: BuildingType | null) => s.plots.flatMap((b, p) => (b === t ? [p] : []));
function best(s: State, t: BuildingType): number | null {
  const wet = wateredPlots(s);
  const houses = plotsWith(s, "house");
  let pick: number | null = null, top = -1e9;
  for (const p of plotsWith(s, null)) {
    if (!preview(s, { type: "build", building: t, plot: p }).ok) continue;
    const near = houses.filter((x) => distance(x, p) <= 2).length;
    const wetp = servedByWater(wet, p) ? 1 : 0;
    // Near the river and the canal for a farm; among the houses for the rest; river bank rows first, so it shows.
    const v = t === "farm" ? wetp * 10 - near - Math.floor(p / 8) * 0.2 : wetp * 5 + Math.min(3, near) * 2 - Math.floor(p / 8) * 0.1;
    if (v > top) { top = v; pick = p; }
  }
  return pick;
}
/** The link that brings water to most houses that have none. */
function bestLink(s: State): [number, number] | null {
  let pick: [number, number] | null = null, top = 0;
  for (let a = 0; a < s.plots.length; a++) for (const b of [a + 1, a + 8]) {
    if (b >= s.plots.length || (b === a + 1 && (a % 8) === 7)) continue;
    const c: Command = { type: "canal", a, b };
    if (!preview(s, c).ok) continue;
    const wet = (x: State) => plotsWith(x, "house").filter((p) => servedByWater(wateredPlots(x), p)).length;
    const gain = wet(step(SCENARIO, s, c)) - wet(s);
    if (gain > top) { top = gain; pick = [a, b]; }
  }
  return pick;
}

export const PLAN: Record<string, number> = { opening: 36, district: 44, canal: 22, build: 40, upgrade: 24, season: 38, lapse: 40, ending: 26 };
export const ORDER = Object.keys(PLAN);

export const SCENES: Record<string, (h: H) => Promise<void>> = {
  // ---- The chapter card: the task, the goals, the museum's records, and what this is.
  async opening(h) {
    await h.wait(1.5);
    await h.beat("card");
    await h.wait(3);
    await h.beat("goals");
    await h.wait(3);
    await h.beat("history");
    await h.wait(2);
    await h.finishSpeaking();
    await maybe(h, "#brief-begin", 1.2);
    await h.until("!document.querySelector('#brief[open]')", 10);
  },
  // ---- The district: the camera, the figures along the top, the Plan.
  async district(h) {
    await h.beat("district");
    await h.glide({ ...WHOLE, distance: 230, yaw: 0.9 }, 5);
    await h.glide({ distance: 130, pitch: 28 * deg, yaw: 0.4 }, 5);
    await h.glide({ ...WHOLE, distance: 420, pitch: 55 * deg, yaw: -0.3 }, 5);
    await h.finishSpeaking();
    await h.beat("controls");
    await maybe(h, "#view-in", 0.5); await maybe(h, "#view-in", 0.5);
    await maybe(h, "#view-left", 0.9); await maybe(h, "#view-left", 0.9);
    await maybe(h, "#view-out", 0.5); await maybe(h, "#view-all", 1.2);
    await h.finishSpeaking();
    await h.beat("figures");
    await h.wait(4);
    await h.finishSpeaking();
    await h.beat("plan");
    await maybe(h, "#btn-plan", 1.5);
    await h.wait(4);
    await maybe(h, "#plan-close", 1);
    await h.glide(WHOLE, 2);
  },
  // ---- Water: the first thing the card asks.
  async canal(h) {
    await h.beat("canal");
    const link = bestLink(mirror);
    await h.finishSpeaking();
    if (link) {
      await look(h, link[0], 3, 200);
      await play(h, { type: "canal", a: link[0], b: link[1] });
    }
    await h.beat("reach");
    await h.wait(2);
  },
  // ---- Building: a farm, a house, a market, a school; the money is spent as it comes.
  async build(h) {
    const go = async (b: BuildingType, line: string) => {
      const p = best(mirror, b);
      await h.beat(line);
      if (p !== null) await play(h, { type: "build", building: b, plot: p });
      await h.finishSpeaking();
    };
    await h.beat("tools");
    await maybe(h, "#tab-city", 0.5);
    await h.wait(3);
    await go("farm", "farm");
    await go("market", "market");
    await play(h, { type: "end-season" });
    await h.wait(1.5);
    await go("school", "school");
    await go("house", "house");
  },
  // ---- Upgrade: a house becomes a courtyard house.
  async upgrade(h) {
    await h.beat("upgrade");
    // Seasons pass until the treasury can pay for it (a house first; any other building that can be improved will do).
    const target = () => {
      for (const t of ["house", "farm", "market", "school"] as const)
        for (const p of plotsWith(mirror, t)) if (preview(mirror, { type: "upgrade", plot: p }).ok) return p;
      return undefined;
    };
    for (let i = 0; i < 5 && target() === undefined && mirror.outcome === "playing"; i++) {
      await play(h, { type: "end-season" });
      await h.wait(1.2);
    }
    const plot = target();
    if (plot !== undefined) {
      await h.finishSpeaking();
      await play(h, { type: "upgrade", plot });
      await h.beat("courtyard");
      await look(h, plot, 3, 110);
      await h.wait(3);
    }
    await h.finishSpeaking();
  },
  // ---- A season: the Ledger and the Research tab.
  async season(h) {
    await h.glide(WHOLE, 2);
    await h.beat("season");
    await play(h, { type: "end-season" });
    await h.wait(2);
    await h.finishSpeaking();
    await h.beat("ledger");
    await maybe(h, "#tab-ledger", 1);
    await h.wait(6);
    await h.finishSpeaking();
    await h.beat("research");
    await maybe(h, "#tab-research", 1);
    await h.wait(3);
    await maybe(h, "#tab-city", 0.8);
  },
  // ---- The seasons pass: the commands of a steady player, given without a click.
  async lapse(h) {
    await h.beat("lapse");
    // The commentary is spread over the seasons, so that there is always something being said while they pass.
    const at: Record<number, string> = { 9: "watch", 18: "horizon" };
    for (let i = 0; i < 40 && mirror.outcome === "playing"; i++) {
      if (at[i]) await h.beat(at[i]!);
      for (const c of policy.plan(SCENARIO, mirror, rng)) {
        if (!preview(mirror, c).ok && c.type !== "end-season") continue;
        await h.game(`g.dispatch(${JSON.stringify(c)})`);
        mirror = step(SCENARIO, mirror, c);
        if (c.type === "end-season") break;
      }
      await h.drift(1.8, 0.06);
    }
    await h.finishSpeaking();
  },
  // ---- The end of the chapter.
  async ending(h) {
    await h.until("g.state().outcome !== 'playing'", 20).catch(() => undefined);
    await h.wait(2);
    await h.beat(mirror.outcome === "won" ? "won" : "ended");
    await h.wait(6);
    await h.finishSpeaking();
    await h.beat("chapters");
    await h.wait(5);
    await h.finishSpeaking();
    await h.beat("close");
    await h.wait(4);
  },
};
