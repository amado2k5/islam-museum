// The play of Hudhud: The Atlas of Wonders, room by room, for the film (scripts/film.ts). Each room is played the way
// gaming/tools/hudhud-play.ts plays it, ported to the film's frozen clock: nothing here waits in real time; every
// pause is film time (h.wait, h.until, h.fly, h.hold, h.click, h.talk), so the play is the same on every run.
// The order is the journey's (gaming/games/hudhud/src/content/journey.ts JOURNEY): each room is entered through the
// door of the one before it. Talk choices are given by index (the same in every language): a figure is asked both
// questions ([0, 0], then the last choice, the thanks), a helper is answered kindly (0).
import type { Page } from "playwright-core";
import { solve, type LightPuzzle } from "../../../gaming/games/hudhud/src/sim/light";
import { slipsOf, type CollatePuzzle } from "../../../gaming/games/hudhud/src/sim/collate";
import { rankGuess } from "../../../gaming/games/hudhud/src/sim/cipher";

export type H = {
  page: Page;
  r: any;
  lang: string;
  hk: <T = unknown>(body: string) => Promise<T>;
  test: (expr: string) => Promise<boolean>;
  until: (expr: string, limit?: number) => Promise<void>;
  wait: (s: number) => Promise<void>;
  click: (loc: ReturnType<Page["locator"]> | string, after?: number) => Promise<void>;
  talk: (picks?: (string | number)[], scope?: string) => Promise<void>;
  fly: (id: string, done: string, limit?: number) => Promise<void>;
  hold: (key: string, seconds: number) => Promise<void>;
  beat: (name: string, opts?: { during?: boolean }) => Promise<void>;
  finishSpeaking: () => Promise<void>;
  readTime: (text: string) => number;
};

const ASK_BOTH = [0, 0];
const KIND = [0];
/** A short pause between two moves, so that a viewer can follow. */
const pause = (h: H, s = 0.9) => h.wait(s);

/** Gives the keyboard to the stage that is showing (the workshop's or a room's). */
const focusStage = (h: H) => h.hk("const s = [...document.querySelectorAll('.room-box .stage, #stage')].find((x) => x.offsetParent !== null); if (s) s.focus({ preventScroll: true });");

/**
 * Through the lit door, the player's way: the bird walked to it with the arrow key that points at it, held down until
 * `next` holds (the next room has opened, or the Atlas is back). If walking does not get there, the other way is
 * tried, and last the door's own command (what "Go through the door" in the list does).
 */
async function throughDoor(h: H, next: string): Promise<void> {
  await focusStage(h);
  const d = await h.hk<{ where: { x: number } | null; bird: { x: number } | null } | null>("return h.door();");
  const first = d?.where && d.bird && d.where.x < d.bird.x ? "ArrowLeft" : "ArrowRight";
  for (const key of [first, first === "ArrowRight" ? "ArrowLeft" : "ArrowRight"]) {
    await h.page.keyboard.down(key);
    try {
      await h.until(next, 20);
    } catch {
      /* tried the other way next */
    } finally {
      await h.page.keyboard.up(key);
    }
    if (await h.test(next)) return;
    await focusStage(h);
  }
  console.log("  (the door was not reached by walking: taken by its command)");
  await h.hk("h.goThroughDoor();");
  await h.until(next, 20);
}
/** The journey's room at `k` has opened, with the bird in it. */
const roomOpen = (k: number, hook: string) => `h.journey().scene === ${k} && h.${hook}() !== null && h.where() !== null`;
const ATLAS_BACK = "!document.querySelector('.hub').hidden";

