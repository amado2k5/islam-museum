// The graphics levels, the visitor's settings and the governor that keeps the picture smooth (view/quality.ts,
// view/govern.ts): finding E02a of the outside review of 9 December 2026.
import { describe, expect, it } from "vitest";
import { Governor, LADDER, Screen, snapRefresh, type Free } from "../src/view/govern";
import { DENSITIES, DETAILS, QUALITY, RECOMMENDED, RECOVER_AFTER, SCALES, TIERS, above, below, learn, plan, rebuilds, recommend, rememberedOf, settingsOf, tierOf, type Device, type Quality } from "../src/view/quality";

const DESK: Device = { webgpu: true, cores: 10, memory: 8, handheld: false };
const ALL: Free = { scale: true, detail: true, density: true };

describe("the graphics levels", () => {
  it("run from Extreme to Low, each no finer than the one above it in anything", () => {
    expect(TIERS).toEqual(["extreme", "ultra", "high", "balanced", "low"]);
    const numbers: (keyof Quality)[] = ["pixelRatio", "samples", "rings", "spokes", "ripple", "caustic", "causticGrid", "shafts", "cloud", "reach", "shadow", "motes", "anisotropy", "detail", "rockReach", "lifeReach", "court"];
    for (let i = 1; i < TIERS.length; i++) {
      const finer = QUALITY[TIERS[i - 1]!];
      const coarser = QUALITY[TIERS[i]!];
      expect(coarser.tier).toBe(TIERS[i]);
      for (const k of numbers) expect(coarser[k] as number, `${k} of ${coarser.tier}`).toBeLessThanOrEqual(finer[k] as number);
      expect(coarser.crust[0]).toBeLessThanOrEqual(finer.crust[0]);
      expect(coarser.crust[1]).toBeLessThanOrEqual(finer.crust[1]);
    }
  });

  it("Extreme is more than Ultra in what is seen, not Ultra by another name", () => {
    const e = QUALITY.extreme;
    const u = QUALITY.ultra;
    const more: (keyof Quality)[] = ["rings", "caustic", "causticGrid", "shafts", "reach", "shadow", "motes", "anisotropy", "detail", "rockReach", "lifeReach", "court"];
    for (const k of more) expect(e[k] as number, k).toBeGreaterThan(u[k] as number);
    expect(e.crust[0]).toBeGreaterThan(u.crust[0]);
  });

  it("the levels below High fetch no finer copy of a photograph than their own", () => {
    expect(QUALITY.balanced.media).toBe("1k");
    expect(QUALITY.low.media).toBe("1k");
    expect(plan({ ...RECOMMENDED, level: "extreme", textures: "1k" }, DESK).quality.media).toBe("1k");
  });

  it("High, Ultra, Balanced and Low draw what they drew before there was an Extreme", () => {
    // (the pictures and measurements of 8 and 9 December 2026 were taken at these)
    expect(QUALITY.high).toMatchObject({ pixelRatio: 1.5, samples: 4, rings: 360, spokes: 448, ripple: 256, caustic: 1024, causticGrid: 448, shafts: 28, cloud: 3, bloom: true, reach: 420, shadow: 2048, motes: 9000, media: "2k", anisotropy: 8, detail: 1, rockReach: 130, lifeReach: 70, crust: [22, 76], court: 2048 });
    expect(QUALITY.ultra).toMatchObject({ pixelRatio: 2, shadow: 4096, shafts: 40, reach: 520, motes: 14000, rockReach: 130, lifeReach: 70, detail: 1 });
    expect(QUALITY.balanced).toMatchObject({ pixelRatio: 1.25, shadow: 1024, shafts: 18, reach: 320, motes: 5000, rockReach: 128, lifeReach: 45, media: "1k" });
    expect(QUALITY.low).toMatchObject({ pixelRatio: 1, samples: 0, shadow: 0, shafts: 0, bloom: false, reach: 240, motes: 2000, rockReach: 96, lifeReach: 45, anisotropy: 2, court: 1024 });
  });

  it("are named in an address as they are called, and Low by its old name too", () => {
    expect(tierOf("extreme")).toBe("extreme");
    expect(tierOf("mobile")).toBe("low");
    expect(tierOf("auto")).toBeUndefined();
    expect(tierOf(null)).toBeUndefined();
    expect(tierOf("toString")).toBeUndefined();
    expect(below("extreme")).toBe("ultra");
    expect(below("low")).toBeUndefined();
    expect(above("extreme")).toBeUndefined();
    expect(above("balanced")).toBe("high");
  });
});

