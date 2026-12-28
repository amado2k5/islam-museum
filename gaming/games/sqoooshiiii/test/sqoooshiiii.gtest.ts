// sQoooshiiii, without a browser: all fifteen items are opened, each with its own touch, and played to the last piece
// on a canvas that draws nothing; the sound is wired against audio that refuses what real browsers refuse; and the pictures
// are the ones the manifest records.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { sqoooshiiii } from "../src/game.js";

const here = dirname(fileURLToPath(import.meta.url));
const read = (p: string) => readFileSync(resolve(here, p), "utf8");
const source = read("../src/game.js");

/** A page with a canvas that draws nothing, a clock that is turned by hand, and audio at the given rate. */
function page(rate: number) {
  const noop = () => {};
  const gradient = { addColorStop: noop };
  const context = (canvas: object) => {
    const state: Record<string, unknown> = {};
    return new Proxy({}, {
      get: (_t, k: string) => k === "createImageData" ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === "measureText" ? () => ({ width: 300 }) : /Gradient$|^createPattern$/.test(k) ? () => gradient : k === "canvas" ? canvas : k in state ? state[k] : noop,
      set: (_t, k: string, v) => { state[k] = v; return true; },
    });
  };
  const canvas = (): any => { let x: unknown; const c: any = { width: 1, height: 1, getContext: () => (x ??= context(c)) }; return c; };
  const element = (): any => ({ style: {}, children: [], attributes: {} as Record<string, string>, setAttribute(k: string, v: string) { this.attributes[k] = String(v); }, appendChild(c: unknown) { this.children.push(c); }, addEventListener: noop, scrollIntoView: noop });
  const listeners: Record<string, Array<(e: object) => void>> = {};
  const main = Object.assign(canvas(), { clientWidth: 390, clientHeight: 780, addEventListener: (t: string, f: (e: object) => void) => { (listeners[t] ??= []).push(f); }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 780 }), setPointerCapture: noop, focus: noop });
  const byId: Record<string, any> = { c: main, nav: element(), snd: element(), full: element(), hint: element() };
  // Audio that keeps the rule which silenced iPhones: an echo at another rate than the context's own is refused.
  const node = (): any => ({ to: [] as any[], connect(n: unknown) { this.to.push(n); }, gain: {}, pan: {}, threshold: {}, ratio: {}, attack: {}, release: {}, playbackRate: {} });
  const speaker = node();
  const started: any[] = [];
  class Audio {
    sampleRate = rate; state = "suspended"; destination = speaker;
    resume() { this.state = "running"; return Promise.resolve(); }
    suspend() { this.state = "suspended"; return Promise.resolve(); }
    close() { return Promise.resolve(); }
    createGain() { return node(); } createDynamicsCompressor() { return node(); } createStereoPanner() { return node(); }
    createBuffer(_c: number, n: number, sampleRate: number) { return { sampleRate, getChannelData: () => new Float32Array(n) }; }
    createConvolver() { const n = node(); Object.defineProperty(n, "buffer", { set(v: { sampleRate: number }) { if (v.sampleRate !== rate) throw new Error("NotSupportedError"); } }); return n; }
    createBufferSource() { const n = node(); n.start = () => { started.push(n); n.onended?.(); }; return n; }
  }
  const root = { asked: 0, requestFullscreen() { this.asked++; return Promise.resolve(); } };
  let frames: Array<(t: number) => void> = [];
  let now = 0;
  Object.assign(globalThis, {
    window: globalThis, innerWidth: 390, innerHeight: 780, devicePixelRatio: 2, AudioContext: Audio, addEventListener: noop, matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (f: (t: number) => void) => frames.push(f),
    document: { createElement: (t: string) => (t === "canvas" ? canvas() : element()), getElementById: (id: string) => byId[id], body: element(), documentElement: root, fullscreenEnabled: true, fullscreenElement: null, addEventListener: noop, hidden: false },
  });
  const step = (n = 1) => { for (let i = 0; i < n; i++) { now += 1000 / 60; const f = frames; frames = []; for (const g of f) g(now); } };
  const fire = (type: string, x: number, y: number) => { for (const f of listeners[type] ?? []) f({ pointerId: 1, button: 0, clientX: x, clientY: y, preventDefault: noop }); };
  const key = () => { for (const f of listeners.keydown ?? []) f({ key: " ", code: "Space", preventDefault: noop }); };
  const heard = (n: any): boolean => n === speaker || n.to.some(heard);
  return { step, fire, key, byId, root, started, heard, items: () => (globalThis as any).__g.SETS as Array<{ name: string; touch?: string }>, state: () => (globalThis as any).__g.s as { phase: string; fi: number; X0: number; Y0: number; FR: number; P: Array<{ on: boolean; x: number; y: number; r: number }> } };
}