/** The common start of every room: in through the door, the intro talk, the figure, the helper and the feather. */
async function meet(h: H, hook: string, figure: string, helper: string, featherAt: string): Promise<void> {
  await h.until(`h.${hook}() !== null && h.where() !== null`, 30);
  await pause(h, 1.2);
  await h.beat("room-open");
  await h.talk();
  await pause(h);
  await h.fly(figure, `h.${hook}().talk !== null`);
  await h.talk(ASK_BOTH);
  await h.beat("figure");
  await pause(h);
  await h.fly(helper, `h.${hook}().talk !== null`);
  await h.talk(KIND);
  await h.beat("helper");
  await pause(h);
  await h.fly(featherAt, `h.${hook}().flags.includes('feather')`);
  await h.talk();
  await h.beat("feather");
  await pause(h);
}
/** The common end: the door lit, its talk, the result, and through the door to `next`. */
async function finish(h: H, hook: string, next: string): Promise<void> {
  await h.until(`h.${hook}().doorLit`, 20);
  await pause(h, 0.8);
  await h.beat("solved");
  await h.talk();
  await pause(h, 1.2);
  await h.beat("door-lit");
  await throughDoor(h, next);
}

// ------------------------------------------------------------------------------------------------ the opening and the Atlas
async function opening(h: H): Promise<void> {
  if (!(await h.test("document.querySelector('.prologue') && !document.querySelector('.prologue').hidden"))) return;
  for (let n = 1; n <= 12 && (await h.test("!document.querySelector('.prologue').hidden")); n++) {
    await h.beat(`panel-${n}`);
    const text = (await h.hk<string>("return document.querySelector('.prologue .pro-text').textContent || '';")) ?? "";
    await h.wait(h.readTime(text));
    await h.click(".prologue .pro-nav button.primary", 0.8);
  }
}
async function atlas(h: H): Promise<void> {
  await h.until(ATLAS_BACK, 20);
  await pause(h, 1.2);
  await h.beat("atlas");
  await pause(h, 1.5);
  // The first explorer button is the girl (ui/app.ts: kind 1 for the first, 0 for the second).
  await h.click(".hub .choose button", 1);
  await h.beat("explorer");
  await pause(h, 1.2);
  await h.click(".hub button.journey-btn", 0.5);
  await h.until("h.journey().scene === 0 && h.where() !== null", 30);
}

// ------------------------------------------------------------------------------------------------ 0 Ibn al-Haytham's workshop
async function workshop(h: H): Promise<void> {
  type St = { puzzle: LightPuzzle; turns: number; flags: string[]; talk: unknown; dark: boolean; done: boolean };
  const st = () => h.hk<St>("return h.state();");
  await pause(h, 1.2);
  await h.beat("room-open");
  await h.talk();
  // The first flight, with the keyboard: hops and a glide to the right.
  await focusStage(h);
  await h.page.keyboard.down("ArrowRight");
  for (let i = 0; i < 4; i++) await h.hold("Space", 0.12), await h.wait(0.25);
  await h.hold("Space", 0.7);
  await h.page.keyboard.up("ArrowRight");
  await h.beat("first-flight");
  await pause(h);
  await h.fly("scholar", "h.state().talk !== null");
  await h.talk([0, 0]);
  await h.beat("figure");
  await pause(h);
  await h.fly("cat", "h.state().talk !== null");
  await h.talk();
  await h.beat("cat");
  await pause(h);

  const plan = solve((await st()).puzzle);
  await h.beat("puzzle-start");
  for (const [i, id] of plan.ids.entries()) {
    const turns = (await st()).turns;
    await h.fly(`mirror-${id}`, `h.state().turns > ${turns} || h.state().restored`);
    if (i === Math.floor(plan.ids.length / 2)) await h.beat("puzzle-middle");
    await pause(h);
  }
  await h.until("h.state().restored || h.state().talk !== null", 10);
  await h.wait(1.3);
  await h.beat("solved");
  await h.talk();
  await pause(h, 1.2);

  await h.fly("cord", "h.state().dark || h.state().talk !== null");
  await h.wait(1.2);
  await h.talk();
  await h.beat("dark-room");
  await pause(h, 1.2);
  await h.fly("cord", "!h.state().dark");
  await pause(h);
  await h.fly("feather", "h.state().flags.includes('feather') || h.state().talk !== null");
  await h.talk();
  await h.beat("feather");
  await pause(h);
  await h.fly("page", "h.state().done");
  await h.wait(1);
  await h.beat("result");
  await pause(h, 1.5);
  await h.beat("door-lit");
  await throughDoor(h, roomOpen(1, "tusi"));
}