describe("the visitor's settings", () => {
  it("come back as they were kept, and anything unknown is put back to what is recommended", () => {
    const mine = { level: "ultra", scale: 0.75, rate: 30, detail: 0.85, density: 0.9, shadows: "off", shafts: "off", caustics: "coarse", textures: "1k", effects: "off" };
    expect(settingsOf(mine)).toEqual(mine);
    expect(settingsOf(JSON.parse(JSON.stringify(settingsOf(mine))))).toEqual(mine);
    expect(settingsOf(null)).toEqual(RECOMMENDED);
    expect(settingsOf("high")).toEqual(RECOMMENDED);
    expect(settingsOf({ level: "godlike", scale: 3, rate: 144, detail: "0.85", density: -1, shadows: true, shafts: null, caustics: "none", textures: "8k", effects: 1 })).toEqual(RECOMMENDED);
    expect(settingsOf({ level: "mobile" }).level).toBe("low");
    for (const s of SCALES) expect(settingsOf({ scale: s }).scale).toBe(s);
    for (const d of DETAILS) expect(settingsOf({ detail: d }).detail).toBe(d);
    for (const d of DENSITIES) expect(settingsOf({ density: d }).density).toBe(d);
  });

  it("a level chosen by hand stands as it is, and nothing of it is governed", () => {
    for (const tier of TIERS) {
      const p = plan({ ...RECOMMENDED, level: tier }, DESK);
      expect(p.tier).toBe(tier);
      expect(p.why).toBe("chosen");
      expect(p.governed).toBe(false);
      expect(p.free).toEqual({ scale: false, detail: false, density: false });
      expect(p.quality).toEqual(QUALITY[tier]);
      expect([p.scale, p.detail, p.density]).toEqual([1, 1, 1]);
      expect(p.target).toBeCloseTo(16.67, 2);
    }
    // nor is a remembered ceiling or a weak machine put above the visitor's own choice
    expect(plan({ ...RECOMMENDED, level: "extreme" }, { ...DESK, cores: 2, memory: 2 }, { ceiling: "high" }).tier).toBe("extreme");
  });

  it("with Auto, a lever set by hand is kept and is not the governor's to move", () => {
    const p = plan({ ...RECOMMENDED, scale: 0.75, detail: 0.85 }, DESK);
    expect(p.governed).toBe(true);
    expect(p.free).toEqual({ scale: false, detail: false, density: true });
    expect([p.scale, p.detail, p.density]).toEqual([0.75, 0.85, 1]);
    expect(plan({ ...RECOMMENDED, rate: 30 }, DESK).target).toBeCloseTo(33.33, 2);
    expect(plan(RECOMMENDED, DESK).target).toBeCloseTo(16.67, 2);
    expect(plan({ ...RECOMMENDED, rate: 0 }, DESK).target).toBe(0);
  });

  it("what is turned off is off at any level, and the rest of the level is untouched", () => {
    const p = plan({ ...RECOMMENDED, level: "extreme", shadows: "off", shafts: "off", caustics: "coarse", effects: "off" }, DESK);
    expect(p.quality).toEqual({ ...QUALITY.extreme, shadow: 0, shafts: 0, caustic: 256, causticGrid: 160, bloom: false, motes: 0 });
    // the table itself is never written to
    expect(QUALITY.extreme.shadow).toBe(8192);
  });

  it("a level named in the address stands exactly as its table says, whatever is kept on the device", () => {
    const kept = { ...RECOMMENDED, level: "low" as const, scale: 0.5, shadows: "off" as const };
    const p = plan(kept, { ...DESK, handheld: true }, { ceiling: "balanced", unfinished: 5, unfinishedAt: "high" }, "ultra");
    expect(p).toMatchObject({ tier: "ultra", why: "address", governed: false, scale: 1, detail: 1, density: 1, target: 0 });
    expect(p.quality).toEqual(QUALITY.ultra);
  });

  it("says which changes need the sea built again", () => {
    expect(rebuilds(RECOMMENDED, { ...RECOMMENDED, scale: 0.6, detail: 0.7, density: 0.8, rate: 30 })).toBe(false);
    for (const change of [{ level: "high" }, { shadows: "off" }, { shafts: "off" }, { caustics: "coarse" }, { textures: "1k" }, { effects: "off" }] as const) expect(rebuilds(RECOMMENDED, { ...RECOMMENDED, ...change })).toBe(true);
  });
});

