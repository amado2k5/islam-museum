// The play of the Granada walkthrough, scene by scene. film.ts runs them in ORDER, each filled out to its planned
// length (PLAN, in seconds; about an hour in all, with the end card). A scene calls h.beat(name) where a line may be
// said: the line `<scene>.<name>` of script/<lang>.json, if there is one.
//
// The game is driven as a player drives it: clicks on its own controls (the tabs, the speed buttons, the view bar,
// Photo Mode, the catalogue), and the test hook window.__GR__ (gaming/games/granada/src/ui/app.ts, `const hook`) only
// for what a player does by waiting: letting days pass (g.days) and the steward's routine orders between scenes,
// the same orders gaming/tools/granada-play.ts gives in its winning campaign.
//
// A control that is not on the page (a part of the game still being built, such as the palace's finish and the
// bathhouse on 30 November 2026) is passed over with a note in the log, not an error, so a trial never stops on it.
import type { Page } from "playwright";

export type Pose = { tx: number; ty: number; tz: number; yaw: number; pitch: number; distance: number };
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

// Places in the valley, in its own units (gaming/games/granada/src/view/valley.ts on 30 November 2026: POOL, MOSQUE,
// HILL; the field, shops, road and river poses are the ones gaming/tools/granada-life-shot.ts and granada-play.ts use).
// Re-read them from valley.ts before the final films if the valley moves.
const P = {
  pool: { tx: 140, ty: 4, tz: -84, yaw: 0.5, pitch: 0.55, distance: 150 },
  river: { tx: 60, ty: 6, tz: 0, yaw: 0.2, pitch: 0.45, distance: 160 },
  millField: { tx: -204, ty: 3, tz: 125, yaw: 0.8, pitch: 0.6, distance: 170 },
  village: { tx: 150, ty: 6, tz: 132, yaw: 2.6, pitch: 0.45, distance: 160 },
  mosque: { tx: 150, ty: 6, tz: 132, yaw: 3.1, pitch: 0.35, distance: 85 },
  shops: { tx: 690, ty: 6, tz: 90, yaw: 0.9, pitch: 0.5, distance: 100 },
  road: { tx: 600, ty: 6, tz: 170, yaw: 1.0, pitch: 0.3, distance: 130 },
  hill: { tx: 930, ty: 60, tz: -150, yaw: 1.07, pitch: 0.22, distance: 330 },
  wide: { tx: 300, ty: 20, tz: 0, yaw: 0.9, pitch: 0.6, distance: 900 },
} satisfies Record<string, Pose>;

/** Clicks a control if the page has it; otherwise notes it and goes on. */
async function maybe(h: H, sel: string, after = 0.6): Promise<boolean> {
  if ((await h.page.locator(sel).count()) === 0 || !(await h.page.locator(sel).first().isVisible())) {
    console.log(`  (not on the page: ${sel})`);
    return false;
  }
  await h.click(sel, after);
  return true;
}
const tab = (h: H, id: "valley" | "fields" | "works" | "market" | "ledger") => maybe(h, `#tab-${id}`, 1.2);
/** Scrolls the side panel so that a part of it is in view, at a hand's pace. */
async function showPart(h: H, sel: string, hold = 3): Promise<void> {
  const l = h.page.locator(sel).first();
  if ((await l.count()) === 0) return void console.log(`  (not on the page: ${sel})`);
  await l.evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior }));
  await h.wait(hold);
}
/** Passes `n` days as a careful steward: harvest what is ripe, mend the branch, build the granary, sow what lies fallow,
 * sell olives, buy grain when food runs short (the orders of gaming/tools/granada-play.ts's winning campaign). */