// ------------------------------------------------------------------------------------------------ 1 al-Tusi's observatory
async function couple(h: H): Promise<void> {
  await meet(h, "tusi", "tusi", "girl", "shelf");
  await h.beat("puzzle-start");
  await h.fly("lever-speed", "h.tusi().setting.k === 2");
  await pause(h);
  await h.fly("crank", "h.tusi().turned === 1");
  await h.wait(1.2);
  await h.until("!h.tusi().busy", 12);
  await h.beat("wrong-path");
  await pause(h);
  await h.fly("lever-dir", "h.tusi().setting.d === -1");
  await h.beat("puzzle-middle");
  await pause(h);
  await h.fly("crank", "h.tusi().turned === 2");
  await h.wait(1.2);
  await finish(h, "tusi", roomOpen(2, "jazari"));
}

// ------------------------------------------------------------------------------------------------ 2 al-Jazari's workshop
async function clock(h: H): Promise<void> {
  type Jr = { puzzle: { places: (string | null)[]; parts: { id: string }[] }; moves: number; carrying: string | null };
  const jr = () => h.hk<Jr>("return h.jazari();");
  await meet(h, "jazari", "jazari", "apprentice", "box");
  await h.beat("puzzle-start");
  const road = ["float", "falcon", "dragon", "vessel", "bowl"];
  for (const [place, part] of road.entries()) {
    const s = await jr();
    if (s.puzzle.places[place] === part) continue;
    const at = s.puzzle.places.indexOf(part);
    const spares = s.puzzle.parts.map((x) => x.id).filter((id) => !s.puzzle.places.includes(id));
    const from = at >= 0 ? `place-${at + 1}` : `spare-${spares.indexOf(part) + 1}`;
    await h.fly(from, `h.jazari().carrying === ${JSON.stringify(part)}`);
    await pause(h, 0.6);
    await h.fly(`place-${place + 1}`, `h.jazari().moves === ${s.moves + 1}`);
    if (place === 2) await h.beat("puzzle-middle");
    await pause(h);
  }
  await h.fly("lever", "h.jazari().last !== null");
  await h.wait(1.6);
  await h.beat("clock-running");
  await finish(h, "jazari", roomOpen(3, "khwarizmi"));
}

// ------------------------------------------------------------------------------------------------ 3 al-Khwarizmi's room
async function algebra(h: H): Promise<void> {
  await meet(h, "khwarizmi", "khwarizmi", "child", "box");
  await h.beat("puzzle-start");
  await h.fly("weight-number", "h.khwarizmi().slips === 1");
  await h.beat("slip");
  await pause(h, 1.2);
  await h.fly("restore-left-number", "h.khwarizmi().moves === 1");
  await pause(h);
  await h.fly("weight-things", "h.khwarizmi().moves === 2");
  await h.beat("puzzle-middle");
  await pause(h);
  await h.fly("scoop", "h.khwarizmi().done");
  await finish(h, "khwarizmi", roomOpen(4, "kindi"));
}