describe("the level a device is started at", () => {
  it("is High on a capable machine's first visit, Balanced on a modest one, Low in the hand or without WebGPU", () => {
    expect(recommend(DESK)).toEqual({ tier: "high", why: "capable" });
    expect(recommend({ ...DESK, memory: undefined })).toEqual({ tier: "high", why: "capable" });
    expect(recommend({ ...DESK, cores: 4 })).toEqual({ tier: "balanced", why: "modest" });
    expect(recommend({ ...DESK, memory: 4 })).toEqual({ tier: "balanced", why: "modest" });
    expect(recommend({ ...DESK, handheld: true })).toEqual({ tier: "low", why: "handheld" });
    expect(recommend({ ...DESK, webgpu: false }, { held: "ultra" })).toEqual({ tier: "low", why: "fallback" });
    expect(plan({ ...RECOMMENDED, level: "extreme" }, { ...DESK, webgpu: false })).toMatchObject({ tier: "low", why: "fallback" });
  });

  it("goes one level above what the device held at full, as far as Extreme, and never into a level that proved too much", () => {
    expect(recommend(DESK, { held: "high" })).toEqual({ tier: "ultra", why: "held" });
    expect(recommend(DESK, { held: "ultra" })).toEqual({ tier: "extreme", why: "held" });
    expect(recommend(DESK, { held: "extreme" })).toEqual({ tier: "extreme", why: "held" });
    expect(recommend({ ...DESK, cores: 4 }, { held: "balanced" })).toEqual({ tier: "high", why: "held" });
    // (what it held is below where it would start anyway: nothing changes)
    expect(recommend(DESK, { held: "low" })).toEqual({ tier: "high", why: "capable" });
    expect(recommend(DESK, { held: "high", ceiling: "ultra" })).toEqual({ tier: "high", why: "ceiling" });
    expect(recommend(DESK, { ceiling: "high" })).toEqual({ tier: "balanced", why: "ceiling" });
    expect(recommend(DESK, { ceiling: "low" })).toEqual({ tier: "low", why: "ceiling" });
  });

  it("learns from a sitting: a level held at full, a level that was too much, and nothing from a short one or a chosen level", () => {
    const sat = { governed: true, seconds: 300, settled: 0, rungs: LADDER.length };
    expect(learn({}, "high", sat)).toEqual({ held: "high" });
    expect(learn({ held: "high" }, "ultra", sat)).toEqual({ held: "ultra" });
    expect(learn({ held: "ultra" }, "high", sat)).toEqual({ held: "ultra" });
    expect(learn({ ceiling: "ultra" }, "ultra", sat)).toEqual({ held: "ultra" });
    expect(learn({ held: "high" }, "ultra", { ...sat, settled: 4 })).toEqual({ held: "high", ceiling: "ultra" });
    expect(learn({ held: "ultra" }, "ultra", { ...sat, settled: 3 })).toEqual({ held: "high", ceiling: "ultra" });
    expect(learn({}, "low", { ...sat, settled: 7 })).toEqual({ ceiling: "low" });
    // (a rung or two lower is neither: the level suits the device as the governor keeps it)
    expect(learn({ held: "high" }, "ultra", { ...sat, settled: 2 })).toEqual({ held: "high" });
    expect(learn({ held: "high" }, "ultra", { ...sat, seconds: 40 })).toEqual({ held: "high" });
    expect(learn({ held: "high" }, "extreme", { ...sat, governed: false })).toEqual({ held: "high" });
    // and a start that reached a steady picture is no longer an unfinished one
    expect(learn({ unfinished: 1, unfinishedAt: "high" }, "high", { ...sat, seconds: 5 })).toEqual({});
  });

  it("after starts that never reached a steady picture, begins at the lightest level whatever was chosen, and says why", () => {
    const stuck = { unfinished: RECOVER_AFTER, unfinishedAt: "extreme" as const };
    expect(plan({ ...RECOMMENDED, level: "extreme" }, DESK, stuck)).toMatchObject({ tier: "low", why: "recovery", governed: false });
    expect(plan(RECOMMENDED, DESK, stuck)).toMatchObject({ tier: "low", why: "recovery" });
    // one unfinished start is not enough (a visitor may simply have closed the page), and Low has nothing below it
    expect(plan({ ...RECOMMENDED, level: "extreme" }, DESK, { unfinished: RECOVER_AFTER - 1, unfinishedAt: "extreme" }).tier).toBe("extreme");
    expect(plan({ ...RECOMMENDED, level: "low" }, DESK, { unfinished: 9, unfinishedAt: "low" })).toMatchObject({ tier: "low", why: "chosen" });
    expect(rememberedOf({ held: "ultra", ceiling: "nope", unfinished: 2, unfinishedAt: "mobile", other: 1 })).toEqual({ held: "ultra", unfinished: 2, unfinishedAt: "low" });
    expect(rememberedOf("x")).toEqual({});
  });
});

