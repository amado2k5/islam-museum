// The choreography of the Granada walkthrough: one hour of "Water for the Valley", played as the careful steward plays
// it (gaming/tools/granada-play.ts: mend the branch, carry the channel on, sow every fallow field, bring the harvests
// in, a granary and a house from the catalogue, the oil pressed and sent to Málaga on the port's contract), with the
// screen toured first and the valley looked at in Photo Mode (gaming/tools/granada-shot.ts's views), to the year's end
// and into the second year. film.ts runs PARTS[name](h) for each name in ORDER.
//
// The page's clock is frozen and moves only when the film steps a frame, so nothing here waits in real time: only the
// helpers on `h` (wait, until, click, hold, r.move). Every control is found by its id or data-act, never by its words,
// so the same play films in English and in Arabic.

export type H = {
  page: any;
  r: any;
  lang: string;
  hk: <T = unknown>(b: string) => Promise<T>;
  test: (e: string) => Promise<boolean>;
  until: (e: string, l?: number) => Promise<void>;
  wait: (s: number) => Promise<void>;
  click: (l: any, after?: number) => Promise<void>;
  talk: any;
  fly: any;
  hold: (k: string, s: number) => Promise<void>;
  beat: (n: string, o?: { during?: boolean }) => Promise<void>;
  finishSpeaking: () => Promise<void>;
  readTime: (t: string) => number;
};

// ---- Small moves ----------------------------------------------------------------------------------------------------

/** Points at a thing on the page without clicking it, and lets it be seen. */
async function look(h: H, sel: string, hold = 2, glide = 0.8): Promise<boolean> {
  const l = h.page.locator(sel).first();
  if (!(await l.count())) return false;
  const b = await l.boundingBox();
  if (!b || b.width === 0) return false;
  await h.r.move(b.x + b.width / 2, b.y + Math.min(b.height / 2, 40), glide);
  await h.wait(hold);
  return true;
}
/** Moves the pointer along a thing, from its start to its end, as an eye reads it. */
async function sweep(h: H, sel: string, seconds = 3): Promise<void> {
  const b = await h.page.locator(sel).first().boundingBox();
  if (!b) return;
  const rtl = h.lang === "ar";
  const y = b.y + Math.min(b.height / 2, 30);
  const a = rtl ? b.x + b.width - 20 : b.x + 20, z = rtl ? b.x + 20 : b.x + b.width - 20;
  await h.r.move(a, y, 0.7);
  await h.r.move(z, y, seconds, "linear");
}
/** Clicks a control if it is on the page and can be used. */
async function tryClick(h: H, sel: string, after = 1): Promise<boolean> {
  const ok = await h.test(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e && !e.disabled && e.offsetParent !== null; })()`);
  if (!ok) return false;
  await h.click(sel, after);
  return true;
}
const tab = (h: H, name: "valley" | "fields" | "works" | "market" | "ledger", after = 1.5) => h.click(`#tab-${name}`, after);
const day = (h: H) => h.hk<number>("return h.state().day;");
const pause = (h: H) => tryClick(h, "#speed-0", 0.4);
/** Lets a number of days pass at a speed (1: a day in a second and a half; 2: fast), then pauses. */
async function run(h: H, days: number, speed: 1 | 2 = 1): Promise<void> {
  const to = (await day(h)) + days;
  await h.click(`#speed-${speed}`, 0.2);
  await h.until(`h.state().day >= ${to} || h.state().outcome`, days * 2 + 10);
  await pause(h);
}
/** One day, by the button, and a moment to see what it brought. */
async function step(h: H, after = 1.6): Promise<void> {
  await h.click("#step", after);
}
/** The 3D camera, moved as the player's own controls move it (not at once). */
async function pose(h: H, p: string, settle = 3): Promise<void> {
  await h.hk(`const s = h.stage(); if (s) s.setPose(${p}, false); return 0;`);
  await h.wait(settle);
}
async function home(h: H, settle = 3): Promise<void> {
  await h.hk("const s = h.stage(); if (s) s.home(); return 0;");
  await h.wait(settle);
}
/** Where a field is on the screen in the 3D valley, or null. */
const fieldAt = (h: H, id: string) => h.hk<[number, number] | null>(`const s = h.stage(); return s && h.view() === "3d" ? s.fieldOnScreen(${JSON.stringify(id)}) : null;`);
async function pointField(h: H, id: string, hold = 2): Promise<void> {
  const at = await fieldAt(h, id);
  if (at) {
    await h.r.move(at[0], at[1], 0.9);
    await h.wait(hold);
  } else await look(h, `svg.map g.field[data-field='${id}']`, hold);
}
/** Sets one of Photo Mode's pickers, the pointer going to it first. */
async function pick(h: H, id: string, value: string, hold = 3): Promise<void> {
  if (!(await h.test(`document.getElementById(${JSON.stringify(id)})`))) return;
  await look(h, `#${id}`, 0.6, 0.6);
  await h.r.click();
  await h.hk(`const e = document.getElementById(${JSON.stringify(id)}); e.value = ${JSON.stringify(value)}; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return 0;`);
  await h.wait(hold);
}