// ------------------------------------------------------------------------------------------------ 4 al-Kindi's room
async function cipher(h: H): Promise<void> {
  type Kd = { guess: Record<string, string>; reads: number; done: boolean; puzzle: { key: Record<string, string>; message: string[]; sample: string[] } };
  const kd = () => h.hk<Kd>("return h.kindi();");
  const carry = async (sign: string, mark: string) => {
    await h.fly(`token-${sign}`, `h.kindi().carrying === ${JSON.stringify(sign)}`);
    await pause(h, 0.5);
    await h.fly(`slot-${mark}`, `h.kindi().carrying === null && h.kindi().guess[${JSON.stringify(mark)}] === ${JSON.stringify(sign)}`);
    await pause(h, 0.6);
  };
  await meet(h, "kindi", "kindi", "messenger", "page");
  await h.beat("puzzle-start");
  await h.fly("bell", "h.kindi().last !== null");
  await pause(h, 1.2);
  // First by counting alone: the commonest mark for the commonest sign.
  const s0 = await kd();
  const ranked = rankGuess(s0.puzzle.sample, s0.puzzle.message);
  const marks = Object.keys(ranked);
  for (const m of marks) await carry(ranked[m]!, m);
  await h.beat("ranked");
  await h.fly("bell", "h.kindi().reads >= 1 || h.kindi().done");
  await h.wait(1.2);
  await h.beat("puzzle-middle");
  await pause(h);
  if (!(await kd()).done) {
    for (const m of marks) {
      const s = await kd();
      if (s.guess[m] !== s.puzzle.key[m]) await carry(s.puzzle.key[m]!, m);
    }
    await h.fly("bell", "h.kindi().done");
  }
  await finish(h, "kindi", roomOpen(5, "idrisi"));
}

// ------------------------------------------------------------------------------------------------ 5 al-Idrisi's hall
async function sheets(h: H): Promise<void> {
  type Is = { grid: number[]; solution: number[]; moves: number; done: boolean; style: string };
  const is = () => h.hk<Is>("return h.idrisi();");
  await meet(h, "idrisi", "idrisi", "helper", "stack");
  await h.beat("puzzle-start");
  await h.fly("place-0", "h.idrisi().lifted === 0");
  await pause(h, 0.6);
  await h.fly("place-0", "h.idrisi().lifted === null");
  await pause(h);
  for (let i = 0; i < 30; i++) {
    const s = await is();
    if (s.done) break;
    const p = s.grid.findIndex((id, k) => id !== s.solution[k]);
    if (p < 0) break;
    const b = s.grid.indexOf(s.solution[p]!);
    await h.fly(`place-${p}`, `h.idrisi().lifted === ${p}`);
    await pause(h, 0.5);
    await h.fly(`place-${b}`, `h.idrisi().moves === ${s.moves + 1} || h.idrisi().done`);
    if (i === 2) await h.beat("puzzle-middle");
    await pause(h, 0.7);
  }
  if ((await is()).style === "challenge") await h.fly("lamp", "h.idrisi().done");
  await finish(h, "idrisi", roomOpen(6, "razi"));
}

// ------------------------------------------------------------------------------------------------ 6 al-Razi's study and 12 Samarkand
type Row = { places: string[]; moves: number; puzzle: { start: string; parts: { id: string; takes: string; gives: string }[] } };
/** The order that works, read from the cards themselves: each takes what the one before gives. */
const answer = (s: Row): string[] => {
  const out: string[] = [];
  let carrying = s.puzzle.start;
  for (let i = 0; i < s.places.length; i++) {
    const part = s.puzzle.parts.find((p) => p.takes === carrying && !out.includes(p.id))!;
    out.push(part.id);
    carrying = part.gives;
  }
  return out;
};
async function playRow(h: H, hook: string, run: string, after: () => Promise<void>): Promise<void> {
  const rw = () => h.hk<Row>(`return h.${hook}();`);
  await h.beat("puzzle-start");
  await h.fly("place-0", `h.${hook}().lifted === 0`);
  await pause(h, 0.6);
  await h.fly("place-0", `h.${hook}().lifted === null`);
  await pause(h);
  await h.fly(run, `h.${hook}().runs === 1`);
  await h.until(`!h.${hook}().busy`, 15);
  await h.beat("wrong-row");
  await pause(h);
  const want = answer(await rw());
  for (let i = 0; i < 20; i++) {
    const s = await rw();
    const p = s.places.findIndex((id, k) => id !== want[k]);
    if (p < 0) break;
    await h.fly(`place-${p}`, `h.${hook}().lifted === ${p}`);
    await pause(h, 0.5);
    await h.fly(`place-${s.places.indexOf(want[p]!)}`, `h.${hook}().moves === ${s.moves + 1}`);
    if (i === 1) await h.beat("puzzle-middle");
    await pause(h, 0.7);
  }
  await h.fly(run, `h.${hook}().runs === 2`);
  await after();
}
async function leaves(h: H): Promise<void> {
  await meet(h, "razi", "razi", "child", "bundle");
  await playRow(h, "razi", "frame", () => h.wait(1.6));
  await finish(h, "razi", roomOpen(7, "karima"));
}
async function paper(h: H): Promise<void> {
  await meet(h, "samarkand", "maker", "child", "mould");
  await playRow(h, "samarkand", "bell", () => h.until("h.samarkand().lit >= 3", 10));
  await finish(h, "samarkand", ATLAS_BACK);
}