/**
 * A screen and a machine to try the governor on: a frame costs `cost(t)` milliseconds at full, less as the levers
 * come down (the pixels' share falls with the square of the scale), and is shown at the screen's next tick.
 */
function sit(g: Governor, seconds: number, cost: (t: number) => number, screen = 1000 / 60, from = 0): { t: number; rungs: number[] } {
  let t = from;
  const rungs: number[] = [];
  g.frame(screen, t, screen);
  while (t < from + seconds) {
    const l = g.levers;
    const ms = cost(t - from) * (0.25 + 0.45 * l.scale * l.scale + 0.2 * l.detail + 0.1 * l.density);
    const gap = Math.max(1, Math.ceil(ms / screen - 1e-9)) * screen;
    t += gap / 1000;
    g.frame(gap, t, screen);
    rungs.push(g.rung);
  }
  return { t, rungs };
}

describe("the screen's own interval", () => {
  it("is heard before anything is drawn, and a slow sea does not lengthen it", () => {
    for (const hz of [50, 60, 120, 144]) {
      const s = new Screen();
      const tick = 1000 / hz;
      let t = 0;
      for (let i = 0; i < 40; i++) s.tick((t += tick), true);
      expect(s.refresh).toBeCloseTo(tick, 3);
      // the sea then costs three ticks a frame: the screen is still what it was
      for (let i = 0; i < 200; i++) s.tick((t += tick * 3));
      expect(s.refresh).toBeCloseTo(tick, 3);
    }
  });

  it("is heard true through the jitter of a real screen's ticks, early and late by turns", () => {
    for (const hz of [60, 120, 144, 165]) {
      const s = new Screen();
      const tick = 1000 / hz;
      let t = 0;
      // (ticks a browser reports come up to a millisecond and a half early or late: the measured 120 a second read as 135)
      for (let i = 0; i < 120; i++) {
        t += tick;
        s.tick(t + Math.sin(i * 2.3) * 1.5, true);
      }
      expect(s.refresh).toBeCloseTo(tick, 3);
    }
    // and once the sea is drawn at every tick, the same jitter does not walk it down (D5-21 of the fifth review)
    for (const hz of [60, 120, 144]) {
      const s = new Screen();
      const tick = 1000 / hz;
      let t = 0;
      for (let i = 0; i < 60; i++) s.tick((t += tick), true);
      for (let i = 0; i < 2000; i++) {
        t += tick;
        s.tick(t + Math.sin(i * 1.7) * 1.4 + (i % 7 === 0 ? -1.2 : 0));
      }
      expect(s.refresh).toBeCloseTo(tick, 3);
    }
    expect(snapRefresh(1000 / 120 - 0.25)).toBeCloseTo(1000 / 120, 6);
    expect(snapRefresh(18)).toBe(18);
  });

  it("is sixty a second until it has been heard, and is shortened by a frame that comes sooner", () => {
    const s = new Screen();
    expect(s.refresh).toBeCloseTo(16.67, 2);
    let t = 0;
    for (let i = 0; i < 60; i++) s.tick((t += 1000 / 120));
    expect(s.refresh).toBeCloseTo(8.33, 2);
    // a few long gaps while the page was busy starting do not lengthen what was heard
    const busy = new Screen();
    t = 0;
    for (let i = 0; i < 60; i++) busy.tick((t += i % 6 === 0 ? 90 : 1000 / 60), true);
    expect(busy.refresh).toBeCloseTo(16.67, 2);
  });

  it("passes over ticks only where the screen is about twice as fast as what is asked, and then evenly", () => {
    const drawn = (hz: number, hold: number): number => {
      const s = new Screen();
      s.refresh = 1000 / hz;
      let frames = 0;
      let last = -1e9;
      for (let i = 0; i < hz * 10; i++) {
        const now = (i * 1000) / hz;
        if (s.draws(hold, now - last)) {
          frames++;
          last = now;
        }
      }
      return frames / 10;
    };
    expect(drawn(60, 1000 / 60)).toBe(60);
    expect(drawn(120, 1000 / 60)).toBe(60);
    expect(drawn(144, 1000 / 60)).toBe(72);
    expect(drawn(75, 1000 / 60)).toBe(75);
    expect(drawn(60, 1000 / 30)).toBe(30);
    expect(drawn(120, 0)).toBe(120);
  });
});