// ---- The steward's hand: what the careful steward does when a day asks for it ----------------------------------------

type Need = { decision?: string; ripe?: string; sow?: string; olives?: number; oil?: number; contract?: string; hungry?: boolean };
const NEED = `
  const s = h.state();
  const q = (g) => s.economy.stock[g]?.quantity ?? 0;
  const need = {};
  const open = Object.entries(s.decisions).find(([, d]) => d.state === "open");
  if (open) need.decision = open[0];
  const ripe = Object.entries(s.plots).find(([, p]) => p.ripeSince !== null && p.standing > 0 && p.harvesting === null);
  if (ripe) need.ripe = ripe[0];
  const fallow = Object.entries(s.plots).find(([id, p]) => p.crop === null && (id !== "river-meadow" || s.built.expanded));
  if (fallow) need.sow = fallow[0];
  if (q("olives") >= 5) need.olives = q("olives");
  const c = s.economy.contracts["oil-for-the-port"];
  if (c) need.contract = c.state;
  if (q("oil") > 0 && (!c || c.state !== "accepted" || q("oil") >= 8)) need.oil = q("oil");
  const days = Math.floor((q("wheat") + q("vegetables")) / Math.ceil(s.households / 10));
  if (days < 26 && s.economy.treasury.available > 30000) need.hungry = true;
  return need;`;

/** Acts on what the valley needs today, by the page's own buttons; returns what was done (for a beat). */
async function tend(h: H): Promise<string[]> {
  const did: string[] = [];
  const n = await h.hk<Need>(NEED);
  if (n.decision) {
    await look(h, `[data-decision='${n.decision}']`, 3);
    if (await tryClick(h, `[data-act='decide-${n.decision}-share']`, 2)) did.push("decided");
  }
  if (n.ripe) {
    await tab(h, "fields", 1.2);
    await look(h, `#card-${n.ripe}`, 1.5);
    const rest = n.ripe === "mill-field" && !(await h.test("h.state().quests['q02-harvest']")) ? "sell" : "wait";
    if (await tryClick(h, `[data-act='harvest-${rest}-${n.ripe}']`, 1.5)) did.push(`harvest-${n.ripe}`);
  }
  if (n.sow) {
    await tab(h, "fields", 1);
    if ((await tryClick(h, `[data-act='sow-vegetables-${n.sow}']`, 1.5)) || (await tryClick(h, `[data-act='sow-wheat-${n.sow}']`, 1.5))) did.push(`sow-${n.sow}`);
  }
  if (n.olives) {
    await tab(h, "market", 1.2);
    await look(h, "[data-part='press']", 2);
    const runs = Math.floor(n.olives / 5);
    if (await tryClick(h, `[data-act='press-${runs}']`, 2)) did.push("pressed");
    else if (await tryClick(h, "[data-act^='press-']", 2)) did.push("pressed");
  }
  const oil = await h.hk<number>("return h.state().economy.stock.oil?.quantity ?? 0;");
  if (oil > 0) {
    await tab(h, "market", 1);
    if (await tryClick(h, "[data-act='deliver-oil-for-the-port-8']", 2)) did.push("delivered");
    const left = await h.hk<number>("return h.state().economy.stock.oil?.quantity ?? 0;");
    if (left > 0 && (await h.hk<string>("return h.state().economy.contracts['oil-for-the-port']?.state ?? 'none';")) !== "accepted") {
      if (await tryClick(h, `[data-act='send-oil-${left}']`, 2)) did.push("sent");
      else if (await tryClick(h, "[data-act^='send-oil-']", 2)) did.push("sent");
    }
  }
  if (n.hungry) {
    await tab(h, "market", 1);
    if (await tryClick(h, "[data-act='buy-wheat-10']", 1)) {
      await tryClick(h, "[data-act='buy-wheat-10']", 1.5);
      did.push("bought");
    }
  }
  return did;
}