// ------------------------------------------------------------------------------------------------ 7 Karima's room
async function collate(h: H): Promise<void> {
  type Kr = { marks: unknown[]; done: boolean; puzzle: CollatePuzzle };
  const kr = () => h.hk<Kr>("return h.karima();");
  await meet(h, "karima", "karima", "boy", "stack");
  await h.beat("puzzle-start");
  const slips = slipsOf((await kr()).puzzle);
  const isSlip = (c: number, p: number) => slips.some((x) => x.copy === c && x.place === p);
  const wrongAt = [0, 1, 2, 3].map((p) => ({ copy: 0, place: p })).find((x) => !isSlip(x.copy, x.place))!;
  await h.fly(`sign-${wrongAt.copy}-${wrongAt.place}`, "h.karima().wrong === 1");
  await h.beat("wrong-mark");
  await pause(h, 1.2);
  for (const [i, x] of slips.entries()) {
    const n = (await kr()).marks.length;
    await h.fly(`sign-${x.copy}-${x.place}`, `h.karima().marks.length === ${n + 1} || h.karima().done`);
    if (i === Math.floor(slips.length / 2)) await h.beat("puzzle-middle");
    await pause(h, 0.8);
  }
  await finish(h, "karima", roomOpen(8, "battuta"));
}

// ------------------------------------------------------------------------------------------------ 8 Ibn Battuta's inn
async function route(h: H): Promise<void> {
  type Ib = { at: number; stage: { stops: string[]; road: string[] } };
  const ib = () => h.hk<Ib>("return h.battuta();");
  await meet(h, "battuta", "ibn", "child", "saddlebag");
  await h.beat("puzzle-start");
  const road = (await ib()).stage.road;
  await h.fly(`bead-${road[0]}`, "h.battuta().at === 1");
  await pause(h);
  const wrongStop = (await ib()).stage.stops.find((x) => x !== road[1])!;
  await h.fly(`bead-${wrongStop}`, "h.battuta().slips === 1");
  await h.beat("wrong-bead");
  await pause(h);
  await h.fly("scroll", "h.battuta().showing");
  await h.wait(1.5);
  await h.beat("scroll");
  for (let k = (await ib()).at; k < road.length; k++) {
    await h.fly(`bead-${road[k]}`, `h.battuta().at === ${k + 1} || h.battuta().done`);
    if (k === Math.floor(road.length / 2)) await h.beat("puzzle-middle");
    await pause(h, 0.7);
  }
  await finish(h, "battuta", roomOpen(9, "coffeeRoom"));
}