describe("the governor", () => {
  it("leaves a picture that is smooth alone, and says a finer level could be tried", () => {
    const g = new Governor(0, ALL);
    const { rungs } = sit(g, 120, () => 9);
    expect(new Set(rungs)).toEqual(new Set([0]));
    expect(g.moves).toEqual([]);
    expect(g.refresh).toBeCloseTo(16.67, 1);
    expect(g.advice).toBe("raise");
    expect(g.settled).toBe(0);
  });

  it("lowers a rung at a time until the picture is smooth, and then stays", () => {
    const g = new Governor(0, ALL);
    // (a third too slow at full: every other frame misses its tick)
    const { rungs } = sit(g, 90, () => 22);
    expect(g.rung).toBeGreaterThan(0);
    expect(g.rung).toBeLessThan(LADDER.length - 1);
    for (const m of g.moves.filter((m) => m.why === "slow")) expect(m.to - m.from).toBeGreaterThanOrEqual(1), expect(m.to - m.from).toBeLessThanOrEqual(2);
    // no two moves closer than the time a move is given to show what it did
    for (let i = 1; i < g.moves.length; i++) expect(g.moves[i]!.t - g.moves[i - 1]!.t).toBeGreaterThanOrEqual(1.5);
    // never a change frame by frame: the rung changes a handful of times in five thousand frames
    let changes = 0;
    for (let i = 1; i < rungs.length; i++) if (rungs[i] !== rungs[i - 1]) changes++;
    expect(changes).toBe(g.moves.length);
    expect(changes).toBeLessThan(12);
  });

  it("does not swing: a rung given back and lost is tried again only after twice the wait", () => {
    const g = new Governor(0, ALL);
    sit(g, 600, () => 22);
    const failed = g.moves.filter((m) => m.why === "trial failed");
    const trials = g.moves.filter((m) => m.why === "trial");
    expect(trials.length).toBeGreaterThan(1);
    expect(failed.length).toBeGreaterThan(0);
    // the waits between trials grow: 15 s, then 30, 60, 120, and no more than 240
    const gaps = trials.slice(1).map((m, i) => m.t - trials[i]!.t);
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]!).toBeGreaterThanOrEqual(gaps[i - 1]! * 0.95);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(260);
    // in ten minutes of a load that never changes, a handful of moves in all
    expect(g.moves.length).toBeLessThan(16);
    // and the picture is on its low rung nearly all the time (a trial is eight seconds or less)
    expect(g.advice).toBeUndefined();
  });

  it("gives the rungs back when the load is gone, one at a time", () => {
    const g = new Governor(0, ALL);
    const first = sit(g, 60, () => 30);
    const low = g.rung;
    expect(low).toBeGreaterThan(1);
    sit(g, 400, () => 8, 1000 / 60, first.t);
    expect(g.rung).toBe(0);
    const back = g.moves.filter((m) => m.why === "trial");
    expect(back.length).toBeGreaterThanOrEqual(low);
    for (const m of back) expect(m.from - m.to).toBe(1);
    expect(g.moves.filter((m) => m.why === "trial failed" && m.t > first.t + 1)).toEqual([]);
  });

  it("one long frame lowers nothing: a stall is counted, not shed", () => {
    const g = new Governor(0, ALL);
    let t = 0;
    g.frame(16.67, t, 16.67);
    for (let i = 0; i < 6000; i++) {
      // a third of a second lost every ten seconds, as the reef's making once cost
      const gap = i % 600 === 599 ? 350 : 16.67;
      t += gap / 1000;
      g.frame(gap, t, 16.67);
    }
    expect(g.rung).toBe(0);
    expect(g.moves).toEqual([]);
    expect(g.stalls).toBe(10);
  });

  it("but a sea in which every frame is that long is not stalling: it is lowered, two rungs at a time at the most", () => {
    const g = new Governor(0, ALL);
    // a tenth of a second a frame at full
    sit(g, 30, () => 95);
    expect(g.rung).toBeGreaterThan(3);
    for (const m of g.moves) expect(m.to - m.from).toBeLessThanOrEqual(2);
  });

  it("is not fooled by a tab that was away", () => {
    const g = new Governor(0, ALL);
    const a = sit(g, 20, () => 9);
    g.frame(45000, a.t + 45, 1000 / 60);
    sit(g, 20, () => 9, 1000 / 60, a.t + 45);
    expect(g.rung).toBe(0);
    expect(g.stalls).toBe(0);
  });

  it("holds thirty frames a second when asked, and sees room there without a trial failing", () => {
    const g = new Governor(1000 / 30, ALL);
    // 26 ms at full: too slow for sixty, easy for thirty
    sit(g, 60, () => 26);
    expect(g.target).toBeCloseTo(33.33, 1);
    expect(g.rung).toBe(0);
    expect(g.moves).toEqual([]);
    // 45 ms at full: lowered until it fits in 33
    const h = new Governor(1000 / 30, ALL);
    sit(h, 60, () => 45);
    expect(h.rung).toBeGreaterThan(0);
  });

  it("on a faster screen holds to that screen", () => {
    const g = new Governor(0, ALL);
    sit(g, 30, () => 6, 1000 / 120);
    expect(g.refresh).toBeCloseTo(8.33, 1);
    expect(g.rung).toBe(0);
    const h = new Governor(1000 / 60, ALL);
    sit(h, 30, () => 12, 1000 / 120);
    // (asked for sixty on a screen of a hundred and twenty: twelve milliseconds is within it)
    expect(h.rung).toBe(0);
  });

  it("moves only the levers left to it, and with none left does nothing", () => {
    const g = new Governor(0, { scale: false, detail: true, density: true });
    expect(g.rungs.every((r) => r.scale === 1)).toBe(true);
    expect(g.rungs.length).toBeLessThan(LADDER.length);
    // (a sea these two levers do lighten: three of the screen's intervals a frame at the top of the ladder, two at its foot)
    sit(g, 120, () => 36);
    expect(g.levers.scale).toBe(1);
    expect(g.levers.detail).toBeLessThan(1);
    const none = new Governor(0, { scale: false, detail: false, density: false });
    expect(none.idle).toBe(true);
    sit(none, 60, () => 60);
    expect(none.rung).toBe(0);
    expect(none.moves).toEqual([]);
    expect(none.advice).toBeUndefined();
  });

  it("at the lowest rung and still slow, says a lower level is needed, once, and goes on holding", () => {
    const g = new Governor(0, ALL);
    sit(g, 120, () => 90);
    expect(g.rung).toBe(LADDER.length - 1);
    expect(g.advice).toBe("lower");
    expect(g.settled).toBe(LADDER.length - 1);
    expect(g.state()).toMatchObject({ rung: LADDER.length - 1, of: LADDER.length, advice: "lower" });
  });

  it("at the foot and still slow, puts the ladder to the proof once: a ladder that shortens the frames is gone down again", () => {
    // (the same sea: its frames are six of the screen's intervals at the top of the ladder and three at its foot)
    const g = new Governor(0, ALL);
    const first = sit(g, 120, () => 90);
    const whys = g.moves.map((m) => m.why);
    expect(whys.filter((w) => w === "proof")).toHaveLength(1);
    expect(whys.filter((w) => w === "gain")).toHaveLength(1);
    expect(whys).not.toContain("no gain");
    const proof = g.moves.find((m) => m.why === "proof")!;
    expect(proof).toMatchObject({ from: LADDER.length - 1, to: 0 });
    expect(g.moves.at(-1)).toMatchObject({ why: "gain", from: 0, to: LADDER.length - 1 });
    // the levers were back at the top for a few seconds and no longer
    expect(first.rungs.filter((r) => r === 0).length * 0.1).toBeLessThan(15);
    const moves = g.moves.length;
    sit(g, 300, () => 90, 1000 / 60, first.t);
    expect(g.moves.length).toBe(moves);
    expect(g.rung).toBe(LADDER.length - 1);
  });

  it("when the whole ladder gains nothing, gives the picture back, says a lower level is needed, and leaves the ladder alone", () => {
    // a sea whose weight no lever lightens: every frame is three of the screen's intervals, whatever the rung
    const g = new Governor(1000 / 60, ALL);
    const screen = 1000 / 120;
    let t = 0;
    let lowest = 0;
    g.frame(screen, t, screen);
    const swim = (until: number) => {
      while (t < until) {
        t += 0.025;
        g.frame(25, t, screen);
        lowest = Math.max(lowest, g.rung);
      }
    };
    swim(90);
    expect(lowest).toBe(LADDER.length - 1);
    expect(g.rung).toBe(0);
    expect(g.levers).toEqual({ scale: 1, detail: 1, density: 1 });
    expect(g.advice).toBe("lower");
    expect(g.moves.at(-2)).toMatchObject({ why: "proof", from: LADDER.length - 1, to: 0 });
    expect(g.moves.at(-1)).toMatchObject({ why: "no gain", from: 0, to: 0 });
    // (the level was too much, and is remembered so, though the picture ends at full)
    expect(g.settled).toBe(LADDER.length - 1);
    const moves = g.moves.length;
    swim(300);
    expect(g.moves.length).toBe(moves);
    expect(g.rung).toBe(0);
  });

  it("is not taken in by a slow start: frames that shortened of themselves are not the ladder's gain", () => {
    // As on the one machine on 9 December 2026: four of the screen's intervals a frame while the page is still
    // starting, three once it has started, and the same at every rung. The going down begins during the start.
    const g = new Governor(1000 / 60, ALL);
    const screen = 1000 / 120;
    let t = 0;
    g.frame(screen, t, screen);
    while (t < 120) {
      const gap = t < 22 ? 4 * screen : 3 * screen;
      t += gap / 1000;
      g.frame(gap, t, screen);
    }
    expect(g.moves.some((m) => m.why === "slow" && m.to === LADDER.length - 1)).toBe(true);
    expect(g.moves.at(-1)).toMatchObject({ why: "no gain", from: 0, to: 0 });
    expect(g.rung).toBe(0);
    expect(g.advice).toBe("lower");
  });

  it("its ladder only ever goes down, and never below half the pixels", () => {
    for (let i = 1; i < LADDER.length; i++) {
      const a = LADDER[i - 1]!;
      const b = LADDER[i]!;
      expect(b.scale).toBeLessThanOrEqual(a.scale);
      expect(b.detail).toBeLessThanOrEqual(a.detail);
      expect(b.density).toBeLessThanOrEqual(a.density);
      // a bounded step: no lever falls by more than a sixth at once
      expect(a.scale - b.scale).toBeLessThanOrEqual(0.11);
      expect(a.detail - b.detail).toBeLessThanOrEqual(0.16);
    }
    expect(LADDER[0]).toEqual({ scale: 1, detail: 1, density: 1 });
    expect(LADDER[LADDER.length - 1]!.scale).toBe(0.5);
  });
});