type Page = ReturnType<typeof page>;
/** One finger's go at an item that is still whole: the same movement a player makes, drawn from the item's own touch. */
function touch(p: Page, kind: string | undefined, go: number): void {
  const { X0: x, Y0: y, FR: r } = p.state();
  const whole = () => p.state().phase === "whole";
  const drag = (points: Array<[number, number]>) => { const [from, ...rest] = points; p.fire("pointerdown", ...from!); for (const q of rest) if (whole()) { p.fire("pointermove", ...q); p.step(); } p.fire("pointerup", ...points.at(-1)!); p.step(4); };
  const line = (from: [number, number], to: [number, number]) => Array.from({ length: 17 }, (_, i): [number, number] => [from[0] + ((to[0] - from[0]) * i) / 16, from[1] + ((to[1] - from[1]) * i) / 16]);
  if (kind === "rub") { const v = y - r * 0.8 + (go % 6) * r * 0.32; drag(line([x - r * 0.8, v], [x + r * 0.8, v])); }
  else if (kind === "cut") { const h = x + r * (0.73 - 0.24 * (go % 9)); drag(line([h, y - r * 0.75], [h, y + r * 0.77])); }
  else if (kind === "pull") { drag(line([x + r * 0.2, y], [x + r * (go < 2 ? 0.75 : 1.4), y - r * 0.3])); p.step(12); }
  else { p.fire("pointerdown", x + r * (kind === "smash" ? 0 : 0.2), y); for (let i = 0; i < (kind === "squeeze" || kind === "blow" ? 32 : 6) && whole(); i++) p.step(); p.fire("pointerup", x, y); p.step(8); }
}

describe("sQoooshiiii", () => {
  for (const [rate, by] of [[44100, "a finger"], [48000, "the space bar"]] as const) {
    it(`plays all fifteen items, opened by ${by}, with every sound reaching the speaker at ${rate} Hz`, () => {
      const p = page(rate);
      sqoooshiiii({ media: null });
      const items = p.items();
      expect(items).toHaveLength(15);
      const until = (what: string, done: () => boolean, act: (i: number) => void = () => {}) => { for (let i = 0; !done(); i++) { if (i > 6000) throw new Error(`never reached: ${what}`); act(i); p.step(3); } };
      const met = new Set<number>();
      for (let k = 0; k < items.length; k++) {
        until("a whole item", () => p.state().phase === "whole");
        const item = items[p.state().fi]!;
        met.add(p.state().fi);
        until(`an open ${item.name}`, () => p.state().phase !== "whole", (i) => {
          if (i > 80) throw new Error(`${item.name} does not open`);
          if (by === "the space bar") { p.key(); p.step(12); } else touch(p, item.touch, i);
        });
        until(`the last piece of ${item.name}`, () => p.state().phase === "done", () => {
          for (const q of p.state().P) { expect(q.x, item.name).toBeGreaterThan(0); expect(q.x, item.name).toBeLessThan(390); }
          const q = p.state().P.find((o) => !o.on);
          if (q) { p.fire("pointerdown", q.x, q.y); p.fire("pointerup", q.x, q.y); }
        });
        until("the next item", () => p.state().phase !== "done");
      }
      expect(met.size).toBe(15);
      expect(p.started.length).toBeGreaterThan(150);
      expect(p.started.every(p.heard)).toBe(true);
      if (by === "a finger") expect(p.root.asked, "full screen is asked for by a push").toBeGreaterThan(0);
    }, 60_000);
  }

  it("has a name and two hints in the string tables for every item of the game", () => {
    const named = [...read("../src/ui/app.ts").matchAll(/\["([A-Z][a-z ]+)", "([a-z_]+)"\]/g)].map((m) => [m[1]!, m[2]!] as const);
    page(48000);
    sqoooshiiii({ media: null });
    expect(named.map(([name]) => name).sort()).toEqual(((globalThis as any).__g.SETS as Array<{ name: string }>).map((f) => f.name).sort());
    const words = JSON.parse(read("../i18n/en.json")) as Record<string, unknown>;
    for (const [, key] of named) for (const k of [key, `${key}_open`, `${key}_press`]) expect(typeof words[k], k).toBe("string");
  });

  it("uses exactly the pictures the art manifest records", () => {
    const manifest = JSON.parse(read("../../../art/manifest.json")) as { assets: Array<{ id: string; files: Array<{ path: string }> }> };
    const recorded = manifest.assets.find((a) => a.id === "sqoooshiiii/pictures")!.files.map((f) => f.path.replace("sqoooshiiii/", "")).filter((f) => f.endsWith(".webp"));
    const used = new Set([...source.matchAll(/'([a-z-]+\.webp)'/g)].map((m) => m[1]!));
    expect([...used].sort()).toEqual(recorded.sort());
    expect(manifest.assets.some((a) => a.id === "sqoooshiiii/title-font")).toBe(true);
  });

  it("is on the museum's games page as a prototype, may be found by crawlers, and asks nothing of another address", () => {
    const registry = JSON.parse(read("../../registry.json")) as { games: Array<{ id: string; status: string; listed?: boolean }> };
    expect(registry.games.find((g) => g.id === "sqoooshiiii")).toEqual({ id: "sqoooshiiii", status: "prototype", page: "games/sqoooshiiii/index.html", state: "docs/gaming/games/sqoooshiiii.md" });
    expect(read("../index.html")).not.toContain("noindex");
    expect(source.replace(/^\/\/.*$/gm, "")).not.toMatch(/https?:\/\//);
  });
});
