import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STEPS, overall, within } from "../src/ui/boot";

describe("the loading screen's account of a start", () => {
  it("counts a step that fetches by its files, and one that builds by time, never past nine tenths of it", () => {
    expect(within({ done: 3, asked: 12 }, 99, 1)).toBeCloseTo(0.25, 6);
    expect(within({ done: 12, asked: 12 }, 0, 1)).toBe(1);
    // (nothing asked for yet: the step is counted by time)
    expect(within({ done: 0, asked: 0 }, 0, 1)).toBe(0);
    expect(within(undefined, 1, 1)).toBeGreaterThan(0.5);
    expect(within(undefined, 1e6, 1)).toBeLessThanOrEqual(0.9);
  });

  it("moves from nothing to everything, in step order, and never outside them", () => {
    expect(overall(0, 0)).toBe(0);
    expect(overall(STEPS.length, 0)).toBeCloseTo(1, 6);
    let last = -1;
    for (let i = 0; i < STEPS.length; i++)
      for (const part of [0, 0.5, 1]) {
        const o = overall(i, part);
        expect(o).toBeGreaterThanOrEqual(last);
        last = o;
      }
    expect(overall(2, 5)).toBe(overall(2, 1));
    expect(overall(2, -1)).toBe(overall(2, 0));
  });

  it("names every step in all seven languages", () => {
    for (const lang of ["ar", "en", "ur", "fr", "es", "tr", "id"]) {
      const t = JSON.parse(readFileSync(new URL(`../i18n/${lang}.json`, import.meta.url), "utf8")) as Record<string, string>;
      for (const s of STEPS) expect(t[s.key], `${lang} ${s.key}`).toBeTruthy();
      for (const k of ["load_step", "load_files", "load_note", "load_tabs", "load_close", "device_lost", "device_lost_restart"]) expect(t[k], `${lang} ${k}`).toBeTruthy();
    }
  });
});

// ---- the fifth outside review (9 December 2026): a true last word, failed files said, a start that can be stopped,
// a kept place that is checked, and the turtle's skin painted in pieces
import { BootProgress, Stopped } from "../src/ui/boot";
import { store } from "../src/ui/graphics";
import { turtleSkin, turtleSkinGently } from "../src/view/life/turtle";

function fakeElements() {
  const attrs: Record<string, string> = {};
  const box = (): { textContent: string; style: Record<string, string> } => ({ textContent: "", style: {} });
  const meter = { ...box(), setAttribute: (k: string, v: string) => (attrs[k] = v) };
  return { el: { text: box(), bar: box(), meter, step: box() }, attrs };
}

function withPage<T>(run: () => Promise<T>): Promise<T> {
  const g = globalThis as Record<string, unknown>;
  const saved = { document: g.document, requestAnimationFrame: g.requestAnimationFrame, sessionStorage: g.sessionStorage };
  const kept = new Map<string, string>();
  g.document = { hidden: false, addEventListener: () => {}, removeEventListener: () => {} };
  g.requestAnimationFrame = (f: () => void) => setTimeout(f, 0);
  g.sessionStorage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  return run().finally(() => Object.assign(g, saved));
}

describe("the loading screen after the fifth outside review", () => {
  it("ends at 100% in what is seen and in what is read aloud alike", () =>
    withPage(async () => {
      const { el, attrs } = fakeElements();
      const p = new BootProgress(el as never, { load_step: "Step {step} of {steps} · about {pct}% ready" }, () => ({ done: 0, asked: 0 }));
      await p.step("load_life");
      p.done();
      expect(el.step.textContent).toContain("100%");
      expect(attrs["aria-valuenow"]).toBe("100");
      expect(attrs["aria-valuetext"]).toBe(el.step.textContent);
    }));

  it("says how many files could not be fetched, and does not count them as come", () =>
    withPage(async () => {
      const { el } = fakeElements();
      const files = { done: 0, asked: 0, failed: 0 };
      const p = new BootProgress(el as never, { load_files: "{done} of {total} files", load_failed: "{n} could not be fetched" }, () => files);
      await p.step("load_court");
      Object.assign(files, { asked: 10, done: 10, failed: 2 });
      await p.pause();
      await new Promise((r) => setTimeout(r, 120));
      await p.pause();
      expect(el.step.textContent).toContain("8 of 10 files");
      expect(el.step.textContent).toContain("2 could not be fetched");
    }));

  it("goes no further once stopped: the next step or pause throws Stopped", () =>
    withPage(async () => {
      const { el } = fakeElements();
      const p = new BootProgress(el as never, {}, () => ({ done: 0, asked: 0 }));
      await p.step("load_map");
      p.stop("lost");
      await expect(p.pause()).rejects.toBeInstanceOf(Stopped);
      await expect(p.step("load_sea")).rejects.toBeInstanceOf(Stopped);
      expect(p.isStopped).toBe(true);
    }));

  it("keeps a place only when it is numbers, and gives it back only for the same world, as often as asked", () =>
    withPage(async () => {
      expect(store.leave({ x: NaN, y: 0, z: 0, yaw: 0, pitch: 0 }, "w1")).toBe(false);
      expect(store.resume("w1")).toBeUndefined();
      expect(store.leave({ x: 1, y: -2, z: 3, yaw: 0.5, pitch: 0.1 }, "w1")).toBe(true);
      expect(store.resume("w1")).toEqual({ x: 1, y: -2, z: 3, yaw: 0.5, pitch: 0.1 });
      // (reading it no longer forgets it)
      expect(store.resume("w1")).toBeDefined();
      expect(store.resume("w2")).toBeUndefined();
    }));

  it("paints the turtle's skin in pieces to the same bytes as in one piece", async () => {
    const whole = turtleSkin(7, 64);
    let pauses = 0;
    const pieces = await turtleSkinGently(7, 64, async () => void pauses++, 0);
    expect(pauses).toBeGreaterThan(0);
    const bytes = (t: { image: { data: Uint8Array } }) => Buffer.from(t.image.data).toString("base64");
    expect(bytes(pieces.map as never)).toBe(bytes(whole.map as never));
    expect(bytes(pieces.relief as never)).toBe(bytes(whole.relief as never));
  });
});