const steward = (h: H, n: number) => h.game(`(() => {
  const stock = (good) => g.state().economy.stock[good]?.quantity ?? 0;
  for (let i = 0; i < ${n} && !g.state().outcome; i++) {
    const s = g.state();
    for (const [id, p] of Object.entries(s.plots)) if (p.ripeSince !== null && p.standing > 0 && p.harvesting === null) g.order({ kind: "harvest", plot: id, rest: "wait" });
    if (!s.built.repaired && !s.works.some((w) => w.kind === "repair")) g.order({ kind: "repair" });
    if (!s.built.granary && !s.works.some((w) => w.kind === "granary")) g.order({ kind: "build", what: "granary" });
    g.order({ kind: "expand" });
    for (const [id, p] of Object.entries(s.plots)) if (p.crop === null) { g.order({ kind: "plant", plot: id, crop: "vegetables" }); g.order({ kind: "plant", plot: id, crop: "wheat" }); }
    if (stock("olives") > 40) g.order({ kind: "sell", good: "olives", quantity: stock("olives") - 40 });
    const days = Math.floor((stock("wheat") + stock("vegetables")) / Math.ceil(s.households / 10));
    if (days < 26 && g.state().economy.treasury.available > 300 * 100) g.order({ kind: "buy", good: "wheat", quantity: 20 });
    if (days >= 20 && s.built.house + s.works.filter((w) => w.kind === "house").length < 1) g.order({ kind: "build", what: "house" });
    g.days(1);
  }
  return g.state().day;
})()`);
/** Runs the clock at the steady pace (a day is 24 s at speed 1) until the game's hour reaches `hour`, then pauses. */
async function runTo(h: H, hour: number, limit = 40): Promise<void> {
  await maybe(h, "#speed-1", 0.2);
  const hourOf = () => h.page.evaluate(() => { const m = /(\d{1,2}):(\d{2})/.exec(document.getElementById("clock-time")?.textContent ?? ""); return m ? +m[1] + +m[2] / 60 : -1; });
  const end = h.r.n + limit * 30;
  for (let last = await hourOf(); h.r.n < end; ) {
    await h.wait(0.2);
    const now = await hourOf();
    if (now < 0) break;
    if ((last < hour && now >= hour) || (last > now && now >= hour)) break;
    last = now;
  }
  await maybe(h, "#speed-0", 0.2);
}

export const PLAN: Record<string, number> = {
  opening: 120, setup: 90, plan: 150, valley: 210, river: 180, shortwater: 120,
  fields: 180, seasons: 180, harvest: 150, store: 120,
  economy: 180, chain: 210, port: 180,
  catalogue: 150, placing: 150,
  people: 150, mosque: 150, palace: 120, bath: 120,
  dusk: 210, photo: 180, region: 150, end: 120,
};
export const ORDER = Object.keys(PLAN);

