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
