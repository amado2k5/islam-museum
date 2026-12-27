// sQoooshiiii, without a browser: the whole game is played through all five fruits on a canvas that draws nothing, its
// sound is wired against audio that refuses what real browsers refuse, and its pictures are the ones the manifest records.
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
  const element = (): any => ({ style: {}, children: [], attributes: {} as Record<string, string>, setAttribute(k: string, v: string) { this.attributes[k] = String(v); }, appendChild(c: unknown) { this.children.push(c); }, addEventListener: noop });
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
  const heard = (n: any): boolean => n === speaker || n.to.some(heard);
  return { step, fire, byId, root, started, heard, state: () => (globalThis as any).__g.s as { phase: string; fi: number; X0: number; Y0: number; FR: number; P: Array<{ on: boolean; x: number; y: number; r: number }> } };
}

describe("sQoooshiiii", () => {
  for (const rate of [44100, 48000]) {
    it(`plays through all five fruits, with every sound reaching the speaker at ${rate} Hz`, () => {
      const p = page(rate);
      sqoooshiiii({ media: null });
      const until = (what: string, done: () => boolean, act: () => void = () => {}) => { for (let i = 0; !done(); i++) { if (i > 6000) throw new Error(`never reached: ${what}`); act(); p.step(3); } };
      const met = new Set<number>();
      for (let k = 0; k < 5; k++) {
        until("a whole fruit", () => p.state().phase === "whole");
        const s = p.state();
        met.add(s.fi);
        until("an open fruit", () => p.state().phase !== "whole", () => { p.fire("pointerdown", s.X0 + s.FR * 0.4, s.Y0); p.step(6); p.fire("pointerup", 0, 0); });
        until("the last piece", () => p.state().phase === "done", () => {
          for (const q of p.state().P) { expect(q.x).toBeGreaterThan(0); expect(q.x).toBeLessThan(390); }
          const q = p.state().P.find((o) => !o.on);
          if (q) { p.fire("pointerdown", q.x, q.y); p.fire("pointerup", q.x, q.y); }
        });
        until("the next fruit", () => p.state().phase !== "done");
      }
      expect(met.size).toBe(5);
      expect(p.started.length).toBeGreaterThan(50);
      expect(p.started.every(p.heard)).toBe(true);
      expect(p.root.asked, "full screen is asked for by a push").toBeGreaterThan(0);
    });
  }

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