// ------------------------------------------------------------------------------------------------ 9 the coffee room and 11 al-Jahiz
type Cards = { moves: number; shows: number; status: string; items: string[]; answer: Record<string, string> };
async function playCards(h: H, hook: string, wrongFor: (items: string[], answer: Record<string, string>) => [string, string]): Promise<void> {
  const cq = () => h.hk<Cards>(`return h.${hook}();`);
  const carry = async (item: string, group: string) => {
    await h.fly(`card-${item}`, `h.${hook}().carrying === ${JSON.stringify(item)}`);
    await pause(h, 0.5);
    await h.fly(`group-${group}`, `h.${hook}().carrying === null && h.${hook}().placed[${JSON.stringify(item)}] === ${JSON.stringify(group)}`);
    await pause(h, 0.6);
  };
  await h.beat("puzzle-start");
  // The bell rung too soon: refused, with a word from the room.
  const before = (await cq()).status;
  await h.fly("bell", `h.${hook}().status !== ${JSON.stringify(before)}`);
  await pause(h, 1.2);
  const { items, answer } = await cq();
  const [odd, wrongGroup] = wrongFor(items, answer);
  await carry(odd, wrongGroup);
  for (const [i, it] of items.entries()) {
    if (it === odd) continue;
    await carry(it, answer[it]!);
    if (i === Math.floor(items.length / 2)) await h.beat("puzzle-middle");
  }
  await h.fly("bell", `h.${hook}().shows === 1`);
  await h.wait(1);
  await h.beat("wrong-showing");
  await pause(h);
  await carry(odd, answer[odd]!);
  await h.fly("bell", `h.${hook}().doorLit`);
}
async function coffee(h: H): Promise<void> {
  await meet(h, "coffeeRoom", "keeper", "child", "box");
  await playCards(h, "coffeeRoom", (items, answer) => [items.find((i) => answer[i] === "tradition")!, "stated"]);
  await finish(h, "coffeeRoom", roomOpen(10, "alhambra"));
}
async function sort(h: H): Promise<void> {
  await meet(h, "jahizRoom", "jahiz", "girl", "basket");
  await playCards(h, "jahizRoom", (items, answer) => {
    const odd = items.includes("bat") ? "bat" : items[0]!;
    return [odd, Object.values(answer).find((g) => g !== answer[odd])!];
  });
  await finish(h, "jahizRoom", roomOpen(12, "samarkand"));
}

// ------------------------------------------------------------------------------------------------ 10 the Alhambra's court
async function channels(h: H): Promise<void> {
  type Ah = { moves: number; done: boolean; cells: { kind: string; turn: number }[]; wet: Record<string, number> };
  const cq = () => h.hk<Ah>("return h.alhambra();");
  const per = (k: string) => (k === "cross" || k === "blank" ? 1 : k === "straight" ? 2 : 4);
  const next = (s: Ah) => s.cells.findIndex((c, p) => s.wet[String(p)] !== undefined && c.turn % per(c.kind) !== s.wet[String(p)]);
  await meet(h, "alhambra", "waterkeeper", "girl", "rim");
  await h.beat("puzzle-start");
  for (let i = 0; i < 45; i++) {
    const s = await cq();
    const p = next(s);
    if (p < 0 || s.done) break;
    await h.fly(`place-${p}`, `h.alhambra().moves === ${s.moves + 1}`);
    if (i === 4) await h.beat("puzzle-middle");
    await pause(h, 0.7);
  }
  await finish(h, "alhambra", roomOpen(11, "jahizRoom"));
}

// ------------------------------------------------------------------------------------------------ the end
async function end(h: H): Promise<void> {
  await h.until(ATLAS_BACK, 10);
  await h.wait(1);
  await h.beat("end");
  await h.wait(4);
}

export const ROOMS: Record<string, (h: H) => Promise<void>> = { opening, atlas, workshop, couple, clock, algebra, cipher, sheets, leaves, collate, route, coffee, channels, sort, paper, end };
export const ORDER: string[] = ["opening", "atlas", "workshop", "couple", "clock", "algebra", "cipher", "sheets", "leaves", "collate", "route", "coffee", "channels", "sort", "paper", "end"];