export const SCENES: Record<string, (h: H) => Promise<void>> = {
  // ---- The opening card: the title, the brief, the museum's links.
  async opening(h) {
    await h.wait(2);
    await h.beat("card");
    await h.wait(6);
    await h.beat("brief");
    await h.wait(6);
    await h.beat("game-not-history");
  },
  // ---- The two choices of the opening card: graphics (the picture) and difficulty; then Begin.
  async setup(h) {
    await showPart(h, "#setup", 1);
    await h.beat("graphics");
    await maybe(h, "#setup-graphics input[value='high']", 2);
    await h.beat("difficulty");
    await maybe(h, "#setup-difficulty input[value='easy']", 1.2);
    await maybe(h, "#setup-difficulty input[value='hard']", 1.2);
    await maybe(h, "#setup-difficulty input[value='medium']", 1.5);
    await h.finishSpeaking();
    await maybe(h, "#brief-start", 1);
    await h.until("g.threeD !== 'pending'", 120);
    await h.beat("begin");
  },
  // ---- The plan: the valley as a map.
  async plan(h) {
    await maybe(h, "#view-plan", 2);
    await h.beat("map");
    await h.wait(8);
    await h.beat("legend");
    await h.wait(8);
    await h.beat("panel");
    await tab(h, "valley");
    await h.wait(6);
  },
  // ---- The 3D valley: from the whole valley down to the village and up to the hill.
  async valley(h) {
    await maybe(h, "#view-3d", 1);
    await maybe(h, "#view-overview", 2);
    await h.beat("whole");
    await h.glide(P.wide, 8);
    await h.beat("sierra");
    await h.glide(P.village, 10);
    await h.beat("village");
    await h.glide(P.hill, 12);
    await h.beat("hill");
  },
  // ---- The river, the pool and the branches.
  async river(h) {
    await h.glide(P.river, 8);
    await h.beat("river");
    await h.glide(P.pool, 8);
    await h.beat("pool");
    await h.glide(P.millField, 10);
    await h.beat("branches");
    await tab(h, "valley");
    await showPart(h, "[data-part='season-figures']", 4);
    await h.beat("water-today");
  },
  // ---- "When water is short": the choice between households and fields.
  async shortwater(h) {
    await tab(h, "valley");
    await showPart(h, "[data-act^='water-'], .water-first, #water-first", 2);
    await h.beat("choice");
    await h.wait(6);
    await h.beat("trade-off");
  },
  // ---- The fields: their cards with the painted pictures, growth, water, hands.
  async fields(h) {
    await tab(h, "fields");
    await h.glide(P.millField, 6);
    await h.beat("cards");
    await h.wait(6);
    await h.beat("mill-field");
    await showPart(h, "[data-act^='harvest-']", 4);
    await h.beat("olive-terrace");
    await h.wait(5);
    await h.beat("meadow");
  },
  // ---- The seasons: days passing at the faster pace, the steward's orders given, the land changing.
  async seasons(h) {
    await maybe(h, "#speed-2", 1);
    await h.beat("pace");
    for (let i = 0; i < 3; i++) { await h.drift(3, 0.03); for (let d = 0; d < 6; d++) await h.key("n", 0.15); await steward(h, 2); }
    await h.beat("summer");
    for (let i = 0; i < 3; i++) { await h.drift(3, 0.03); for (let d = 0; d < 6; d++) await h.key("n", 0.15); await steward(h, 2); }
    await h.beat("autumn");
    await maybe(h, "#speed-0", 0.5);
  },
  // ---- The harvest: a ripe field brought in, what does not fit waiting or sold.
  async harvest(h) {
    await tab(h, "fields");
    await h.beat("ripe");
    if (!(await maybe(h, "[data-act^='harvest-wait-']", 2))) await steward(h, 2);
    await h.beat("bring-in");
    await maybe(h, "#speed-1", 0.5);
    await h.drift(6, 0.03);
    await maybe(h, "#speed-0", 0.5);
    await h.beat("spoil");
  },
  // ---- The store and the food.
  async store(h) {
    await tab(h, "ledger");
    await h.beat("store");
    await h.wait(6);
    await h.beat("food");
  },
  // ---- The market (the Economy panel): prices that move, buying and selling.
  async economy(h) {
    await tab(h, "market");
    await h.beat("market");
    await showPart(h, "[data-part='market-table']", 3);
    await h.beat("prices");
    await h.wait(5);
    await h.beat("spare");
  },
  // ---- The painted steps of the chain: grove, press, oil, store, port.
  async chain(h) {
    await tab(h, "market");
    await showPart(h, "[data-part='chain']", 2);
    await h.beat("chain");
    await h.wait(5);
    await h.beat("grove");
    await h.wait(4);
    await h.beat("press");
    await maybe(h, "[data-act='chain-press']", 2);
    await h.beat("oil");
  },
  // ---- The port of Málaga: the carts, the road, the contract.
  async port(h) {
    await tab(h, "market");
    await showPart(h, "[data-part='port']", 2);
    await h.beat("port");
    await h.glide(P.road, 8);
    await h.beat("carts");
    await showPart(h, "[data-part='contract']", 2);
    await h.beat("contract");
    await maybe(h, "[data-act^='accept-']", 2);
    await maybe(h, "[data-act='chain-send'], [data-act^='send-']", 2);
    await h.beat("road");
  },
  // ---- Construction: the catalogue and its groups.
  async catalogue(h) {
    await tab(h, "works");
    await h.beat("catalogue");
    await showPart(h, "[data-part='catalogue']", 3);
    await h.beat("groups");
    await h.wait(6);
    await h.beat("castle");
  },
  // ---- Placing a building: choose it, choose its ground, watch it built.
  async placing(h) {
    await tab(h, "works");
    await h.glide({ ...P.village, distance: 220 }, 5);
    await h.beat("choose");
    if (await maybe(h, "[data-act='place-house']", 1.5)) {
      await h.beat("ground");
      const at = await h.game<[number, number] | null>("g.stage().screenOf(260, 3, 200)");
      if (at) { await h.r.move(at[0], at[1], 1.2); await h.wait(1); await h.r.click(); await h.wait(1); }
      await maybe(h, "#site-build", 2);
    }
    await h.beat("built");
    await maybe(h, "#speed-2", 0.5);
    await h.drift(5, 0.03);
    await maybe(h, "#speed-0", 0.5);
  },
  // ---- People at work in the valley.
  async people(h) {
    await maybe(h, "#speed-1", 0.5);
    await h.glide({ ...P.millField, distance: 90 }, 8);
    await h.beat("work");
    await h.glide({ ...P.shops, distance: 80 }, 10);
    await h.beat("street");
    await h.glide({ ...P.pool, distance: 90 }, 10);
    await h.beat("animals");
  },
  // ---- The mosque and the prayer: the townspeople gather in rows (the clock's prayer times).
  async mosque(h) {
    await maybe(h, "#speed-1", 0.5);
    await h.glide(P.mosque, 8);
    await h.beat("mosque");
    await h.drift(6, 0.02);
    await h.beat("rows");
    await h.drift(5, 0.02);
    await h.beat("after");
  },
  // ---- The palace on the hill (its finish is being built on 30 November 2026).
  async palace(h) {
    await h.glide(P.hill, 10);
    await h.beat("palace");
    await h.drift(5, 0.03);
    await h.beat("gate");
  },
  // ---- The bathhouse (being built on 30 November 2026; the pose is set when it stands).
  async bath(h) {
    await h.glide({ ...P.shops, yaw: 2.2, distance: 120 }, 8);
    await h.beat("bath");
    await h.drift(5, 0.03);
  },
  // ---- The clock: dawn, day, dusk with the night lights, night, dawn.
  async dusk(h) {
    await h.glide({ ...P.village, distance: 260, pitch: 0.32 }, 6);
    await runTo(h, 6.2, 30);
    await h.beat("dawn");
    await runTo(h, 12, 30);
    await h.beat("day");
    await runTo(h, 18.5, 30);
    await h.beat("dusk");
    await maybe(h, "#speed-1", 0.2);
    await h.drift(1.5, 0.02); // about an hour and a half of the game's evening
    await maybe(h, "#speed-0", 0.2);
    await h.beat("lights");
    await h.drift(6, 0.02);
    await runTo(h, 23, 30);
    await h.beat("night");
    await runTo(h, 6.2, 30);
    await h.beat("dawn-again");
  },
  // ---- Photo Mode: the game paused, the season, rain, light and lens chosen for the picture only.
  async photo(h) {
    await maybe(h, "#view-photo", 2);
    await h.beat("photo");
    await h.wait(5);
    await h.beat("controls");
    await maybe(h, "#photo-hide", 1);
    await h.glide(P.hill, 12);
    await h.beat("bare");
    await h.glide(P.wide, 12);
    await h.key("Escape", 1);
    await maybe(h, "#photo-exit", 1.5);
  },
  // ---- The region map: Granada, the coast and the port, from the museum's records.
  async region(h) {
    await showPart(h, "#regiondock", 2);
    await h.beat("region");
    await maybe(h, "#layer-economy", 2);
    await h.beat("ports");
    await maybe(h, "#layer-agriculture", 2);
    await maybe(h, "#layer-infrastructure", 2);
    await h.beat("records");
  },
  // ---- The end of the year: the steward's routine to the end of winter, and the card.
  async end(h) {
    await steward(h, 200);
    await h.until("document.querySelector('dialog.outcome[open]')", 20);
    await h.beat("won");
    await h.wait(6);
    await h.beat("carry");
    await h.wait(4);
    await h.beat("thanks");
  },
};