/** Days at a speed, the steward stepping in whenever a day asks for something. */
async function season(h: H, untilDay: number, speed: 1 | 2 = 1, onAct?: (did: string[]) => Promise<void>): Promise<void> {
  for (let guard = 0; guard < 200; guard++) {
    if ((await day(h)) >= untilDay || (await h.test("h.state().outcome"))) return;
    const want = await h.hk<Need>(NEED);
    if (want.decision || want.ripe || want.sow || want.olives || want.oil || want.hungry) {
      await pause(h);
      const did = await tend(h);
      if (did.length && onAct) await onAct(did);
    }
    const d = await day(h);
    await h.click(`#speed-${speed}`, 0.1);
    await h.until(`h.state().day > ${d} || h.state().outcome`, 10);
  }
}

// ---- The parts --------------------------------------------------------------------------------------------------------

/** The film's pace: every look and pause is held this many times its written length (an unhurried hand). */
const PACE = Number(process.env.PACE ?? 3);
const paced = (fn: (h: H) => Promise<void>) => (h: H) => fn({ ...h, wait: (s: number) => h.wait(s * PACE) });

const PLAY: Record<string, (h: H) => Promise<void>> = {
  async brief(h) {
    await h.until("document.querySelector('dialog.brief[open]')", 10);
    await h.wait(2);
    await h.beat("title");
    const text = await h.page.locator("dialog.brief").first().innerText();
    const paras = h.page.locator("dialog.brief p");
    const n = await paras.count();
    for (let i = 0; i < Math.min(n, 3); i++) {
      const b = await paras.nth(i).boundingBox();
      if (b) await h.r.move(b.x + b.width / 2, b.y + b.height / 2, 0.9);
      await h.wait(Math.min(9, h.readTime(await paras.nth(i).innerText())));
      if (i === 0) await h.beat("steward");
      if (i === 1) await h.beat("game-not-history");
    }
    await h.wait(Math.max(0, h.readTime(text) / 3));
    const links = h.page.locator("dialog.brief a[href^='https://islam.museum/']");
    for (let i = 0; i < (await links.count()); i++) await look(h, `dialog.brief a[href^='https://islam.museum/'] >> nth=${i}`, 1.6, 0.6);
    await h.beat("museum-links");
    await h.wait(2);
    await h.click("#brief-start", 1);
    await h.until("h.threeD !== 'pending'", 60);
    await h.wait(3);
    await h.beat("first-look");
    await h.r.move(960, 560, 2.5);
    await h.wait(4);
    await h.click("#view-overview", 5);
    await h.beat("whole-valley");
    await h.wait(4);
    await home(h, 4);
    await h.beat("home-view");
    await h.wait(3);
  },

  async tour(h) {
    await look(h, ".brand", 2);
    await look(h, "#day-line", 2.5);
    await h.beat("calendar");
    const stats = [
      ["treasury", "dinars"],
      ["food", "food"],
      ["population", "households"],
      ["contentment", "welfare"],
      ["water", "pool"],
    ];
    for (const [stat, name] of stats) {
      await look(h, `.stats .stat[data-stat='${stat}']`, 3);
      await h.beat(name!);
    }
    await look(h, ".stats .stat:not([data-stat])", 3);
    await h.beat("store");
    await look(h, ".stats .stat[data-stat='trade-income']", 2.5);
    await look(h, ".stats .stat[data-stat='timber']", 2);
    await look(h, ".stats .stat[data-stat='stone']", 2);
    await h.beat("trade-timber-stone");
    await sweep(h, ".ahead", 5);
    await h.beat("forecast");
    await h.wait(2);
    await look(h, ".clock", 2);
    await look(h, "#step", 1.5);
    await h.beat("clock");
    // The five parts on the left, each opened and given time to be seen.
    await look(h, ".rail", 2);
    await h.beat("rail");
    await h.click("#tab-valley", 2.5);
    await look(h, "#tabpanel", 3);
    await h.beat("overview");
    await h.click("#tab-fields", 3);
    await look(h, "#card-mill-field", 2.5);
    await look(h, "#card-olive-terrace", 2.5);
    await look(h, "#card-river-meadow", 2);
    await h.beat("agriculture");
    await h.click("#tab-works", 3);
    await look(h, "[data-act='work-repair']", 2);
    await look(h, "[data-part='catalogue']", 2.5);
    await h.beat("construction");
    await h.click("#tab-market", 3);
    await look(h, "[data-part='market-table']", 3);
    await look(h, "[data-part='press']", 2);
    await look(h, "[data-part='port']", 2);
    await h.beat("economy");
    await h.click("#tab-ledger", 3);
    await look(h, "[data-part='journal']", 2.5);
    await h.beat("ledger");
    await h.page.keyboard.press("1");
    await h.wait(2);
    await h.beat("keys");
    // What the valley needs.
    await look(h, "#objectives", 2);
    for (const q of ["q01-water", "q02-harvest", "q03-reserve", "q04-home", "q05-granary"]) await look(h, `[data-quest='${q}']`, 2.6, 0.7);
    await h.beat("objectives");
    await h.wait(2);
    await h.beat("winter-goal");
    // The steward's eye and the warnings.
    await look(h, "#advice", 3);
    await h.beat("stewards-eye");
    const warns = await h.page.locator("[data-part='warnings'] li").count();
    for (let i = 0; i < warns; i++) await look(h, `[data-part='warnings'] li >> nth=${i}`, 2.4, 0.6);
    await h.beat("warnings");
    // The region and its three layers.
    await look(h, "[data-part='region'] svg.region", 3);
    await h.beat("region");
    await h.click("#layer-economy", 3);
    await look(h, "[data-part='region'] ul", 2);
    await h.click("#layer-agriculture", 3.5);
    await h.beat("region-fields");
    await h.click("#layer-infrastructure", 3.5);
    await h.beat("region-works");
    await h.click("#layer-economy", 2);
    // From the grove to the port.
    await look(h, "[data-part='chain']", 2);
    for (const s of ["grove", "press", "oil", "store", "port"]) await look(h, `[data-step='${s}']`, 2.4, 0.7);
    await h.beat("oil-chain");
    // The catalogue's four kinds.
    for (const k of ["housing", "agriculture", "infrastructure", "gardens"]) await h.click(`#kind-${k}`, 2.6);
    await h.beat("catalogue");
    await h.click("#kind-housing", 1.5);
    // The days ahead.
    await look(h, "#seasonbox", 3);
    await h.beat("days-ahead");
    await look(h, "[data-part='season-figures']", 3.5);
    await h.beat("season-figures");
    await h.click("#view-plan", 4);
    await h.beat("plan");
    await look(h, "svg.map g.field[data-field='olive-terrace']", 2);
    await look(h, "svg.map g.field[data-field='mill-field']", 2);
    await h.click("#view-3d", 4);
    await h.beat("back-to-3d");
  },

  async water(h) {
    await pose(h, "{ tx: 120, ty: 4, tz: 30, yaw: 0.2, pitch: 0.5, distance: 110 }", 4);
    await h.beat("channels");
    await h.wait(3);
    await pose(h, "{ tx: 330, ty: 14, tz: 100, yaw: 1.9, pitch: 0.34, distance: 230 }", 4);
    await pointField(h, "olive-terrace", 3);
    await h.beat("thirsty-terrace");
    await tab(h, "fields", 2);
    await look(h, "#card-olive-terrace .branch", 3);
    await h.beat("broken-branch");
    await tab(h, "works", 2);
    await look(h, "[data-act='work-repair']", 3);
    await h.beat("repair-offered");
    await h.click("[data-act='work-repair']", 2.5);
    await h.beat("repair-ordered");
    await look(h, "[data-act='work-expand']", 3);
    await h.beat("one-work-at-a-time");
    // The pool, and who the water serves first.
    await pose(h, "{ tx: 130, ty: 7, tz: -60, yaw: 0.9, pitch: 0.42, distance: 180 }", 4);
    await look(h, ".stats .stat[data-stat='water']", 2.5);
    await h.beat("the-pool");
    await tab(h, "valley", 2);
    await look(h, "#water-households", 2.5);
    await look(h, "#water-fields", 2.5);
    await h.beat("households-or-fields");
    await h.click("#water-fields", 3);
    await look(h, ".ahead", 3);
    await h.beat("fields-first");
    await h.click("#water-households", 3);
    await h.beat("households-first");
    // The days pass, one by one, until the branch is mended.
    await step(h, 2.5);
    await h.beat("a-day");
    await tab(h, "ledger", 2);
    await look(h, "[data-part='journal']", 3);
    await h.beat("journal");
    await tab(h, "works", 1.5);
    for (let i = 0; i < 6 && !(await h.test("h.state().built.repaired")); i++) await step(h, 2.2);
    await h.until("h.state().built.repaired", 10);
    await h.beat("branch-mended");
    await pose(h, "{ tx: 330, ty: 14, tz: 100, yaw: 1.9, pitch: 0.34, distance: 230 }", 3);
    await pointField(h, "olive-terrace", 2);
    await h.click("[data-act='work-expand']", 2.5);
    await h.beat("channel-carried-on");
    await run(h, 3, 1);
    await h.wait(1);
    await tab(h, "valley", 1.5);
    await look(h, "[data-quest='q01-water']", 3);
    await h.beat("water-arrives");
    await tab(h, "fields", 2);
    await look(h, "#card-olive-terrace", 3);
    await h.beat("terrace-drinks");
  },

  async fields(h) {
    await home(h, 3);
    await pointField(h, "mill-field", 3);
    await h.beat("ripe-wheat");
    const at = await fieldAt(h, "mill-field");
    if (at) {
      await h.r.move(at[0], at[1], 0.5);
      await h.r.click();
      await h.wait(2.5);
    } else await h.click("svg.map g.field[data-field='mill-field']", 2.5);
    await look(h, "#field-pop", 3);
    await h.beat("field-card");
    if (await h.test("document.querySelector('#field-pop [data-pop=close]')")) await tryClick(h, "#field-pop [data-pop='close']", 1);
    await tab(h, "fields", 2);
    await look(h, "#card-mill-field", 3);
    await look(h, "[data-act='harvest-wait-mill-field']", 2.5);
    await look(h, "[data-act='harvest-sell-mill-field']", 2.5);
    await h.beat("wait-or-sell");
    await look(h, ".stats .stat:not([data-stat])", 2.5);
    await h.beat("store-is-full");
    await h.click("[data-act='harvest-sell-mill-field']", 2.5);
    await h.beat("harvest-ordered");
    await pointField(h, "mill-field", 4);
    await h.beat("people-at-work");
    await step(h, 3);
    await look(h, "[data-quest='q02-harvest']", 3);
    await h.beat("first-harvest");
    await tab(h, "fields", 2);
    await look(h, "#card-mill-field", 3);
    await h.beat("field-fallow");
    if (!(await tryClick(h, "[data-act='sow-vegetables-mill-field']", 3))) await tryClick(h, "[data-act^='sow-'][data-act$='-mill-field']", 3);
    await h.beat("sown");
    await look(h, "#card-olive-terrace", 3);
    await look(h, "[data-act='first-olive-terrace']", 3);
    await h.beat("estate-first");
    await tab(h, "valley", 1.5);
    await look(h, "#advice", 3.5);
    await h.beat("stewards-eye");
    // The channel to the meadow is dug while the days go by.
    await tab(h, "works", 2);
    await look(h, "[data-act='work-expand']", 1);
    await look(h, "#tabpanel", 2.5);
    await h.beat("digging");
    while (!(await h.test("h.state().built.expanded")) && (await day(h)) < 60) await run(h, 2, 1);
    await h.beat("channel-done");
    await pose(h, "{ tx: -120, ty: 3, tz: 90, yaw: 1.2, pitch: 0.3, distance: 300 }", 4);
    await pointField(h, "river-meadow", 3);
    await h.beat("meadow-watered");
    await tab(h, "fields", 2);
    await look(h, "#card-river-meadow", 2.5);
    if (!(await tryClick(h, "[data-act='sow-vegetables-river-meadow']", 3))) await tryClick(h, "[data-act^='sow-'][data-act$='-river-meadow']", 3);
    await h.beat("meadow-sown");
    await look(h, "[data-part='season-figures']", 3);
    await h.beat("every-field-sown");
  },

  async building(h) {
    await tab(h, "works", 2);
    await look(h, "[data-part='catalogue']", 3);
    await h.beat("catalogue");
    await h.click("#kind-agriculture", 2.5);
    await h.click("#kind-housing", 2);
    // Open ground east of the village, seen from close by, as granada-play builds on it.
    await pose(h, "{ tx: 600, ty: 8, tz: 250, yaw: 1.2, pitch: 0.5, distance: 160 }", 4);
    await h.beat("open-ground");
    await h.click("[data-act='place-granary']", 2.5);
    await look(h, "#site-status", 2.5);
    await h.beat("choosing-ground");
    // Over a field the ground refuses, and says why.
    const field = await fieldAt(h, "olive-terrace");
    if (field) {
      await h.r.move(field[0], field[1], 1.2);
      await h.wait(2.5);
      await look(h, "#site-status", 2.5);
      await h.beat("ground-refused");
    }
    const at = await h.hk<[number, number] | null>("const s = h.stage(); return s ? s.screenOf(600, 8, 250) : null;");
    const placeAt = async (what: string, x: number, z: number) => {
      const p = await h.hk<[number, number] | null>(`const s = h.stage(); return s ? s.screenOf(${x}, 8, ${z}) : null;`);
      if (p) {
        await h.r.move(p[0], p[1], 1.2);
        await h.wait(2);
        await h.r.click();
        await h.wait(2);
      }
      if (!(await h.test(`h.state().placed.some((p) => p.what === '${what}')`))) {
        // The ground under the pointer would not take it: the middle of the view, as Enter builds there.
        await h.hk(`h.order({ kind: "place", what: "${what}", x: ${x}, z: ${z} }); return 0;`);
        await h.page.keyboard.press("Escape");
        await h.wait(1.5);
      }
    };
    void at;
    await placeAt("granary", 600, 250);
    await h.beat("granary-placed");
    await look(h, ".stats .stat[data-stat='treasury']", 2);
    await look(h, ".stats .stat[data-stat='timber']", 2);
    await h.beat("its-cost");
    await h.click("[data-act='place-house']", 2.5);
    await pose(h, "{ tx: 640, ty: 8, tz: 250, yaw: 1.0, pitch: 0.5, distance: 150 }", 3);
    await placeAt("house", 640, 250);
    await h.beat("house-placed");
    await pose(h, "{ tx: 620, ty: 8, tz: 250, yaw: 0.8, pitch: 0.45, distance: 130 }", 4);
    await h.beat("being-built");
    // The days pass while they rise; a question comes from the neighbours on the way.
    for (let i = 0; i < 12 && !(await h.test("h.state().placed.every((p) => p.done)")); i++) {
      await step(h, 2.4);
      if (await h.test("Object.values(h.state().decisions).some((d) => d.state === 'open')")) {
        await h.beat("neighbours-ask");
        await tend(h);
        await look(h, "[data-part='effects']", 3);
        await h.beat("water-shared");
      }
    }
    await h.wait(2);
    await h.beat("built");
    await look(h, "[data-quest='q05-granary']", 2.5);
    await look(h, "[data-quest='q04-home']", 2.5);
    await look(h, ".stats .stat[data-stat='population']", 2.5);
    await h.beat("room-for-more");
    await home(h, 3);
  },

  async market(h) {
    await tab(h, "market", 2.5);
    await look(h, "[data-part='market-table']", 3);
    await h.beat("village-market");
    await sweep(h, "[data-part='market-table'] tr:nth-child(2)", 4);
    await h.beat("buy-high-sell-low");
    await look(h, "[data-part='food-to-spare']", 3.5);
    await h.beat("food-to-spare");
    // Wheat, bought when the store runs short, as the careful steward does; a little, to show the price move.
    await look(h, "[data-act='buy-wheat-10']", 2);
    await h.beat("buying-wheat");
    if (await h.test("h.state().economy.treasury.available > 60000")) await tryClick(h, "[data-act='buy-wheat-10']", 2.5);
    await look(h, ".stats .stat[data-stat='food']", 2.5);
    await h.beat("food-days");
    // Olives: none in the store yet, so nothing to sell or press.
    await look(h, "[data-act='buy-olives-10']", 2);
    await h.beat("olives-later");
    await look(h, "[data-part='press']", 3.5);
    await h.beat("the-press");
    await look(h, "[data-part='port']", 3.5);
    await h.beat("the-port");
    await look(h, "[data-part='region'] svg.region", 3);
    await h.beat("road-to-malaga");
    await look(h, "[data-part='contract']", 4);
    await h.beat("the-contract");
    if (await tryClick(h, "[data-act='accept-oil-for-the-port']", 3)) await h.beat("contract-taken");
    await look(h, ".stats .stat[data-stat='treasury']", 3);
    await h.beat("money-set-aside");
    await look(h, "[data-part='chain']", 2);
    for (const s of ["grove", "press", "oil", "store", "port"]) await look(h, `[data-step='${s}']`, 2, 0.6);
    await h.beat("the-oil-road");
    await pose(h, "{ tx: 380, ty: 8, tz: 236, yaw: 0.2, pitch: 0.5, distance: 240 }", 4);
    await h.beat("market-road");
    await pose(h, "{ tx: 330, ty: 14, tz: 100, yaw: 1.9, pitch: 0.34, distance: 230 }", 4);
    await pointField(h, "olive-terrace", 3);
    await h.beat("olives-ripening");
  },

  async photo(h) {
    await home(h, 2);
    await look(h, "#view-photo", 2);
    await h.beat("photo-mode");
    await h.click("#view-photo", 3);
    await h.beat("page-put-away");
    const views: [string, string][] = [
      ["fields", "{ tx: -120, ty: 3, tz: 90, yaw: 1.2, pitch: 0.3, distance: 300 }"],
      ["village", "{ tx: 110, ty: 6, tz: 150, yaw: 0.5, pitch: 0.36, distance: 190 }"],
      ["mosque", "{ tx: 150, ty: 6, tz: 130, yaw: 2.6, pitch: 0.3, distance: 120 }"],
      ["mill", "{ tx: -30, ty: 5, tz: 46, yaw: 0.5, pitch: 0.28, distance: 90 }"],
      ["bridge", "{ tx: 6, ty: 5, tz: -120, yaw: 0.9, pitch: 0.24, distance: 150 }"],
      ["pool", "{ tx: 130, ty: 7, tz: -60, yaw: 0.9, pitch: 0.42, distance: 180 }"],
      ["terraces", "{ tx: 330, ty: 14, tz: 100, yaw: 1.9, pitch: 0.34, distance: 230 }"],
      ["hill-town", "{ tx: 540, ty: 20, tz: -60, yaw: 1.35, pitch: 0.16, distance: 330 }"],
      ["overview", "{ tx: 60, ty: 6, tz: 40, yaw: 1.5708, pitch: 0.9, distance: 860 }"],
    ];
    await h.r.move(1700, 1000, 0.8);
    for (const [name, p] of views) {
      await pose(h, p, 6);
      await h.beat(name);
      await h.wait(1.5);
    }
    // The picture's own season, weather and light.
    await pose(h, "{ tx: 110, ty: 6, tz: 150, yaw: 0.5, pitch: 0.36, distance: 190 }", 3);
    await pick(h, "photo-light", "evening", 5);
    await h.beat("evening");
    await pick(h, "photo-season", "3", 5);
    await h.beat("winter");
    await pick(h, "photo-rain", "on", 5);
    await h.beat("rain");
    await pick(h, "photo-season", "1", 4);
    await pick(h, "photo-rain", "off", 2);
    await pick(h, "photo-light", "morning", 5);
    await h.beat("summer-morning");
    await look(h, "#photo-lens", 2);
    await h.beat("lens");
    await h.page.keyboard.press("h");
    await h.wait(5);
    await h.beat("bare-picture");
    // Escape brings the controls back (a second Escape would leave).
    await h.page.keyboard.press("Escape");
    await h.wait(2);
    if (await h.test("h.photo().on && document.getElementById('photo-exit')")) {
      if (await h.test("h.photo().bare")) await h.page.keyboard.press("Escape");
      await h.wait(1);
      await h.click("#photo-exit", 3);
    }
    await h.beat("back-to-the-game");
    await home(h, 3);
  },

  async seasons(h) {
    await look(h, "#seasonbox", 3);
    await h.beat("the-year-ahead");
    const acted = async (did: string[]) => {
      if (did.includes("decided")) await h.beat("neighbours-answered");
      if (did.includes("harvest-olive-terrace")) {
        await pose(h, "{ tx: 330, ty: 14, tz: 100, yaw: 1.9, pitch: 0.34, distance: 230 }", 4);
        await h.beat("olive-harvest");
      } else if (did.some((d) => d.startsWith("harvest-"))) await h.beat(`harvest-day-${await day(h)}`);
      if (did.includes("pressed")) await h.beat("oil-pressed");
      if (did.includes("delivered")) {
        await look(h, "[data-step='port']", 3);
        await h.beat("oil-on-the-road");
      }
      if (did.includes("sent")) await h.beat("rest-to-the-port");
      if (did.includes("bought")) await h.beat("grain-bought");
      if (did.some((d) => d.startsWith("sow-"))) await h.beat(`sown-day-${await day(h)}`);
    };
    const seasonOf = () => h.hk<string>("return document.getElementById('day-line').textContent;");
    // A stretch of days at the steady speed, then a look round, until winter is over.
    const looks: [string, () => Promise<void>][] = [
      ["objectives", async () => { await tab(h, "valley", 1.5); await look(h, "#objectives", 3); }],
      ["journal", async () => { await tab(h, "ledger", 2); await look(h, "[data-part='journal']", 3.5); }],
      ["welfare", async () => { await look(h, ".stats .stat[data-stat='contentment']", 3); }],
      ["region-fields", async () => { await h.click("#layer-agriculture", 3); await h.click("#layer-economy", 1.5); }],
      ["the-fields", async () => { await tab(h, "fields", 2); await look(h, "#card-river-meadow", 3); }],
      ["whole-valley", async () => { await h.click("#view-overview", 5); await home(h, 3); }],
      ["forecast", async () => { await sweep(h, ".ahead", 4); }],
      ["the-store", async () => { await look(h, "[data-step='store']", 3); }],
      ["days-ahead", async () => { await look(h, "#seasonbox", 3.5); }],
      ["warnings", async () => { await look(h, "[data-part='warnings']", 3); }],
    ];
    let lastSeason = await seasonOf();
    let i = 0;
    for (let guard = 0; guard < 40 && !(await h.test("h.state().outcome")); guard++) {
      const to = Math.min(121, (await day(h)) + 5);
      await season(h, to, 1, acted);
      await pause(h);
      if (await h.test("h.state().outcome")) break;
      const now = await seasonOf();
      const seasonWord = (t: string) => t.split(/[,،]/)[0];
      if (seasonWord(now) !== seasonWord(lastSeason)) {
        lastSeason = now;
        await look(h, "#day-line", 3);
        await home(h, 3);
        await h.beat(`season-${await h.hk<number>("return Math.min(3, Math.floor((h.state().day - 1) / 30));")}-begins`);
      } else {
        const [name, fn] = looks[i++ % looks.length]!;
        await fn();
        if (i <= looks.length) await h.beat(name);
      }
      await h.wait(1);
    }
    await h.until("h.state().outcome", 30);
  },

  async "year-end"(h) {
    await h.until("document.querySelector('dialog.outcome[open]')", 10);
    await h.wait(3);
    await h.beat("the-end-of-winter");
    await look(h, "#outcome-title", 3);
    await look(h, "dialog.outcome .score", 3);
    await h.beat("the-score");
    if (await look(h, "#carry", 6)) await h.beat("what-goes-on");
    await sweep(h, "dialog.outcome", 5);
    await h.wait(3);
    await h.beat("buttons");
    await look(h, "#go-on", 3);
  },

  async "year-two"(h) {
    if (!(await h.test("document.getElementById('go-on')"))) {
      await h.beat("lost");
      return;
    }
    await h.click("#go-on", 3);
    await h.until("document.querySelector('dialog.brief[open]')", 10);
    await h.beat("merchants-of-malaga");
    const paras = h.page.locator("dialog.brief p");
    for (let i = 0; i < Math.min(await paras.count(), 2); i++) {
      const b = await paras.nth(i).boundingBox();
      if (b) await h.r.move(b.x + b.width / 2, b.y + b.height / 2, 0.9);
      await h.wait(Math.min(9, h.readTime(await paras.nth(i).innerText())));
    }
    await h.beat("the-new-brief");
    await h.click("#brief-start", 3);
    await h.beat("year-two-begins");
    await look(h, "#objectives", 2);
    const quests = h.page.locator("[data-quest]");
    for (let i = 0; i < (await quests.count()); i++) await look(h, `[data-quest] >> nth=${i}`, 2.4, 0.6);
    await h.beat("new-tasks");
    await look(h, ".stats", 3);
    await h.beat("carried-over");
    await tab(h, "market", 2.5);
    const cs = h.page.locator("[data-part='contract']");
    for (let i = 0; i < (await cs.count()); i++) await look(h, `[data-part='contract'] >> nth=${i}`, 4);
    await h.beat("two-contracts");
    if (await tryClick(h, "[data-act^='accept-']", 3)) await h.beat("contract-taken");
    await look(h, "[data-part='port']", 3);
    await h.beat("the-port-again");
    await home(h, 3);
    await h.beat("a-second-spring");
    for (let k = 0; k < 4; k++) {
      await season(h, (await day(h)) + 4, 1);
      await pause(h);
      await tab(h, (["fields", "valley", "market", "ledger"] as const)[k]!, 3);
      await h.wait(2);
    }
    await h.beat("the-year-goes-on");
    await h.click("#view-overview", 6);
    await h.beat("farewell");
    await h.wait(4);
  },
};

export const PARTS: Record<string, (h: H) => Promise<void>> = Object.fromEntries(Object.entries(PLAY).map(([k, f]) => [k, paced(f)]));

export const ORDER = ["brief", "tour", "water", "fields", "building", "market", "photo", "seasons", "year-end", "year-two"];
